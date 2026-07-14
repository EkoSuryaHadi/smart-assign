import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { setSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { loginType, email, password, workerId } = body;

    // 1. Worker Login Flow
    if (loginType === "WORKER") {
      if (!workerId) {
        return NextResponse.json({ error: "Pilih pekerja lapangan." }, { status: 400 });
      }

      const worker = await prisma.worker.findUnique({
        where: { id: Number(workerId) }
      });

      if (!worker || !worker.isActive) {
        return NextResponse.json({ error: "Pekerja tidak aktif atau tidak ditemukan." }, { status: 404 });
      }

      // Find the latest active task allocation for this worker to direct them
      const latestAllocation = await prisma.taskAllocation.findFirst({
        where: { workerId: worker.id },
        orderBy: { createdAt: "desc" }
      });

      const session = {
        id: worker.id,
        name: worker.fullName,
        role: "WORKER" as const,
        workerId: worker.id,
        tenantId: worker.tenantId
      };

      await setSession(session);

      return NextResponse.json({
        success: true,
        message: "Login pekerja berhasil.",
        session,
        redirectTo: latestAllocation ? `/worker/${latestAllocation.id}` : `/worker/${worker.id}`
      });
    }

    // 2. Administrative Login Flow (SUPERVISOR, HSE, MANAGER, AUDITOR)
    if (!email || !password) {
      return NextResponse.json({ error: "Email dan password wajib diisi." }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: { email: email.toLowerCase().trim() }
    });

    if (!user) {
      return NextResponse.json({ error: "Akun tidak terdaftar." }, { status: 404 });
    }

    const passwordOk = await bcrypt.compare(password, user.password);
    if (!passwordOk) {
      return NextResponse.json({ error: "Password salah." }, { status: 401 });
    }

    const session = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role as "SUPERVISOR" | "HSE_OFFICER" | "MANAGER" | "AUDITOR",
      tenantId: user.tenantId
    };

    await setSession(session);

    // Redirect admins to supervisor page or management dashboard by default
    let redirectTo = "/supervisor";
    if (user.role === "MANAGER" || user.role === "AUDITOR") {
      redirectTo = "/management";
    } else if (user.role === "HSE_OFFICER") {
      // Find the latest work order to redirect them to investigation if they want, or supervisor
      const latestWo = await prisma.workOrder.findFirst({
        orderBy: { createdAt: "desc" }
      });
      if (latestWo) {
        redirectTo = `/investigation/${latestWo.id}`;
      }
    }

    return NextResponse.json({
      success: true,
      message: "Login admin berhasil.",
      session,
      redirectTo
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
