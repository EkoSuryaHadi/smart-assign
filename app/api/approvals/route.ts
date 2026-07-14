import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authErrorResponse, requireRole } from "@/lib/auth";

const APPROVAL_STAGES = ["SUPERVISOR", "HSE", "MANAGER"] as const;

export async function GET(request: Request) {
  try {
    await requireRole(["SUPERVISOR", "HSE_OFFICER", "MANAGER", "AUDITOR"]);
    const { searchParams } = new URL(request.url);
    const workOrderId = searchParams.get("workOrderId");
    const status = searchParams.get("status");

    const where: any = {};
    if (workOrderId) where.workOrderId = parseInt(workOrderId);
    if (status) where.status = status;

    const approvals = await prisma.approval.findMany({
      where,
      include: {
        workOrder: {
          select: { id: true, woNumber: true, taskName: true, status: true }
        }
      },
      orderBy: { createdAt: "asc" }
    });

    return NextResponse.json({ data: approvals });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error fetching approvals:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireRole(["SUPERVISOR", "HSE_OFFICER", "MANAGER"]);
    const body = await request.json();
    const { workOrderId } = body;

    if (!workOrderId) {
      return NextResponse.json({ error: "workOrderId is required." }, { status: 400 });
    }

    // Verify work order exists and is in DRAFT
    const wo = await prisma.workOrder.findUnique({ where: { id: workOrderId } });
    if (!wo) {
      return NextResponse.json({ error: "Work Order not found." }, { status: 404 });
    }
    if (wo.status !== "DRAFT") {
      return NextResponse.json({ error: "Only DRAFT Work Orders can be submitted for approval." }, { status: 400 });
    }

    // Create approval entries for all three stages
    const approvals = await prisma.$transaction(
      APPROVAL_STAGES.map((stage) =>
        prisma.approval.create({
          data: {
            workOrderId,
            stage,
            status: "PENDING"
          }
        })
      )
    );

    // Log audit
    await prisma.auditLog.create({
      data: {
        eventType: "APPROVAL_REQUESTED",
        actorType: session.role,
        actorId: session.email || String(session.id),
        workOrderId,
        payload: JSON.stringify({ stages: APPROVAL_STAGES })
      }
    });

    return NextResponse.json({ data: approvals }, { status: 201 });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error creating approvals:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
