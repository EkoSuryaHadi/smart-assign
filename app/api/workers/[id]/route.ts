import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authErrorResponse, requireSession } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession();
    const { id } = await params;
    const workerId = parseInt(id, 10);

    if (isNaN(workerId)) {
      return NextResponse.json({ error: "Invalid worker ID." }, { status: 400 });
    }

    const worker = await prisma.worker.findUnique({
      where: { id: workerId }
    });

    if (!worker) {
      return NextResponse.json({ error: "Worker not found." }, { status: 404 });
    }

    return NextResponse.json({ data: worker });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error fetching worker:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession();
    const { id } = await params;
    const workerId = parseInt(id, 10);

    if (isNaN(workerId)) {
      return NextResponse.json({ error: "Invalid worker ID." }, { status: 400 });
    }

    const body = await request.json();
    const { fullName, position, competencyScore, status, nik, phone, photo, site, joinDate, projectId } = body;

    const data: Record<string, unknown> = {};
    if (fullName !== undefined) data.fullName = fullName;
    if (position !== undefined) data.position = position;
    if (competencyScore !== undefined) data.competencyScore = competencyScore;
    if (status !== undefined) data.status = status;
    if (nik !== undefined) data.nik = nik;
    if (phone !== undefined) data.phone = phone;
    if (photo !== undefined) data.photo = photo;
    if (site !== undefined) data.site = site;
    if (joinDate !== undefined) data.joinDate = joinDate ? new Date(joinDate) : null;
    if (projectId !== undefined) data.projectId = projectId;

    const worker = await prisma.worker.update({
      where: { id: workerId },
      data
    });

    return NextResponse.json({ data: worker });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error updating worker:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession();
    const { id } = await params;
    const workerId = parseInt(id, 10);

    if (isNaN(workerId)) {
      return NextResponse.json({ error: "Invalid worker ID." }, { status: 400 });
    }

    // Soft delete: set isActive to false
    const worker = await prisma.worker.update({
      where: { id: workerId },
      data: { isActive: false }
    });

    return NextResponse.json({ data: worker });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error deleting worker:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
