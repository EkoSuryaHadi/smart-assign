import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { notifyApprovalPending } from "@/lib/notifications";

const STAGE_ORDER = ["SUPERVISOR", "HSE", "MANAGER"] as const;

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole(["SUPERVISOR", "HSE_OFFICER", "MANAGER"]);
    const { id } = await params;
    const approvalId = parseInt(id);
    const body = await request.json();
    const { status, reason } = body;

    if (!status || !["APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json(
        { error: "Status must be APPROVED or REJECTED." },
        { status: 400 }
      );
    }

    // Fetch the approval with its work order
    const approval = await prisma.approval.findUnique({
      where: { id: approvalId },
      include: { workOrder: true }
    });

    if (!approval) {
      return NextResponse.json({ error: "Approval not found." }, { status: 404 });
    }

    if (approval.status !== "PENDING") {
      return NextResponse.json(
        { error: "This approval has already been processed." },
        { status: 400 }
      );
    }

    // Role-based stage enforcement
    const roleStageMap: Record<string, string[]> = {
      SUPERVISOR: ["SUPERVISOR"],
      HSE_OFFICER: ["HSE"],
      MANAGER: ["MANAGER"]
    };

    const allowedStages = roleStageMap[session.role] || [];
    if (!allowedStages.includes(approval.stage)) {
      return NextResponse.json(
        { error: `Your role (${session.role}) cannot approve/reject stage ${approval.stage}.` },
        { status: 403 }
      );
    }

    // Update the approval
    const updatedApproval = await prisma.approval.update({
      where: { id: approvalId },
      data: {
        status,
        reason: reason || null,
        approvedBy: status === "APPROVED" ? (session.email || session.name) : undefined,
        rejectedBy: status === "REJECTED" ? (session.email || session.name) : undefined,
        respondedAt: new Date()
      }
    });

    // If REJECTED, no need to proceed
    if (status === "REJECTED") {
      await prisma.auditLog.create({
        data: {
          eventType: "APPROVAL_REJECTED",
          actorType: session.role,
          actorId: session.email || String(session.id),
          workOrderId: approval.workOrderId,
          payload: JSON.stringify({ stage: approval.stage, reason })
        }
      });
      return NextResponse.json({ data: updatedApproval });
    }

    // If APPROVED, check if this was the last stage (MANAGER)
    if (approval.stage === "MANAGER") {
      // All stages approved, update WO to ACTIVE
      await prisma.workOrder.update({
        where: { id: approval.workOrderId },
        data: { status: "ACTIVE" }
      });

      await prisma.auditLog.create({
        data: {
          eventType: "APPROVAL_ALL_APPROVED",
          actorType: session.role,
          actorId: session.email || String(session.id),
          workOrderId: approval.workOrderId,
          payload: JSON.stringify({ status: "ACTIVE" })
        }
      });
    } else {
      // Notify next-stage approvers
      const currentIdx = STAGE_ORDER.indexOf(approval.stage as typeof STAGE_ORDER[number]);
      if (currentIdx >= 0 && currentIdx < STAGE_ORDER.length - 1) {
        const nextStage = STAGE_ORDER[currentIdx + 1];
        notifyApprovalPending(
          { id: approval.workOrder.id, woNumber: approval.workOrder.woNumber, taskName: approval.workOrder.taskName },
          nextStage
        ).catch(() => {});
      }

      await prisma.auditLog.create({
        data: {
          eventType: "APPROVAL_APPROVED",
          actorType: session.role,
          actorId: session.email || String(session.id),
          workOrderId: approval.workOrderId,
          payload: JSON.stringify({ stage: approval.stage })
        }
      });
    }

    return NextResponse.json({ data: updatedApproval });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error updating approval:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
