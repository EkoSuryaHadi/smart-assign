// GET /api/workorders/[id]/signoffs — Lihat status konfirmasi semua worker
import { NextRequest, NextResponse } from "next/server";
import { requireRole, authErrorResponse } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["SUPERVISOR", "MANAGER", "HSE_OFFICER"]);

    const { id } = await params;
    const workOrderId = parseInt(id);

    // Get all allocations with signoff status
    const allocations = await prisma.taskAllocation.findMany({
      where: { workOrderId },
      include: {
        worker: { select: { id: true, fullName: true, position: true } },
        signoffs: {
          include: { document: { select: { id: true, title: true, docType: true } } },
        },
      },
    });

    // Get all safety documents
    const safetyDocs = await prisma.safetyDocument.findMany({
      where: { isActive: true },
      select: { id: true, docType: true, title: true },
    });

    // Build status per worker
    const signoffs = allocations.map((alloc) => {
      const workerSignoffs = safetyDocs.map((doc) => {
        const existing = alloc.signoffs.find((s) => s.documentId === doc.id);
        return {
          documentId: doc.id,
          docType: doc.docType,
          title: doc.title,
          hasRead: existing?.hasRead || false,
          signedAt: existing?.signedAt || null,
        };
      });

      const allSigned = workerSignoffs.every((s) => s.hasRead);

      return {
        allocationId: alloc.id,
        workerId: alloc.workerId,
        workerName: alloc.worker.fullName,
        workerPosition: alloc.worker.position,
        teamRole: alloc.teamRole,
        allSigned,
        documents: workerSignoffs,
      };
    });

    const totalAssigned = allocations.length;
    const totalBriefed = signoffs.filter((s) => s.allSigned).length;

    return NextResponse.json({
      workOrderId,
      totalAssigned,
      totalBriefed,
      briefingComplete: totalAssigned > 0 && totalAssigned === totalBriefed,
      workers: signoffs,
    });
  } catch (e) {
    const resp = authErrorResponse(e);
    if (resp) return resp;
    console.error("Signoffs error:", e);
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
