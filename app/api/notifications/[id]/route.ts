import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authErrorResponse, requireSession } from "@/lib/auth";

// PUT: Mark single notification as read
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const notifId = parseInt(id);

    const notification = await prisma.notification.findUnique({
      where: { id: notifId },
    });

    if (!notification) {
      return NextResponse.json({ error: "Notification not found." }, { status: 404 });
    }

    // Only allow marking own notifications
    if (notification.userId !== null && notification.userId !== session.id) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const updated = await prisma.notification.update({
      where: { id: notifId },
      data: { isRead: true },
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error updating notification:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE: Remove notification
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const notifId = parseInt(id);

    const notification = await prisma.notification.findUnique({
      where: { id: notifId },
    });

    if (!notification) {
      return NextResponse.json({ error: "Notification not found." }, { status: 404 });
    }

    if (notification.userId !== null && notification.userId !== session.id) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    await prisma.notification.delete({ where: { id: notifId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error deleting notification:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
