import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { validateSmartPairing } from "@/lib/smartPairing";
import type { WorkerStatus } from "@/lib/types";
import { authErrorResponse, requireRole } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole(["SUPERVISOR", "HSE_OFFICER"]);
    const { id: rawId } = await params;
    const id = Number(rawId);
    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid Work Order ID." }, { status: 400 });
    }

    // 1. Fetch work order with allocations, workers, and documents
    const workOrder = await prisma.workOrder.findUnique({
      where: { id },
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
        }
      }
    });

    if (!workOrder) {
      return NextResponse.json({ error: "Work Order not found." }, { status: 404 });
    }

    if (workOrder.status !== "DRAFT") {
      return NextResponse.json({ error: "Work Order has already been sent." }, { status: 400 });
    }

    // 2. Validate Smart Pairing based on current workers
    const activeWorkers = workOrder.allocations.map((a) => ({
      id: a.worker.id,
      fullName: a.worker.fullName,
      position: a.worker.position,
      competencyScore: a.worker.competencyScore,
      status: a.worker.status as WorkerStatus
    }));
    const validation = validateSmartPairing(activeWorkers);

    if (!validation.isValid) {
      return NextResponse.json(
        { error: `Smart Pairing Validation Failed: ${validation.message}` },
        { status: 400 }
      );
    }

    // Determine pairing result classification
    let pairingResult: "PASS" | "BLOCKED" | "OVERRIDE" = "PASS";
    if (validation.severity === "warning") {
      pairingResult = "OVERRIDE";
    } else if (validation.severity === "blocked") {
      pairingResult = "BLOCKED";
    }

    // 3. Prepare snapshot JSON structures
    const teamSnapshotData = workOrder.allocations.map((a) => {
      // Determine team role logic based on competency status
      let role: "LEAD" | "MENTOR" | "MEMBER" = "MEMBER";
      if (a.worker.status === "HIJAU") {
        role = "MENTOR";
      }
      return {
        workerId: a.worker.id,
        fullName: a.worker.fullName,
        role,
        competencyScoreAtAssignment: a.worker.competencyScore,
        statusAtAssignment: a.worker.status
      };
    });

    const documentSnapshotData = workOrder.documents.map((d) => ({
      documentId: d.document.id,
      title: d.document.title,
      type: d.document.docType,
      revisionNo: d.document.revisionNo || "N/A"
    }));

    // 4. Update Work Order state and write snapshots + pre-initialize signoffs
    const updatedWorkOrder = await prisma.$transaction(async (tx) => {
      // Update Work Order status and sentAt timestamp
      const updatedWo = await tx.workOrder.update({
        where: { id },
        data: {
          status: "ACTIVE",
          sentAt: new Date()
        }
      });

      // Create AssignmentSnapshot
      const snapshot = await tx.assignmentSnapshot.create({
        data: {
          workOrderId: id,
          capturedAt: new Date(),
          riskLevel: workOrder.riskLevel,
          pairingResult,
          teamSnapshot: JSON.stringify(teamSnapshotData),
          documentSnapshot: JSON.stringify(documentSnapshotData),
          createdBy: workOrder.createdBy
        }
      });

      // Pre-initialize WorkerSignoff records for each allocation-document pair
      const signoffRows = workOrder.allocations.flatMap((allocation) =>
        workOrder.documents.map((woDoc) => ({
          allocationId: allocation.id,
          documentId: woDoc.documentId,
          hasRead: false
        }))
      );
      if (signoffRows.length > 0) {
        await tx.workerSignoff.createMany({ data: signoffRows });
      }

      // Log audit event
      await tx.auditLog.create({
        data: {
          eventType: "WO_SENT",
          actorType: session.role,
          actorId: session.email || String(session.id),
          workOrderId: id,
          payload: JSON.stringify({
            pairingResult,
            snapshotId: snapshot.id
          })
        }
      });

      return updatedWo;
    });

    return NextResponse.json({
      success: true,
      message: "Work Order successfully sent and snapshots generated.",
      data: updatedWorkOrder
    });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error sending work order:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
