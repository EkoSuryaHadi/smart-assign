import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "smartassign_session";
const ADMIN_ROLES = ["SUPERVISOR", "HSE_OFFICER", "MANAGER", "AUDITOR"];

interface SessionPayload {
  id: number;
  name: string;
  email?: string;
  role: string;
  workerId?: number;
}

async function readSession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ["HS256"]
    });
    if (typeof payload.id !== "number" || typeof payload.role !== "string") return null;
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/static") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  if (pathname === "/unauthorized") return NextResponse.next();

  // Try cookie first, then Authorization header as fallback
  let session = await readSession(request.cookies.get(COOKIE_NAME)?.value);

  if (!session) {
    const authHeader = request.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      session = await readSession(authHeader.slice(7));
    }
  }

  if (!session) {
    // For IP-based HTTP access, allow through — API routes still require auth
    // Token is stored in localStorage by the login page
    if (
      pathname.startsWith("/supervisor") ||
      pathname.startsWith("/management") ||
      pathname.startsWith("/worker") ||
      pathname.startsWith("/investigation")
    ) {
      // Allow the page to load; API routes handle their own auth
      return NextResponse.next();
    }
    return NextResponse.next();
  }

  if (pathname === "/login") {
    if (session.role === "WORKER") {
      return NextResponse.redirect(new URL(`/worker/${session.workerId}`, request.url));
    }
    if (session.role === "MANAGER" || session.role === "AUDITOR") {
      return NextResponse.redirect(new URL("/management", request.url));
    }
    return NextResponse.redirect(new URL("/supervisor", request.url));
  }

  if (
    pathname.startsWith("/supervisor") ||
    pathname.startsWith("/management") ||
    pathname.startsWith("/investigation")
  ) {
    if (!ADMIN_ROLES.includes(session.role)) {
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
  }

  if (pathname.startsWith("/worker")) {
    if (session.role !== "WORKER") {
      if (!ADMIN_ROLES.includes(session.role)) {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    } else {
      const idParam = Number(pathname.split("/")[2]);
      if (!isNaN(idParam) && session.workerId !== idParam) {
        return NextResponse.redirect(new URL(`/worker/${session.workerId}`, request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/supervisor/:path*", "/management/:path*", "/worker/:path*", "/investigation/:path*", "/login"]
};
