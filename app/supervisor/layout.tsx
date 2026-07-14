"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  ClipboardList,
  User,
  ShieldCheck,
  Clock,
  ClipboardSignature,
  FileText,
  AlertTriangle,
  FileBarChart,
  Download,
  Settings,
  Bell,
  ChevronDown,
  ShieldPlus,
  LogOut,
  Menu,
  X,
  Building2,
  CheckCheck,
  Info,
  AlertCircle,
  OctagonAlert,
  CircleCheckBig,
  Loader2
} from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import type { SessionData } from "@/lib/auth";
import ThemeToggle from "@/components/ThemeToggle";
import ProjectSelector from "@/components/ProjectSelector";

interface NotifItem {
  id: number;
  userId: number | null;
  type: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function SupervisorLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotifItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifsLoading, setNotifsLoading] = useState(false);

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
        // ignore
      }
    }
    loadSession();
    return () => { cancelled = true; };
  }, []);

  const fetchNotifications = useCallback(async () => {
    setNotifsLoading(true);
    try {
      const res = await fetch("/api/notifications?limit=20");
      const data = await res.json();
      if (res.ok && data.data) {
        setNotifications(data.data);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch {
      // ignore
    } finally {
      setNotifsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isNotificationsOpen) {
      fetchNotifications();
    }
  }, [isNotificationsOpen, fetchNotifications]);

  const handleNotifClick = useCallback(async (notif: NotifItem) => {
    if (!notif.isRead) {
      try {
        await fetch(`/api/notifications/${notif.id}`, { method: "PUT" });
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch {
        // ignore
      }
    }
    setIsNotificationsOpen(false);
    if (notif.link) {
      router.push(notif.link);
    }
  }, [router]);

  const handleMarkAllRead = useCallback(async () => {
    try {
      await fetch("/api/notifications", { method: "PUT" });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        window.location.href = "/login";
      }
    } catch (error) {
      console.error("Failed to logout:", error);
    }
  };

  const handleProjectSelect = useCallback((project: { id: number; name: string } | null) => {
    if (project) {
      const targetPath = pathname === "/supervisor" ? "/supervisor" : pathname;
      router.push(`${targetPath}?project=${project.id}`, { scroll: false });
    } else {
      router.push(pathname, { scroll: false });
    }
  }, [pathname, router]);

  const roleLabels: Record<string, string> = {
    SUPERVISOR: "Supervisor",
    HSE_OFFICER: "HSE Officer",
    MANAGER: "Manager Operasi",
    AUDITOR: "Auditor K3",
    WORKER: "Pekerja Lapangan"
  };

  const navItems = [
    { name: "Dashboard", href: "/supervisor", icon: Home },
    { name: "Work Order", href: "/supervisor/workorders", icon: ClipboardList },
    { name: "Pekerja", href: "/supervisor/pekerja", icon: User },
    { name: "Timesheet", href: "/supervisor/timesheets", icon: Clock },
    { name: "Proyek", href: "/supervisor/projects", icon: Building2 },
    { name: "Kompetensi", href: "/supervisor/kompetensi", icon: ShieldCheck },
    { name: "Penugasan", href: "/supervisor/penugasan", icon: ClipboardSignature },
    { name: "SOP & JSA", href: "/supervisor/sop-jsa", icon: FileText },
    { name: "Incident", href: "/supervisor/incidents", icon: AlertTriangle },
    { name: "Laporan", href: "/supervisor/laporan", icon: Download },
    { name: "Audit & Laporan", href: "/supervisor/audit", icon: FileBarChart },
    { name: "Pengaturan", href: "/supervisor/pengaturan", icon: Settings },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden text-[var(--text-primary)] font-sans relative ambient-glow">
      {/* Mobile Glass Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 glass-overlay z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* ─── GLASS SIDEBAR ─── */}
      <aside className={`fixed inset-y-0 left-0 w-64 glass-sidebar flex flex-col justify-between z-40 transform transition-transform duration-300 ease-out-custom lg:static lg:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="relative flex flex-col items-center justify-center p-6 border-b border-[var(--glass-border)]">
            <Link href="/supervisor" className="flex flex-col items-center">
              <div className="h-24 w-24 overflow-hidden rounded-2xl bg-white/10 backdrop-blur-sm border border-[var(--glass-border)] flex items-center justify-center shadow-glass hover:scale-105 transition-transform duration-200">
                <img src="/logo.jpg" alt="SkillSync Logo" className="w-full h-full object-contain" />
              </div>
            </Link>
            <span className="mt-3 text-xs font-bold text-[var(--text-muted)] tracking-widest uppercase">
              SkillSync
            </span>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="absolute top-4 right-4 lg:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-white/10 hover:text-[var(--text-primary)] transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Sidebar Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/supervisor" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`glass-nav-item ${isActive ? "active" : ""}`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  <span>{item.name}</span>
                  {isActive && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white/60" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Bottom: Project Selector */}
          <div className="relative mt-auto h-40 rounded-t-3xl overflow-hidden group mx-2 mb-2">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1605553066606-d9129528d227?auto=format&fit=crop&q=80&w=800')" }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f1f] via-[#0a0f1f]/80 to-transparent"></div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <p className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)] mb-2">
                Active Project
              </p>
              <ProjectSelector onSelect={handleProjectSelect} />
            </div>
          </div>
        </div>
      </aside>

      {/* ─── MAIN CONTENT ─── */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* ─── GLASS TOPBAR ─── */}
        <header className="h-14 sm:h-16 glass-topbar flex items-center justify-between px-3 sm:px-6 shrink-0 z-10">
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Hamburger */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg hover:bg-white/5 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Mobile Logo */}
            <div className="lg:hidden flex items-center gap-2">
              <div className="h-8 w-8 overflow-hidden rounded-lg bg-white/10 border border-[var(--glass-border)] flex items-center justify-center shadow-sm">
                <img src="/logo.jpg" alt="SkillSync Icon" className="w-[140%] max-w-none h-[140%] -translate-y-[12%] object-contain" />
              </div>
              <span className="font-extrabold text-[var(--accent-primary)] text-lg sm:text-xl tracking-tight">
                SkillSync
              </span>
            </div>

            <div className="h-6 w-px bg-[var(--glass-border)] ml-2 hidden md:block lg:hidden"></div>
            <p className="text-xs sm:text-sm font-semibold text-[var(--text-muted)] ml-2 lg:ml-0 hidden lg:block">
              Sistem Intelijen Alokasi Pekerja &amp; Kepatuhan K3
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <ThemeToggle />

            <div className="h-6 w-px bg-[var(--glass-border)]"></div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsNotificationsOpen(!isNotificationsOpen);
                  setIsProfileOpen(false);
                }}
                className="relative p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg hover:bg-white/5 transition-colors btn-premium"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 h-4 w-4 bg-[var(--accent-safety)] text-white text-[9px] font-bold flex items-center justify-center rounded-full border-2 border-[var(--glass-bg-base)] shadow-glow-safety">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {isNotificationsOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsNotificationsOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 glass-lg p-3 z-40 flex flex-col gap-2.5 animate-in">
                    <div className="flex items-center justify-between border-b border-[var(--glass-border)] pb-2 mb-1">
                      <span className="text-xs font-extrabold text-[var(--text-primary)]">
                        Notifikasi K3
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="flex items-center gap-1 text-[10px] font-bold text-[var(--accent-primary)] hover:opacity-80 px-2 py-0.5 rounded-full bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 transition-colors"
                        >
                          <CheckCheck className="h-3 w-3" />
                          Tandai semua dibaca
                        </button>
                      )}
                    </div>

                    <div className="space-y-1.5 max-h-72 overflow-y-auto">
                      {notifsLoading ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="h-5 w-5 animate-spin text-[var(--text-muted)]" />
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8 text-[var(--text-muted)]">
                          <Bell className="h-8 w-8 mb-2 opacity-30" />
                          <p className="text-xs font-medium">Tidak ada notifikasi</p>
                        </div>
                      ) : (
                        notifications.map((notif) => {
                          const typeIcon = {
                            INFO: <Info className="h-3.5 w-3.5 text-[var(--accent-primary)]" />,
                            WARNING: <AlertCircle className="h-3.5 w-3.5 text-[var(--accent-warning)]" />,
                            CRITICAL: <OctagonAlert className="h-3.5 w-3.5 text-[var(--accent-danger)]" />,
                            SUCCESS: <CircleCheckBig className="h-3.5 w-3.5 text-[var(--accent-success)]" />,
                          }[notif.type] || <Info className="h-3.5 w-3.5 text-[var(--text-muted)]" />;

                          const typeDot = {
                            INFO: "bg-[var(--accent-primary)]",
                            WARNING: "bg-[var(--accent-warning)]",
                            CRITICAL: "bg-[var(--accent-danger)]",
                            SUCCESS: "bg-[var(--accent-success)]",
                          }[notif.type] || "bg-[var(--text-muted)]";

                          const timeAgo = (() => {
                            const diff = Date.now() - new Date(notif.createdAt).getTime();
                            const mins = Math.floor(diff / 60000);
                            if (mins < 1) return "Baru saja";
                            if (mins < 60) return `${mins}m lalu`;
                            const hours = Math.floor(mins / 60);
                            if (hours < 24) return `${hours}j lalu`;
                            const days = Math.floor(hours / 24);
                            return `${days}h lalu`;
                          })();

                          return (
                            <div
                              key={notif.id}
                              onClick={() => handleNotifClick(notif)}
                              className={`flex gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all duration-200 ${
                                notif.isRead
                                  ? "glass-sm hover:bg-white/5"
                                  : "border-[var(--accent-primary)]/30 bg-[var(--accent-primary)]/5 hover:bg-[var(--accent-primary)]/10 shadow-glow-primary"
                              }`}
                            >
                              <div className={`h-2 w-2 rounded-full ${typeDot} mt-1.5 shrink-0`} />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  {typeIcon}
                                  <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                                    {notif.title}
                                  </p>
                                </div>
                                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 leading-normal line-clamp-2">
                                  {notif.message}
                                </p>
                                <p className="text-[10px] text-[var(--text-muted)] mt-1">{timeAgo}</p>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="h-6 w-px bg-[var(--glass-border)]"></div>

            {/* Profile */}
            <div className="relative">
              <div
                onClick={() => {
                  setIsProfileOpen(!isProfileOpen);
                  setIsNotificationsOpen(false);
                }}
                className="flex items-center gap-2.5 cursor-pointer group btn-premium px-2 py-1 rounded-xl hover:bg-white/5"
              >
                <img
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150&h=150"
                  alt="Profile"
                  className="h-8 w-8 rounded-full object-cover border-2 border-[var(--glass-border-strong)] shadow-sm group-hover:border-[var(--accent-primary)]/50 transition-all duration-200"
                />
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-bold text-[var(--text-primary)] leading-none">
                    {session?.name || "Budi Santoso"}
                  </p>
                  <p className="text-xs font-semibold text-[var(--text-muted)] mt-1">
                    {session?.role ? roleLabels[session.role] : "Supervisor"}
                  </p>
                </div>
                <ChevronDown className={`h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-all duration-200 ${isProfileOpen ? "rotate-180" : ""}`} />
              </div>

              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 glass-lg p-2.5 z-40 flex flex-col gap-1 animate-in">
                    <div className="px-3 py-2 border-b border-[var(--glass-border)] mb-1">
                      <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                        Sesi Aktif
                      </p>
                      <p className="text-sm font-extrabold text-[var(--text-primary)] mt-1 truncate">
                        {session?.name || "Supervisor Demo"}
                      </p>
                      <span className="inline-block mt-1.5 glass-badge glass-badge-safety text-[10px]">
                        {session?.role ? roleLabels[session.role] : "Supervisor"}
                      </span>
                    </div>
                    {session && session.role !== "WORKER" && (
                      <Link
                        href="/management"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-[var(--text-secondary)] hover:bg-white/5 transition-colors"
                      >
                        <ShieldCheck className="h-4 w-4 text-[var(--text-muted)]" />
                        <span>Portal Manajemen</span>
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-[var(--accent-danger)] hover:bg-[var(--accent-danger)]/10 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Ganti Role / Keluar</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* ─── PAGE CONTENT ─── */}
        <main className="flex-1 overflow-y-auto p-3 md:p-6 xl:p-8 relative z-0">
          <div className="max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
