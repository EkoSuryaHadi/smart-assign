// POST /api/tasks — Create task from work type (auto-competencies)
// GET /api/tasks/[id]/check — Check worker competency for task
import { NextRequest, NextResponse } from "next/server";
import { requireRole, authErrorResponse } from "@/lib/auth";
import { createTaskFromWorkType, canWorkerDoTask } from "@/lib/services/competency";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole(["SUPERVISOR", "MANAGER"]);

    const body = await req.json();
    const { workTypeId, woNumber, taskName, assetLocation } = body;

    if (!workTypeId || !woNumber || !taskName) {
      return NextResponse.json({ error: "workTypeId, woNumber, and taskName are required" }, { status: 400 });
    }

    const workOrder = await createTaskFromWorkType(session.tenantId || 1, workTypeId, {
      woNumber, taskName, assetLocation: assetLocation || "",
      createdBy: session.email,
    });
    return NextResponse.json(workOrder, { status: 201 });
  } catch (e: any) {
    const resp = authErrorResponse(e);
    if (resp) return resp;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
