import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";

export type Role = "SUPERVISOR" | "HSE_OFFICER" | "MANAGER" | "AUDITOR" | "WORKER";

export interface SessionData {
  id: number;
  name: string;
  email?: string;
  role: Role;
  workerId?: number;
  tenantId?: number;
}

export const COOKIE_NAME = "smartassign_session";
export const ADMIN_ROLES: Role[] = ["SUPERVISOR", "HSE_OFFICER", "MANAGER", "AUDITOR"];
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function getSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET is missing or shorter than 32 characters. Set it in .env before starting the server."
    );
  }
  return new TextEncoder().encode(secret);
}

async function signSession(data: SessionData): Promise<string> {
  return await new SignJWT(data as unknown as JWTPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<SessionData | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    if (typeof payload.id !== "number" || typeof payload.role !== "string") return null;
    return {
      id: payload.id,
      name: typeof payload.name === "string" ? payload.name : "",
      email: typeof payload.email === "string" ? payload.email : undefined,
      role: payload.role as Role,
      workerId: typeof payload.workerId === "number" ? payload.workerId : undefined,
      tenantId: typeof payload.tenantId === "number" ? payload.tenantId : undefined
    };
  } catch {
    return null;
  }
}

export async function setSession(data: SessionData): Promise<void> {
  const token = await signSession(data);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: false, // HTTP only deployment
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS
  });
}

export async function getSession(): Promise<SessionData | null> {
  // Try cookie first
  const cookieStore = await cookies();
  const cookie = cookieStore.get(COOKIE_NAME);
  if (cookie?.value) {
    const session = await verifySessionToken(cookie.value);
    if (session) return session;
  }

  // Fallback: Authorization header (for IP-based HTTP access)
  try {
    const { headers } = await import("next/headers");
    const headersList = await headers();
    const authHeader = headersList.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      return await verifySessionToken(authHeader.slice(7));
    }
  } catch {
    // Not in a request context
  }

  return null;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export class AuthError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function requireSession(): Promise<SessionData> {
  const session = await getSession();
  if (!session) throw new AuthError(401, "Authentication required.");
  return session;
}

export async function requireRole(allowed: Role[]): Promise<SessionData> {
  const session = await requireSession();
  if (!allowed.includes(session.role)) throw new AuthError(403, "Insufficient privileges.");
  return session;
}

export async function requireWorker(): Promise<SessionData> {
  const session = await requireSession();
  if (session.role !== "WORKER" || typeof session.workerId !== "number") {
    throw new AuthError(403, "Worker session required.");
  }
  return session;
}

export function authErrorResponse(error: unknown): NextResponse | null {
  if (error instanceof AuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return null;
}
