import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authErrorResponse, requireSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    await requireSession();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") || undefined;
    const site = searchParams.get("site") || undefined;

    const where: Record<string, unknown> = { isActive: true };

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { position: { contains: search } },
        { nik: { contains: search } }
      ];
    }
    if (status) {
      where.status = status;
    }
    if (site) {
      where.site = { contains: site };
    }

    const dbWorkers = await prisma.worker.findMany({
      where,
      orderBy: { fullName: "asc" }
    });
    return NextResponse.json({ data: dbWorkers });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error fetching workers:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireSession();
    const body = await request.json();
    const { fullName, position, competencyScore, status, nik, phone, photo, site, joinDate, projectId } = body;

    if (!fullName || !position) {
      return NextResponse.json({ error: "fullName and position are required." }, { status: 400 });
    }

    const worker = await prisma.worker.create({
      data: {
        fullName,
        position,
        competencyScore: competencyScore ?? 50,
        status: status ?? "KUNING",
        nik: nik || null,
        phone: phone || null,
        photo: photo || null,
        site: site || null,
        joinDate: joinDate ? new Date(joinDate) : null,
        projectId: projectId || null
      }
    });

    return NextResponse.json({ data: worker }, { status: 201 });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error creating worker:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
