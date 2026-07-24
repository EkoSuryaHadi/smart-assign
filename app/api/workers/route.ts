// API routes for competency checks
import { NextRequest, NextResponse } from "next/server";
import { requireRole, authErrorResponse } from "@/lib/auth";
import { canWorkerDoTask, getQualifiedWorkers, getExpiringCerts } from "@/lib/services/competency";

export const dynamic = "force-dynamic";

// GET /api/workers?taskId=X — Get qualified workers for a task
export async function GET(req: NextRequest) {
  try {
    const session = await requireRole(["SUPERVISOR", "MANAGER", "HSE_OFFICER"]);

    const { searchParams } = new URL(req.url);
    const taskId = searchParams.get("taskId");
    const expiring = searchParams.get("expiring");

    if (taskId) {
      const workers = await getQualifiedWorkers(parseInt(taskId));
      return NextResponse.json(workers);
    }

    if (expiring) {
      const days = parseInt(searchParams.get("days") || "30");
      const certs = await getExpiringCerts(session.tenantId || 1, days);
      return NextResponse.json(certs);
    }

    return NextResponse.json({ error: "Specify taskId or expiring" }, { status: 400 });
  } catch (e) {
    const resp = authErrorResponse(e);
    if (resp) return resp;
    throw e;
  }
}
