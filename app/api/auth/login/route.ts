import { NextRequest, NextResponse } from "next/server";
import * as bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { setSession, type SessionData } from "@/lib/auth";
import { SignJWT } from "jose";

function getSecret() {
  const s = process.env.SESSION_SECRET!;
  return new TextEncoder().encode(s);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // --- Supervisor/Admin login (email + password) ---
    if (body.email && body.password) {
      const user = await prisma.user.findFirst({
        where: { email: body.email },
      });

      if (!user) {
        return NextResponse.json(
          { error: "Email atau password salah" },
          { status: 401 }
        );
      }

      const valid = await bcrypt.compare(body.password, user.password);
      if (!valid) {
        return NextResponse.json(
          { error: "Email atau password salah" },
          { status: 401 }
        );
      }

      const sessionData: SessionData = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role as "SUPERVISOR" | "HSE_OFFICER" | "MANAGER" | "AUDITOR" | "WORKER",
        tenantId: user.tenantId,
      };

      // Set HTTP-only cookie
      await setSession(sessionData);

      // Also generate a token for localStorage fallback (for IP-based HTTP access)
      const token = await new SignJWT(sessionData as any)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(getSecret());

      return NextResponse.json({
        success: true,
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        redirect: user.role === "MANAGER" || user.role === "AUDITOR"
          ? "/management"
          : "/supervisor",
      });
    }

    // --- Worker login (phone + PIN) ---
    if (body.phone && body.pin) {
      const worker = await prisma.worker.findFirst({
        where: {
          phone: body.phone,
          isActive: true,
        },
      });

      if (!worker || worker.nik !== body.pin) {
        return NextResponse.json(
          { error: "No. HP atau PIN salah" },
          { status: 401 }
        );
      }

      const sessionData: SessionData = {
        id: worker.id,
        name: worker.fullName,
        role: "WORKER",
        workerId: worker.id,
        tenantId: worker.tenantId,
      };

      await setSession(sessionData);

      const token = await new SignJWT(sessionData as any)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(getSecret());

      return NextResponse.json({
        success: true,
        token,
        user: { id: worker.id, name: worker.fullName, role: "WORKER", workerId: worker.id },
        redirect: `/worker/${worker.id}`,
      });
    }

    return NextResponse.json(
      { error: "Email/password atau No. HP/PIN diperlukan" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
