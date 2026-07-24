// GET /api/work-types — List all work types with required competencies
import { NextResponse } from "next/server";
import { getAllWorkTypes } from "@/lib/services/competency";
import { requireRole, authErrorResponse } from "@/lib/auth";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await requireRole(["SUPERVISOR", "MANAGER", "HSE_OFFICER"]);
    const types = await getAllWorkTypes();
    return NextResponse.json(types);
  } catch (e) {
    const resp = authErrorResponse(e);
    if (resp) return resp;
    throw e;
  }
}
