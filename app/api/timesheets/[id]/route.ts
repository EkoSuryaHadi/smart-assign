import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authErrorResponse, getSession } from "@/lib/auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id: idStr } = await params;
    const id = parseInt(idStr);
    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid timesheet ID" }, { status: 400 });
    }

    const existing = await prisma.timesheet.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Timesheet not found" }, { status: 404 });
    }

    if (existing.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Can only clock out an active timesheet" },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const notes = body.notes || existing.notes;

    const timesheet = await prisma.timesheet.update({
      where: { id },
      data: {
        clockOut: new Date(),
        status: "COMPLETED",
        notes
      },
      include: {
        worker: { select: { id: true, fullName: true } },
        workOrder: { select: { id: true, woNumber: true } }
      }
    });

    return NextResponse.json({ data: timesheet });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error clocking out:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id: idStr } = await params;
    const id = parseInt(idStr);
    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid timesheet ID" }, { status: 400 });
    }

    const existing = await prisma.timesheet.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Timesheet not found" }, { status: 404 });
    }

    if (existing.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "Can only approve a completed timesheet" },
        { status: 400 }
      );
    }

    const timesheet = await prisma.timesheet.update({
      where: { id },
      data: {
        status: "APPROVED",
        approvedBy: session.name
      },
      include: {
        worker: { select: { id: true, fullName: true } },
        workOrder: { select: { id: true, woNumber: true } }
      }
    });

    return NextResponse.json({ data: timesheet });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error approving timesheet:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await getSession();
    const { id: idStr } = await params;
    const id = parseInt(idStr);
    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid timesheet ID" }, { status: 400 });
    }

    const timesheet = await prisma.timesheet.findUnique({
      where: { id },
      include: {
        worker: { select: { id: true, fullName: true, position: true } },
        workOrder: { select: { id: true, woNumber: true, taskName: true } }
      }
    });

    if (!timesheet) {
      return NextResponse.json({ error: "Timesheet not found" }, { status: 404 });
    }

    return NextResponse.json({ data: timesheet });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error fetching timesheet:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
