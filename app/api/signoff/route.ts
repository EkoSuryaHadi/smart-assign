import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authErrorResponse, requireWorker } from "@/lib/auth";
import { notifySignoffComplete } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const session = await requireWorker();
    const body = await request.json();
    const { allocationId, documentId } = body;

    if (!allocationId || !documentId) {
      return NextResponse.json(
        { error: "allocationId dan documentId wajib diisi." },
        { status: 400 }
      );
    }

    const allocId = Number(allocationId);
    const docId = Number(documentId);

    if (isNaN(allocId) || isNaN(docId)) {
      return NextResponse.json(
        { error: "allocationId dan documentId harus berupa angka." },
        { status: 400 }
      );
    }

    // 1. Fetch TaskAllocation and confirm it belongs to the authenticated worker
    const allocation = await prisma.taskAllocation.findUnique({
      where: { id: allocId },
      include: {
        worker: true,
        workOrder: true
      }
    });

    if (!allocation) {
      return NextResponse.json({ error: "Task Allocation tidak ditemukan." }, { status: 404 });
    }

    if (allocation.workerId !== session.workerId) {
      return NextResponse.json(
        { error: "Pekerja hanya dapat sign-off untuk alokasi miliknya sendiri." },
        { status: 403 }
      );
    }

    // 2. Get client metadata (x-forwarded-for is only trustworthy behind a known proxy)
    const userAgent = request.headers.get("user-agent") || "Unknown Device";
    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    // 3. Upsert WorkerSignoff record
    const signoff = await prisma.$transaction(async (tx) => {
      const record = await tx.workerSignoff.upsert({
        where: {
          allocationId_documentId: {
            allocationId: allocId,
            documentId: docId
          }
        },
        update: {
          hasRead: true,
          readCompletedAt: new Date(),
          signedAt: new Date(),
          deviceInfo: userAgent,
          ipAddress
        },
        create: {
          allocationId: allocId,
          documentId: docId,
          hasRead: true,
          readCompletedAt: new Date(),
          signedAt: new Date(),
          deviceInfo: userAgent,
          ipAddress
        }
      });

      // 4. Log Audit Event
      await tx.auditLog.create({
        data: {
          eventType: "WORKER_SIGNOFF",
          actorType: "WORKER",
          actorId: String(allocation.workerId),
          workOrderId: allocation.workOrderId,
          payload: JSON.stringify({
            workerName: allocation.worker.fullName,
            documentId: docId,
            deviceInfo: userAgent,
            ipAddress
          })
        }
      });

      return record;
    });

    // Fire-and-forget: notify supervisor about signoff completion
    const signoffDoc = await prisma.safetyDocument.findUnique({ where: { id: docId }, select: { title: true } });
    if (signoffDoc) {
      notifySignoffComplete(
        { id: allocation.workerId, fullName: allocation.worker.fullName },
        { title: signoffDoc.title }
      ).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message: "Digital Handshake berhasil disimpan.",
      data: signoff
    });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error performing signoff:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
