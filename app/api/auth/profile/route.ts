import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authErrorResponse, requireSession } from "@/lib/auth";

export async function PUT(request: Request) {
  try {
    const session = await requireSession();

    // Only users with a User record can update profile
    if (session.role === "WORKER") {
      return NextResponse.json({ error: "Pekerja tidak dapat mengubah profil melalui endpoint ini." }, { status: 403 });
    }

    const body = await request.json();
    const { name } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ error: "Nama wajib diisi." }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: session.id },
      data: { name: name.trim() }
    });

    return NextResponse.json({
      success: true,
      message: "Profil berhasil diperbarui.",
      data: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role
      }
    });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error updating profile:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
