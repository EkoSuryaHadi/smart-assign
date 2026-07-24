// POST /api/allocations/[id]/signoff — Worker confirms understanding
import { NextRequest, NextResponse } from "next/server";
import { requireRole, authErrorResponse } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole(["SUPERVISOR", "MANAGER", "WORKER"]);
    const { id } = await params;
    const allocationId = parseInt(id);

    // Verify allocation exists
    const allocation = await prisma.taskAllocation.findUnique({
      where: { id: allocationId },
      include: { workOrder: { include: { requiredCompetencies: true } } },
    });

    if (!allocation) {
      return NextResponse.json({ error: "Allocation not found" }, { status: 404 });
    }

    // Get ALL active safety documents and create signoffs for each
    const safetyDocs = await prisma.safetyDocument.findMany({
      where: { isActive: true },
    });

    if (safetyDocs.length === 0) {
      return NextResponse.json({ error: "No safety documents found" }, { status: 500 });
    }

    // Sign off ALL documents at once
    const signoffs = [];
    for (const doc of safetyDocs) {
      const signoff = await prisma.workerSignoff.upsert({
        where: {
          allocationId_documentId: {
            allocationId,
            documentId: doc.id,
          },
        },
        update: {
          hasRead: true,
          readCompletedAt: new Date(),
          signedAt: new Date(),
          deviceInfo: req.headers.get("user-agent") || undefined,
          ipAddress:
            req.headers.get("x-forwarded-for") ||
            req.headers.get("x-real-ip") ||
            undefined,
        },
        create: {
          tenantId: allocation.tenantId,
          allocationId,
          documentId: doc.id,
          hasRead: true,
          readCompletedAt: new Date(),
          signedAt: new Date(),
          deviceInfo: req.headers.get("user-agent") || undefined,
          ipAddress:
            req.headers.get("x-forwarded-for") ||
            req.headers.get("x-real-ip") ||
            undefined,
        },
      });
      signoffs.push({ id: signoff.id, document: doc.title });
    }

    return NextResponse.json({
      success: true,
      signoffs,
      message: `Worker telah mengkonfirmasi pemahaman semua dokumen keselamatan (${safetyDocs.length} dokumen)`,
    });
  } catch (e) {
    const resp = authErrorResponse(e);
    if (resp) return resp;
    console.error("Signoff error:", e);
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
