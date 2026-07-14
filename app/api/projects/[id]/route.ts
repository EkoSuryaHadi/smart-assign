import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authErrorResponse, requireSession } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession();
    const { id } = await params;
    const project = await prisma.project.findUnique({
      where: { id: parseInt(id) },
      include: {
        _count: {
          select: { workers: true, workOrders: true }
        }
      }
    });
    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    return NextResponse.json({ data: project });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error fetching project:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession();
    const { id } = await params;
    const body = await request.json();
    const { name, client, location, status } = body;

    const project = await prisma.project.update({
      where: { id: parseInt(id) },
      data: {
        ...(name !== undefined && { name }),
        ...(client !== undefined && { client }),
        ...(location !== undefined && { location }),
        ...(status !== undefined && { status })
      }
    });

    return NextResponse.json({ data: project });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error updating project:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession();
    const { id } = await params;
    const projectId = parseInt(id);

    // Check for active workers
    const activeWorkers = await prisma.worker.count({
      where: { projectId, isActive: true }
    });
    if (activeWorkers > 0) {
      return NextResponse.json(
        { error: "Cannot delete project with active workers. Reassign or deactivate workers first." },
        { status: 400 }
      );
    }

    await prisma.project.delete({ where: { id: projectId } });
    return NextResponse.json({ data: { deleted: true } });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error deleting project:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
