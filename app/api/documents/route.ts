import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authErrorResponse, requireSession } from "@/lib/auth";

// GET - list documents with optional filters
export async function GET(request: Request) {
  try {
    await requireSession();

    const { searchParams } = new URL(request.url);
    const fileType = searchParams.get("type");
    const referenceId = searchParams.get("referenceId");
    const referenceType = searchParams.get("referenceType");

    const where: Record<string, unknown> = {};
    if (fileType) where.fileType = fileType;
    if (referenceId) where.referenceId = parseInt(referenceId);
    if (referenceType) where.referenceType = referenceType;

    const documents = await prisma.document.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ data: documents });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error fetching documents:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// POST - create a document record
export async function POST(request: Request) {
  try {
    const session = await requireSession();

    const body = await request.json();
    const { title, fileUrl, fileType, referenceType, referenceId, fileSize } = body;

    if (!title || !fileUrl || !fileType) {
      return NextResponse.json(
        { error: "Missing required fields: title, fileUrl, fileType" },
        { status: 400 }
      );
    }

    const validFileTypes = ["CERTIFICATE", "PHOTO", "PERMIT", "CONTRACT", "OTHER"];
    if (!validFileTypes.includes(fileType)) {
      return NextResponse.json(
        { error: `Invalid fileType. Must be one of: ${validFileTypes.join(", ")}` },
        { status: 400 }
      );
    }

    const document = await prisma.document.create({
      data: {
        title,
        fileUrl,
        fileType,
        referenceType: referenceType || null,
        referenceId: referenceId || null,
        fileSize: fileSize || null,
        uploadedBy: session.email || session.name,
      },
    });

    return NextResponse.json({ data: document }, { status: 201 });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error creating document:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
