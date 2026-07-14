import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authErrorResponse } from "@/lib/auth";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    await getSession();
    const { searchParams } = new URL(request.url);
    const workerId = searchParams.get("workerId");
    const workOrderId = searchParams.get("workOrderId");
    const status = searchParams.get("status");

    const where: Record<string, unknown> = {};
    if (workerId) where.workerId = parseInt(workerId);
    if (workOrderId) where.workOrderId = parseInt(workOrderId);
    if (status) where.status = status;

    const timesheets = await prisma.timesheet.findMany({
      where,
      include: {
        worker: { select: { id: true, fullName: true, position: true, status: true } },
        workOrder: { select: { id: true, woNumber: true, taskName: true } }
      },
      orderBy: { clockIn: "desc" },
      take: 200
    });

    return NextResponse.json({ data: timesheets });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error fetching timesheets:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const body = await request.json();
    const { workerId, workOrderId, notes } = body;

    if (!workerId) {
      return NextResponse.json({ error: "workerId is required." }, { status: 400 });
    }

    // Check if worker already has an active timesheet
    const activeTimesheet = await prisma.timesheet.findFirst({
      where: { workerId: parseInt(workerId), status: "ACTIVE" }
    });

    if (activeTimesheet) {
      return NextResponse.json(
        { error: "Worker already has an active clock-in. Please clock out first." },
        { status: 409 }
      );
    }

    const timesheet = await prisma.timesheet.create({
      data: {
        workerId: parseInt(workerId),
        workOrderId: workOrderId ? parseInt(workOrderId) : null,
        notes: notes || null,
        status: "ACTIVE"
      },
      include: {
        worker: { select: { id: true, fullName: true } },
        workOrder: { select: { id: true, woNumber: true } }
      }
    });

    return NextResponse.json({ data: timesheet }, { status: 201 });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error creating timesheet:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
