import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { validateSmartPairing } from "@/lib/smartPairing";
import type { WorkerStatus } from "@/lib/types";
import { authErrorResponse, requireRole, requireSession } from "@/lib/auth";

export async function GET() {
  try {
    await requireSession();
    const workOrders = await prisma.workOrder.findMany({
      include: {
        allocations: {
          include: {
            worker: true
          }
        },
        documents: {
          include: {
            document: true
          }
        },
        approvals: {
          orderBy: { createdAt: "asc" }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    // Map DB structure to match existing frontend expectations if needed,
    // or return the raw data with relations
    return NextResponse.json({ data: workOrders });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error fetching work orders:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireRole(["SUPERVISOR", "HSE_OFFICER"]);
    const body = await request.json();
    const { taskName, assetLocation, riskLevel, workerIds, documentIds } = body;

    if (!taskName || !assetLocation || !riskLevel || !workerIds || workerIds.length === 0) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    // 1. Fetch selected workers from DB to validate pairing
    const dbWorkers = await prisma.worker.findMany({
      where: {
        id: { in: workerIds }
      }
    });

    const selectedWorkers = dbWorkers.map((w) => ({
      id: w.id,
      fullName: w.fullName,
      position: w.position,
      competencyScore: w.competencyScore,
      status: w.status as WorkerStatus
    }));

    // 2. Validate Smart Pairing
    const validation = validateSmartPairing(selectedWorkers);
    if (!validation.isValid) {
      return NextResponse.json({ error: validation.message }, { status: 400 });
    }

    // 3. Create Work Order in DRAFT status (woNumber derived from row id to avoid race)
    const newWorkOrder = await prisma.$transaction(async (tx) => {
      const wo = await tx.workOrder.create({
        data: {
          woNumber: `WO-2026-TMP-${Date.now()}`,
          taskName,
          assetLocation,
          riskLevel,
          status: "DRAFT",
          createdBy: session.email || session.name
        }
      });

      const finalNumber = `WO-2026-${String(wo.id).padStart(3, "0")}`;
      await tx.workOrder.update({ where: { id: wo.id }, data: { woNumber: finalNumber } });

      // Create allocations
      if (workerIds && workerIds.length > 0) {
        await tx.taskAllocation.createMany({
          data: workerIds.map((wId: number) => ({
            workOrderId: wo.id,
            workerId: wId,
            teamRole: "MEMBER"
          }))
        });
      }

      // Link documents
      if (documentIds && documentIds.length > 0) {
        await tx.workOrderDocument.createMany({
          data: documentIds.map((dId: number) => ({
            workOrderId: wo.id,
            documentId: dId,
            isRequired: true
          }))
        });
      }

      // Log audit trail
      await tx.auditLog.create({
        data: {
          eventType: "WO_CREATED",
          actorType: session.role,
          actorId: session.email || String(session.id),
          workOrderId: wo.id,
          payload: JSON.stringify({ taskName, riskLevel, workerIds, documentIds })
        }
      });

      return { ...wo, woNumber: finalNumber };
    });

    return NextResponse.json({ data: newWorkOrder });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error creating work order:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
