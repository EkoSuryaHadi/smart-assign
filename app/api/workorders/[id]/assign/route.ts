// POST /api/workorders/[id]/assign — Assign worker to task with competency validation
import { NextRequest, NextResponse } from "next/server";
import { requireRole, authErrorResponse } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canWorkerDoTask, logAssignmentSnapshot } from "@/lib/services/competency";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireRole(["SUPERVISOR", "MANAGER"]);

    const { id } = await params;
    const workOrderId = parseInt(id);
    const { workerId } = await req.json();

    if (!workerId) {
      return NextResponse.json({ error: "workerId is required" }, { status: 400 });
    }

    // Competency check
    const check = await canWorkerDoTask(workerId, workOrderId);

    if (!check.qualified) {
      return NextResponse.json(
        {
          error: "Worker is not qualified for this task",
          details: { missing: check.missing, expired: check.expired },
        },
        { status: 400 }
      );
    }

    // Create allocation
    const allocation = await prisma.taskAllocation.create({
      data: {
        tenantId: session.tenantId || 1,
        workOrderId,
        workerId,
        teamRole: "TECHNICIAN",
      },
    });

    // Log immutable audit snapshot
    await logAssignmentSnapshot(session.tenantId || 1, workOrderId, workerId, check, session.email);

    return NextResponse.json({ success: true, allocation, competencyCheck: check });
  } catch (e) {
    const resp = authErrorResponse(e);
    if (resp) return resp;
    throw e;
  }
}
