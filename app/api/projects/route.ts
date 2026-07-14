import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authErrorResponse, requireSession } from "@/lib/auth";

export async function GET() {
  try {
    await requireSession();
    const projects = await prisma.project.findMany({
      orderBy: { name: "asc" }
    });
    return NextResponse.json({ data: projects });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error fetching projects:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireSession();
    const body = await request.json();
    const { name, client, location } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ error: "Project name is required." }, { status: 400 });
    }

    const project = await prisma.project.create({
      data: {
        name: name.trim(),
        client: client?.trim() || null,
        location: location?.trim() || null
      }
    });

    return NextResponse.json({ data: project }, { status: 201 });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error creating project:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
