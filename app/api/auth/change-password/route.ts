import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { authErrorResponse, requireSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await requireSession();

    // Only users with a User record can change password
    if (session.role === "WORKER") {
      return NextResponse.json({ error: "Pekerja tidak dapat mengubah password melalui endpoint ini." }, { status: 403 });
    }

    const body = await request.json();
    const { oldPassword, newPassword } = body;

    if (!oldPassword || typeof oldPassword !== "string") {
      return NextResponse.json({ error: "Password lama wajib diisi." }, { status: 400 });
    }

    if (!newPassword || typeof newPassword !== "string" || newPassword.length < 6) {
      return NextResponse.json({ error: "Password baru minimal 6 karakter." }, { status: 400 });
    }

    // Fetch the user to verify old password
    const user = await prisma.user.findUnique({
      where: { id: session.id }
    });

    if (!user) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
    }

    const passwordOk = await bcrypt.compare(oldPassword, user.password);
    if (!passwordOk) {
      return NextResponse.json({ error: "Password lama salah." }, { status: 401 });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: session.id },
      data: { password: hashedPassword }
    });

    return NextResponse.json({
      success: true,
      message: "Password berhasil diubah."
    });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error changing password:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
