"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SessionData } from "@/lib/auth";
import { ShieldCheck, LogOut, LayoutDashboard, SearchCode, Lock, Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

export default function Navbar() {
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [session, setSession] = useState<SessionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Fetch session from API on mount and pathname change
  useEffect(() => {
    let cancelled = false;
    async function loadSession() {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (!cancelled) {
          setSession(data.session || null);
        }
      } catch {
        if (!cancelled) {
          setSession(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }
    loadSession();
    return () => { cancelled = true; };
  }, [pathname]);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Don't render while loading
  if (isLoading) {
    return null;
  }

  const isLandingPage = pathname === "/";

  // Hide the navbar on specific routes
  if (pathname === "/login" || pathname === "/unauthorized" || pathname.startsWith("/management") || pathname.startsWith("/supervisor")) {
    return null;
  }

  // If there's no session and we're not on the landing page, don't show the navbar
  if (!session && !isLandingPage) {
    return null;
  }

  async function handleLogout() {
    startTransition(async () => {
      try {
        const res = await fetch("/api/auth/logout", { method: "POST" });
        if (res.ok) {
          window.location.href = "/login";
        }
      } catch (error) {
        console.error("Failed to logout:", error);
      }
    });
  }

  const roleLabels: Record<string, string> = {
    SUPERVISOR: "Supervisor",
    HSE_OFFICER: "HSE Officer",
    MANAGER: "Manager Operasi",
    AUDITOR: "Auditor K3",
    WORKER: "Pekerja Lapangan"
  };

  const roleColors: Record<string, string> = {
    SUPERVISOR: "bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border-[var(--accent-primary)]/20",
    HSE_OFFICER: "bg-[var(--accent-danger)]/10 text-[var(--accent-danger)] border-[var(--accent-danger)]/20",
    MANAGER: "bg-[var(--accent-success)]/10 text-[var(--accent-success)] border-[var(--accent-success)]/20",
    AUDITOR: "bg-[var(--accent-warning)]/10 text-[var(--accent-warning)] border-[var(--accent-warning)]/20",
    WORKER: "bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border-[var(--accent-primary)]/20"
  };

  const isAdmin = session ? session.role !== "WORKER" : false;

  return (
    <header className="glass-topbar sticky top-0 z-50 transition-colors duration-200">
      <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Mobile menu toggle (Only for admin session on mobile) */}
          {session && isAdmin && (
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] dark:text-slate-400 dark:hover:text-white hover:bg-white/[0.04] dark:hover:bg-slate-900 transition-colors btn-premium"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}

          {/* Brand */}
          <Link href={session ? (isAdmin ? "/supervisor" : `/worker/${session.workerId}`) : "/"} className="flex items-center gap-2">
            <div className="h-8 w-8 overflow-hidden rounded-lg glass flex items-center justify-center">
              <img src="/logo.jpg" alt="SkillSync Icon" className="w-[140%] max-w-none h-[140%] -translate-y-[12%] object-contain" />
            </div>
            <div>
              <span className="font-extrabold text-[var(--text-primary)] dark:text-white text-base leading-none block">SkillSync</span>
              <span className="text-[10px] text-[var(--text-muted)] dark:text-slate-400 tracking-wider font-semibold uppercase leading-none block mt-0.5">Evidence System</span>
            </div>
          </Link>
        </div>

        {/* Dynamic Navigation Tabs (Only for administrative roles when logged in) */}
        {session && isAdmin && (
          <nav className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)] dark:text-slate-400">
            <Link
              href="/supervisor"
              className={`flex items-center gap-2 px-3 py-2 rounded-lg link-premium ${
                pathname === "/supervisor"
                  ? "bg-white/[0.04] dark:bg-slate-900 text-[var(--text-primary)] dark:text-white"
                  : "hover:bg-white/[0.04] dark:hover:bg-slate-900 hover:text-[var(--text-primary)] dark:hover:text-slate-200"
              }`}
            >
              <LayoutDashboard className="h-4 w-4" /> Supervisor
            </Link>
            <Link
              href="/management"
              className={`flex items-center gap-2 px-3 py-2 rounded-lg link-premium ${
                pathname.startsWith("/management")
                  ? "bg-white/[0.04] dark:bg-slate-900 text-[var(--text-primary)] dark:text-white"
                  : "hover:bg-white/[0.04] dark:hover:bg-slate-900 hover:text-[var(--text-primary)] dark:hover:text-slate-200"
              }`}
            >
              <ShieldCheck className="h-4 w-4" /> Manajemen Portal
            </Link>
            <Link
              href="/investigation/1" // Default link for demo WO 1
              className={`flex items-center gap-2 px-3 py-2 rounded-lg link-premium ${
                pathname.startsWith("/investigation")
                  ? "bg-white/[0.04] dark:bg-slate-900 text-[var(--text-primary)] dark:text-white"
                  : "hover:bg-white/[0.04] dark:hover:bg-slate-900 hover:text-[var(--text-primary)] dark:hover:text-slate-200"
              }`}
            >
              <SearchCode className="h-4 w-4" /> Investigasi (WO-1)
            </Link>
          </nav>
        )}

        {/* Session Info & Actions */}
        <div className="flex items-center gap-4">
          <ThemeToggle />

          <div className="h-6 w-px bg-[var(--glass-border)] dark:bg-slate-800"></div>

          {session ? (
            <>
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-[var(--text-primary)] dark:text-slate-200">{session.name}</p>
                <span className={`inline-block mt-0.5 rounded px-2 py-0.5 text-[10px] font-bold border ${roleColors[session.role]}`}>
                  {roleLabels[session.role]}
                </span>
              </div>

              <div className="h-6 w-px bg-[var(--glass-border)] dark:bg-slate-800 hidden sm:block"></div>

              <button
                onClick={handleLogout}
                disabled={isPending}
                className="flex items-center gap-2 rounded-lg glass-btn border-[var(--glass-border)] dark:border-slate-850 hover:border-[var(--accent-primary)]/30 dark:hover:border-slate-700 dark:bg-slate-900 hover:bg-white/[0.04] dark:hover:bg-slate-850 px-3 py-2 text-xs font-bold text-[var(--text-secondary)] dark:text-slate-300 shadow-sm btn-premium"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{isPending ? "Keluar..." : "Ganti Role"}</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-2 rounded-lg glass-btn border-[var(--glass-border)] dark:border-slate-800 hover:border-[var(--accent-primary)]/30 dark:hover:border-slate-700 dark:bg-slate-900 hover:bg-white/[0.04] dark:hover:bg-slate-850 px-3.5 py-2 text-xs font-extrabold text-[var(--text-secondary)] dark:text-slate-300 shadow-sm btn-premium"
            >
              <Lock className="h-3.5 w-3.5 text-[var(--text-muted)] dark:text-slate-500" />
              <span>Login Manual</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {session && isAdmin && isMobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--glass-border)] dark:border-slate-800 glass dark:bg-slate-950 px-6 py-4 space-y-2 shadow-inner animate-in fade-in duration-200">
          <Link
            href="/supervisor"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
              pathname === "/supervisor"
                ? "bg-white/[0.04] dark:bg-slate-900 text-[var(--text-primary)] dark:text-white"
                : "text-[var(--text-muted)] dark:text-slate-400 hover:bg-white/[0.04] dark:hover:bg-slate-900 hover:text-[var(--text-primary)] dark:hover:text-slate-200"
            }`}
          >
            <LayoutDashboard className="h-4 w-4 text-[var(--text-muted)]" />
            <span>Supervisor Dashboard</span>
          </Link>
          <Link
            href="/management"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
              pathname.startsWith("/management")
                ? "bg-white/[0.04] dark:bg-slate-900 text-[var(--text-primary)] dark:text-white"
                : "text-[var(--text-muted)] dark:text-slate-400 hover:bg-white/[0.04] dark:hover:bg-slate-900 hover:text-[var(--text-primary)] dark:hover:text-slate-200"
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-[var(--text-muted)]" />
            <span>Manajemen Portal</span>
          </Link>
          <Link
            href="/investigation/1"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
              pathname.startsWith("/investigation")
                ? "bg-white/[0.04] dark:bg-slate-900 text-[var(--text-primary)] dark:text-white"
                : "text-[var(--text-muted)] dark:text-slate-400 hover:bg-white/[0.04] dark:hover:bg-slate-900 hover:text-[var(--text-primary)] dark:hover:text-slate-200"
            }`}
          >
            <SearchCode className="h-4 w-4 text-[var(--text-muted)]" />
            <span>Investigasi (WO-1)</span>
          </Link>
        </div>
      )}
    </header>
  );
}
