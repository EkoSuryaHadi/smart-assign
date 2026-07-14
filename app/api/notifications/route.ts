import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession, authErrorResponse, requireSession } from "@/lib/auth";

// GET: List notifications for current user
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ data: [] });
    }

    const { searchParams } = new URL(request.url);
    const unreadOnly = searchParams.get("unreadOnly") === "true";
    const limit = parseInt(searchParams.get("limit") || "20");

    const where: any = {
      OR: [
        { userId: session.id },
        { userId: null }, // system-wide notifications
      ],
    };
    if (unreadOnly) {
      where.isRead = false;
    }

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: Math.min(limit, 100),
    });

    const unreadCount = await prisma.notification.count({
      where: {
        OR: [{ userId: session.id }, { userId: null }],
        isRead: false,
      },
    });

    return NextResponse.json({ data: notifications, unreadCount });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// POST: Create notification (system/internal use)
export async function POST(request: Request) {
  try {
    await requireSession();
    const body = await request.json();
    const { userId, type, title, message, link } = body;

    if (!type || !title || !message) {
      return NextResponse.json(
        { error: "type, title, and message are required" },
        { status: 400 }
      );
    }

    const validTypes = ["INFO", "WARNING", "CRITICAL", "SUCCESS"];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { error: `type must be one of: ${validTypes.join(", ")}` },
        { status: 400 }
      );
    }

    const notification = await prisma.notification.create({
      data: {
        userId: userId ?? null,
        type,
        title,
        message,
        link: link ?? null,
      },
    });

    return NextResponse.json({ data: notification }, { status: 201 });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error creating notification:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// PUT: Mark all as read for current user
export async function PUT() {
  try {
    const session = await requireSession();
    await prisma.notification.updateMany({
      where: {
        OR: [{ userId: session.id }, { userId: null }],
        isRead: false,
      },
      data: { isRead: true },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error marking notifications read:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
