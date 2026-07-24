"use client";

/**
 * Fetch with automatic Authorization header from localStorage.
 * Falls back to cookie-based auth for same-origin requests.
 */
export async function authFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = typeof window !== "undefined" ? localStorage.getItem("sa_token") : null;

  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && options.method !== "GET") {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(url, { ...options, headers });
}

export function getAuthHeaders(): Record<string, string> {
  const token = typeof window !== "undefined" ? localStorage.getItem("sa_token") : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function getUser(): { id: number; name: string; email?: string; role: string } | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("sa_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function logout() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("sa_token");
    localStorage.removeItem("sa_user");
  }
  window.location.href = "/login";
}
