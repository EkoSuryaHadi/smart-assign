"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Settings,
  User,
  Building2,
  Shield,
  Save,
  Check,
  AlertTriangle,
  X,
  Archive,
  Pencil,
  Plus,
  MapPin,
  Briefcase,
  Eye,
  EyeOff,
  Key,
  Monitor,
  Wifi,
  Clock,
  ChevronRight
} from "lucide-react";
import type { SessionData } from "@/lib/auth";

interface Project {
  id: number;
  name: string;
  client: string | null;
  location: string | null;
  status: string;
  _count?: { workers: number; workOrders: number };
}

type Tab = "profil" | "proyek" | "keamanan";

export default function PengaturanPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("profil");

  // Profile state
  const [editName, setEditName] = useState("");
  const [isEditingName, setIsEditingName] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isProfilePending, startProfileTransition] = useTransition();

  // Projects state
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editProjectName, setEditProjectName] = useState("");
  const [editProjectClient, setEditProjectClient] = useState("");
  const [editProjectLocation, setEditProjectLocation] = useState("");
  const [projectMsg, setProjectMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isProjectPending, startProjectTransition] = useTransition();

  // Security state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [securityMsg, setSecurityMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isSecurityPending, startSecurityTransition] = useTransition();

  // Load session on mount
  useEffect(() => {
    let cancelled = false;
    async function loadSession() {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (!cancelled && data.session) {
          setSession(data.session);
          setEditName(data.session.name || "");
        }
      } catch {
        // ignore
      }
    }
    loadSession();
    return () => { cancelled = true; };
  }, []);

  // Load projects
  useEffect(() => {
    let cancelled = false;
    async function loadProjects() {
      try {
        const res = await fetch("/api/projects");
        const data = await res.json();
        if (!cancelled && data.data) {
          setProjects(data.data);
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setProjectsLoading(false);
      }
    }
    loadProjects();
    return () => { cancelled = true; };
  }, []);

  // Save profile name
  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg(null);
    if (!editName.trim()) {
      setProfileMsg({ type: "error", text: "Nama tidak boleh kosong." });
      return;
    }
    startProfileTransition(async () => {
      try {
        const res = await fetch("/api/auth/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: editName.trim() })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal menyimpan profil.");
        setProfileMsg({ type: "success", text: "Profil berhasil diperbarui." });
        setIsEditingName(false);
        setSession(prev => prev ? { ...prev, name: editName.trim() } : null);
      } catch (err: any) {
        setProfileMsg({ type: "error", text: err.message || "Terjadi kesalahan." });
      }
    });
  }

  // Update project
  async function handleUpdateProject(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProject) return;
    setProjectMsg(null);
    if (!editProjectName.trim()) {
      setProjectMsg({ type: "error", text: "Nama proyek wajib diisi." });
      return;
    }
    startProjectTransition(async () => {
      try {
        const res = await fetch(`/api/projects/${editingProject!.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: editProjectName.trim(),
            client: editProjectClient.trim() || null,
            location: editProjectLocation.trim() || null
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal memperbarui proyek.");
        setProjectMsg({ type: "success", text: "Proyek berhasil diperbarui." });
        setEditingProject(null);
        // Refresh
        const refreshRes = await fetch("/api/projects");
        const refreshData = await refreshRes.json();
        if (refreshData.data) setProjects(refreshData.data);
      } catch (err: any) {
        setProjectMsg({ type: "error", text: err.message || "Terjadi kesalahan." });
      }
    });
  }

  // Archive project
  async function handleArchiveProject(project: Project) {
    if (!confirm(`Arsipkan proyek "${project.name}"?`)) return;
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "ARCHIVED" })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengarsipkan proyek.");
      setProjects(prev =>
        prev.map(p => (p.id === project.id ? { ...p, status: "ARCHIVED" } : p))
      );
    } catch (err: any) {
      alert(err.message || "Gagal mengarsipkan proyek.");
    }
  }

  // Change password
  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setSecurityMsg(null);
    if (!oldPassword) {
      setSecurityMsg({ type: "error", text: "Password lama wajib diisi." });
      return;
    }
    if (newPassword.length < 6) {
      setSecurityMsg({ type: "error", text: "Password baru minimal 6 karakter." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setSecurityMsg({ type: "error", text: "Konfirmasi password tidak cocok." });
      return;
    }
    startSecurityTransition(async () => {
      try {
        const res = await fetch("/api/auth/change-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ oldPassword, newPassword })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal mengubah password.");
        setSecurityMsg({ type: "success", text: "Password berhasil diubah." });
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } catch (err: any) {
        setSecurityMsg({ type: "error", text: err.message || "Terjadi kesalahan." });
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

  const getStatusClass = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "glass-badge glass-badge-success";
      case "COMPLETED":
        return "bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border-[var(--accent-primary)]/20";
      case "ARCHIVED":
        return "bg-white/[0.04] text-[var(--text-muted)] border-[var(--glass-border)]";
      default:
        return "bg-white/[0.04] text-[var(--text-muted)] border-[var(--glass-border)]";
    }
  };

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: "profil", label: "Profil", icon: User },
    { key: "proyek", label: "Proyek & Site", icon: Building2 },
    { key: "keamanan", label: "Keamanan", icon: Shield }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight flex items-center gap-3">
          <Settings className="h-8 w-8 text-[var(--accent-primary)]" />
          Pengaturan
        </h1>
        <p className="text-[var(--text-muted)] font-medium mt-1">Kelola profil, proyek, dan keamanan akun Anda</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white/[0.04] rounded-xl p-1 w-fit">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                activeTab === tab.key
                  ? "glass text-[var(--accent-primary)] shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="glass rounded-2xl border border-[var(--glass-border)] p-6">
        {/* ===== TAB 1: PROFIL ===== */}
        {activeTab === "profil" && (
          <div className="max-w-lg space-y-6">
            <div className="flex items-center gap-4 pb-6 border-b border-[var(--glass-border)]">
              <div className="h-16 w-16 rounded-2xl bg-[var(--accent-primary)]/10 flex items-center justify-center">
                <User className="h-8 w-8 text-[var(--accent-primary)]" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-[var(--text-primary)]">{session?.name || "—"}</h2>
                {session && (
                  <span className={`inline-block mt-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${roleColors[session.role]}`}>
                    {roleLabels[session.role]}
                  </span>
                )}
              </div>
            </div>

            {/* Info fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1">Nama</label>
                {isEditingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 glass-input rounded-xl px-3 py-2 text-sm font-semibold focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
                    />
                    <button
                      onClick={handleSaveProfile}
                      disabled={isProfilePending}
                      className="glass-btn glass-btn-primary px-3 py-2 rounded-xl text-sm font-bold transition-colors disabled:opacity-50 flex items-center gap-1"
                    >
                      <Save className="h-4 w-4" />
                      Simpan
                    </button>
                    <button
                      onClick={() => { setIsEditingName(false); setEditName(session?.name || ""); }}
                      className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] p-2 rounded-xl hover:bg-white/[0.04] transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-[var(--text-primary)]">{session?.name || "—"}</p>
                    <button
                      onClick={() => setIsEditingName(true)}
                      className="flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:opacity-80 px-2 py-1 rounded-lg hover:bg-[var(--accent-primary)]/10 transition-colors"
                    >
                      <Pencil className="h-3 w-3" />
                      Ubah
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1">Email</label>
                <p className="text-sm font-bold text-[var(--text-primary)]">{session?.email || "—"}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1">Role</label>
                <p className="text-sm font-bold text-[var(--text-primary)]">{session?.role ? roleLabels[session.role] : "—"}</p>
              </div>
            </div>

            {profileMsg && (
              <div className={`rounded-xl p-3 flex items-start gap-2.5 text-sm font-medium ${
                profileMsg.type === "success"
                  ? "bg-[var(--accent-success)]/10 border border-[var(--accent-success)]/20 text-[var(--accent-success)]"
                  : "bg-[var(--accent-danger)]/10 border border-[var(--accent-danger)]/20 text-[var(--accent-danger)]"
              }`}>
                {profileMsg.type === "success" ? <Check className="h-4 w-4 shrink-0 mt-0.5" /> : <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />}
                <span>{profileMsg.text}</span>
              </div>
            )}
          </div>
        )}

        {/* ===== TAB 2: PROYEK & SITE ===== */}
        {activeTab === "proyek" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[var(--accent-primary)]" />
                Daftar Proyek
              </h2>
              <Link
                href="/supervisor/projects/tambah"
                className="flex items-center gap-2 glass-btn glass-btn-primary px-4 py-2 rounded-xl text-sm font-bold shadow-md transition-colors"
              >
                <Plus className="h-4 w-4" />
                Tambah Proyek
              </Link>
            </div>

            {projectMsg && (
              <div className={`rounded-xl p-3 flex items-start gap-2.5 text-sm font-medium ${
                projectMsg.type === "success"
                  ? "bg-[var(--accent-success)]/10 border border-[var(--accent-success)]/20 text-[var(--accent-success)]"
                  : "bg-[var(--accent-danger)]/10 border border-[var(--accent-danger)]/20 text-[var(--accent-danger)]"
              }`}>
                {projectMsg.type === "success" ? <Check className="h-4 w-4 shrink-0 mt-0.5" /> : <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />}
                <span>{projectMsg.text}</span>
              </div>
            )}

            {projectsLoading ? (
              <div className="text-center py-8 text-[var(--text-muted)] text-sm font-semibold">Memuat proyek...</div>
            ) : projects.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-4" />
                <h3 className="text-lg font-bold text-[var(--text-secondary)] mb-2">Belum Ada Proyek</h3>
                <p className="text-[var(--text-muted)] text-sm mb-4">Tambahkan proyek pertama untuk memulai.</p>
                <Link
                  href="/supervisor/projects/tambah"
                  className="inline-flex items-center gap-2 glass-btn glass-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold shadow-md transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Tambah Proyek
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="border border-[var(--glass-border)] rounded-xl p-4 hover:border-[var(--accent-primary)]/30 transition-colors"
                  >
                    {editingProject?.id === project.id ? (
                      <form onSubmit={handleUpdateProject} className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Nama Proyek</label>
                          <input
                            type="text"
                            value={editProjectName}
                            onChange={(e) => setEditProjectName(e.target.value)}
                            className="w-full glass-input rounded-xl px-3 py-2 text-sm font-semibold focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Klien</label>
                            <input
                              type="text"
                              value={editProjectClient}
                              onChange={(e) => setEditProjectClient(e.target.value)}
                              className="w-full glass-input rounded-xl px-3 py-2 text-sm font-semibold focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Lokasi</label>
                            <input
                              type="text"
                              value={editProjectLocation}
                              onChange={(e) => setEditProjectLocation(e.target.value)}
                              className="w-full glass-input rounded-xl px-3 py-2 text-sm font-semibold focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setEditingProject(null)}
                            className="px-3 py-1.5 rounded-lg border border-[var(--glass-border)] text-[var(--text-muted)] text-xs font-bold hover:bg-white/[0.04] transition-colors"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            disabled={isProjectPending}
                            className="glass-btn glass-btn-primary px-4 py-1.5 rounded-lg text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-1"
                          >
                            <Save className="h-3 w-3" />
                            Simpan
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="h-10 w-10 rounded-xl bg-[var(--accent-primary)]/10 flex items-center justify-center shrink-0">
                              <Building2 className="h-5 w-5 text-[var(--accent-primary)]" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-extrabold text-[var(--text-primary)] text-sm leading-tight truncate">
                                {project.name}
                              </h3>
                              <div className="flex items-center gap-3 mt-0.5">
                                {project.client && (
                                  <span className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                                    <Briefcase className="h-3 w-3" />
                                    {project.client}
                                  </span>
                                )}
                                {project.location && (
                                  <span className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {project.location}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold shrink-0 ${getStatusClass(project.status)}`}>
                            {project.status}
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-[var(--glass-border)]">
                          <button
                            onClick={() => {
                              setEditingProject(project);
                              setEditProjectName(project.name);
                              setEditProjectClient(project.client || "");
                              setEditProjectLocation(project.location || "");
                            }}
                            className="flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:opacity-80 px-2 py-1 rounded-lg hover:bg-[var(--accent-primary)]/10 transition-colors"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          {project.status !== "ARCHIVED" && (
                            <button
                              onClick={() => handleArchiveProject(project)}
                              className="flex items-center gap-1 text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-secondary)] px-2 py-1 rounded-lg hover:bg-white/[0.04] transition-colors"
                            >
                              <Archive className="h-3 w-3" />
                              Arsipkan
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== TAB 3: KEAMANAN ===== */}
        {activeTab === "keamanan" && (
          <div className="max-w-lg space-y-8">
            {/* Change Password Form */}
            <div>
              <h2 className="text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2 mb-4">
                <Key className="h-5 w-5 text-[var(--accent-primary)]" />
                Ubah Password
              </h2>
              <form onSubmit={handleChangePassword} className="space-y-4">
                {/* Old Password */}
                <div>
                  <label className="block text-sm font-bold text-[var(--text-secondary)] mb-1.5">Password Lama</label>
                  <div className="relative">
                    <input
                      type={showOldPass ? "text" : "password"}
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      placeholder="Masukkan password lama"
                      className="w-full glass-input rounded-xl px-4 py-2.5 pr-10 text-sm font-semibold placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOldPass(!showOldPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                    >
                      {showOldPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm font-bold text-[var(--text-secondary)] mb-1.5">Password Baru</label>
                  <div className="relative">
                    <input
                      type={showNewPass ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full glass-input rounded-xl px-4 py-2.5 pr-10 text-sm font-semibold placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                    >
                      {showNewPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-bold text-[var(--text-secondary)] mb-1.5">Konfirmasi Password Baru</label>
                  <div className="relative">
                    <input
                      type={showConfirmPass ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi password baru"
                      className="w-full glass-input rounded-xl px-4 py-2.5 pr-10 text-sm font-semibold placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                    >
                      {showConfirmPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {securityMsg && (
                  <div className={`rounded-xl p-3 flex items-start gap-2.5 text-sm font-medium ${
                    securityMsg.type === "success"
                      ? "bg-[var(--accent-success)]/10 border border-[var(--accent-success)]/20 text-[var(--accent-success)]"
                      : "bg-[var(--accent-danger)]/10 border border-[var(--accent-danger)]/20 text-[var(--accent-danger)]"
                  }`}>
                    {securityMsg.type === "success" ? <Check className="h-4 w-4 shrink-0 mt-0.5" /> : <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />}
                    <span>{securityMsg.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSecurityPending}
                  className="w-full glass-btn glass-btn-primary font-bold text-sm px-5 py-3 rounded-xl shadow-md transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSecurityPending ? (
                    <>
                      <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Key className="h-4 w-4" />
                      Ubah Password
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Session Info */}
            <div>
              <h2 className="text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2 mb-4">
                <Monitor className="h-5 w-5 text-[var(--accent-primary)]" />
                Informasi Sesi
              </h2>
              <div className="glass-sm rounded-xl border border-[var(--glass-border)] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5" />
                    Login Terakhir
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {new Date().toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-2">
                    <Wifi className="h-3.5 w-3.5" />
                    IP Address
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">43.129.40.180</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-2">
                    <Monitor className="h-3.5 w-3.5" />
                    Perangkat
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">Browser (Web App)</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
