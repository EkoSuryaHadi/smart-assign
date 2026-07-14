"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useTransition } from "react";
import {
  LayoutDashboard,
  FileText,
  AlertTriangle,
  History,
  LogOut,
  ArrowLeftRight,
  ShieldCheck,
  User,
  X
} from "lucide-react";
import type { SessionData } from "@/lib/auth";
import ThemeToggle from "@/components/ThemeToggle";

interface ManagementSidebarProps {
  session: SessionData;
  onClose?: () => void;
}

export default function ManagementSidebar({ session, onClose }: ManagementSidebarProps) {
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const menuItems = [
    {
      name: "Dashboard",
      href: "/management",
      icon: LayoutDashboard,
      active: pathname === "/management"
    },
    {
      name: "Work Orders",
      href: "/management/workorders",
      icon: FileText,
      active: pathname === "/management/workorders"
    },
    {
      name: "Insiden Kerja",
      href: "/management/incidents",
      icon: AlertTriangle,
      active: pathname === "/management/incidents"
    },
    {
      name: "Audit Trail",
      href: "/management/audit",
      icon: History,
      active: pathname === "/management/audit"
    }
  ];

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
    SUPERVISOR: "border-sky-500/30 text-sky-400 bg-sky-500/10",
    HSE_OFFICER: "border-rose-500/30 text-rose-400 bg-rose-500/10",
    MANAGER: "border-emerald-500/30 text-emerald-400 bg-emerald-500/10",
    AUDITOR: "border-amber-500/30 text-amber-400 bg-amber-500/10",
    WORKER: "border-indigo-500/30 text-indigo-400 bg-indigo-500/10"
  };

  // Roles that are allowed to see the supervisor creation screen
  const canSwitchToSupervisor = ["SUPERVISOR", "HSE_OFFICER"].includes(session.role);

  return (
    <aside className="w-64 h-screen bg-slate-950 border-r border-slate-900 flex flex-col justify-between shrink-0 sticky top-0 z-45">
      {/* Header / Brand */}
      <div className="relative p-6 border-b border-slate-900 flex flex-col items-center justify-center">
        <Link href="/management" className="flex flex-col items-center gap-2">
          <div className="h-28 w-28 overflow-hidden rounded-2xl bg-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform duration-200">
            <img src="/logo.jpg" alt="SkillSync Logo" className="w-full h-full object-contain" />
          </div>
          <span className="text-[9px] text-slate-400 tracking-widest font-bold uppercase block mt-1.5 text-center">Management v1.2</span>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Menu Dashboard</p>
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold link-premium ${
                item.active
                  ? "bg-slate-900 text-white border-l-4 border-emerald-500 pl-2.5 shadow-inner"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
              }`}
            >
              <Icon className={`h-4.5 w-4.5 ${item.active ? "text-emerald-400" : ""}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Session Profile & Footer Actions */}
      <div className="p-4 border-t border-slate-900 bg-slate-950/40 space-y-4">
        {/* User Card */}
        <div className="flex items-center justify-between gap-3 px-2 py-1.5 rounded-xl bg-slate-900/40 border border-slate-900">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
              <User className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold text-white truncate leading-none">{session.name}</p>
              <span className={`inline-block mt-1.5 rounded px-2 py-0.5 text-[9px] font-extrabold border ${roleColors[session.role]}`}>
                {roleLabels[session.role]}
              </span>
            </div>
          </div>
          <ThemeToggle />
        </div>

        {/* Switch / Logout Actions */}
        <div className="space-y-1.5">
          {canSwitchToSupervisor && (
            <Link
              href="/supervisor"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 px-3 py-2 text-[10px] font-extrabold text-slate-300 shadow-sm btn-premium"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Kembali ke Supervisor</span>
            </Link>
          )}

          <button
            onClick={handleLogout}
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-900 hover:border-red-900/30 hover:bg-red-950/20 px-3 py-2 text-[10px] font-extrabold text-red-400 btn-premium"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{isPending ? "Keluar..." : "Ganti Role / Logout"}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
