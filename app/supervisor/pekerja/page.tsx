import prisma from "@/lib/prisma";
import Link from "next/link";
import { User, ArrowLeft, Shield, AlertTriangle, ShieldAlert, Search, Plus, Filter, MapPin } from "lucide-react";
import type { WorkerStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

interface WorkersPageProps {
  searchParams: Promise<{ project?: string; search?: string; status?: string }>;
}

export default async function SupervisorWorkersPage({ searchParams }: WorkersPageProps) {
  const { project: projectParam, search, status } = await searchParams;
  const projectId = projectParam ? parseInt(projectParam) : null;

  // Build filter
  const where: Record<string, unknown> = { isActive: true };
  if (projectId) where.projectId = projectId;
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { fullName: { contains: search } },
      { position: { contains: search } },
      { nik: { contains: search } },
    ];
  }

  const [workers, projects, stats] = await Promise.all([
    prisma.worker.findMany({
      where,
      orderBy: { competencyScore: "desc" },
      include: { project: true },
    }),
    prisma.project.findMany({ where: { status: "ACTIVE" } }),
    prisma.worker.groupBy({
      by: ["status"],
      where: { isActive: true },
      _count: true,
    }),
  ]);

  const totalWorkers = workers.length;
  const hijauCount = stats.find((s) => s.status === "HIJAU")?._count ?? 0;
  const kuningCount = stats.find((s) => s.status === "KUNING")?._count ?? 0;
  const merahCount = stats.find((s) => s.status === "MERAH")?._count ?? 0;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const getAvatarBgClass = (status: string) => {
    if (status === "HIJAU") return "bg-[var(--accent-success)]/10 text-[var(--accent-success)] border-[var(--accent-success)]/20";
    if (status === "KUNING") return "bg-[var(--accent-warning)]/10 text-[var(--accent-warning)] border-[var(--accent-warning)]/20";
    return "bg-[var(--accent-danger)]/10 text-[var(--accent-danger)] border-[var(--accent-danger)]/20";
  };

  const currentSearch = search || "";
  const currentStatus = status || "";
  const currentProject = projectParam || "";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[var(--text-muted)] mb-1">
            <Link href="/supervisor" className="hover:text-[var(--accent-primary)] transition-colors flex items-center gap-1 text-sm font-semibold">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Dashboard
            </Link>
          </div>
          <h1 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight flex items-center gap-3">
            <User className="h-8 w-8 text-[var(--accent-primary)]" />
            Daftar Pekerja Aktif
          </h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">Registri pekerja, kompetensi teknis, dan sertifikasi kepatuhan K3</p>
        </div>
        <Link
          href="/supervisor/pekerja/tambah"
          className="glass-btn glass-btn-primary"
        >
          <Plus className="h-4 w-4" />
          Tambah Pekerja
        </Link>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-3">
        <div className="glass-sm rounded-xl p-4 text-center">
          <p className="text-2xl font-extrabold text-[var(--text-primary)]">{totalWorkers}</p>
          <p className="text-xs font-semibold text-[var(--text-muted)] mt-1">Total Pekerja</p>
        </div>
        <div className="bg-[var(--accent-success)]/10 rounded-xl border border-[var(--accent-success)]/20 p-4 text-center">
          <p className="text-2xl font-extrabold text-[var(--accent-success)]">{hijauCount}</p>
          <p className="text-xs font-semibold text-[var(--accent-success)] mt-1">HIJAU (Senior)</p>
        </div>
        <div className="bg-[var(--accent-warning)]/10 rounded-xl border border-[var(--accent-warning)]/20 p-4 text-center">
          <p className="text-2xl font-extrabold text-[var(--accent-warning)]">{kuningCount}</p>
          <p className="text-xs font-semibold text-[var(--accent-warning)] mt-1">KUNING (Menengah)</p>
        </div>
        <div className="bg-[var(--accent-danger)]/10 rounded-xl border border-[var(--accent-danger)]/20 p-4 text-center">
          <p className="text-2xl font-extrabold text-[var(--accent-danger)]">{merahCount}</p>
          <p className="text-xs font-semibold text-[var(--accent-danger)] mt-1">MERAH (Junior)</p>
        </div>
      </div>

      {/* Search & Filter */}
      <form className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="text"
            name="search"
            defaultValue={currentSearch}
            placeholder="Cari nama, NIK, atau jabatan..."
            className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
          />
        </div>
        <select
          name="status"
          defaultValue={currentStatus}
          className="px-4 py-2.5 glass-input rounded-xl text-sm font-medium text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
        >
          <option value="">Semua Status</option>
          <option value="HIJAU">HIJAU (Senior)</option>
          <option value="KUNING">KUNING (Menengah)</option>
          <option value="MERAH">MERAH (Junior)</option>
        </select>
        {currentProject && <input type="hidden" name="project" value={currentProject} />}
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/[0.04] hover:bg-white/[0.06] text-[var(--text-secondary)] rounded-xl font-bold text-sm transition-colors"
        >
          <Filter className="h-4 w-4" />
          Filter
        </button>
        {(currentSearch || currentStatus) && (
          <Link
            href={`/supervisor/pekerja${currentProject ? `?project=${currentProject}` : ""}`}
            className="inline-flex items-center px-4 py-2.5 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
          >
            Reset
          </Link>
        )}
      </form>

      {/* Results count */}
      {workers.length === 0 ? (
        <div className="text-center py-16 glass-sm rounded-2xl">
          <User className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-4" />
          <p className="text-[var(--text-muted)] font-semibold">Tidak ada pekerja ditemukan</p>
          {(currentSearch || currentStatus) && (
            <p className="text-sm text-[var(--text-muted)] mt-1">Coba ubah filter atau kata kunci pencarian</p>
          )}
          <Link
            href="/supervisor/pekerja/tambah"
            className="inline-flex items-center gap-2 mt-4 text-[var(--accent-primary)] font-bold text-sm hover:underline"
          >
            <Plus className="h-4 w-4" /> Tambah Pekerja Baru
          </Link>
        </div>
      ) : (
        <>
          <p className="text-xs font-semibold text-[var(--text-muted)]">
            Menampilkan {workers.length} pekerja
            {(currentSearch || currentStatus) && " (filter aktif)"}
          </p>

          {/* Grid Workers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {workers.map((w) => {
              let badgeColor = "";
              let icon = null;
              let description = "";

              if (w.status === "HIJAU") {
                badgeColor = "glass-badge glass-badge-success";
                icon = <Shield className="h-4 w-4 text-[var(--accent-success)]" />;
                description = "Pekerja Senior / Mentor Mandiri. Memenuhi syarat pendampingan penuh.";
              } else if (w.status === "KUNING") {
                badgeColor = "glass-badge glass-badge-warning";
                icon = <AlertTriangle className="h-4 w-4 text-[var(--accent-warning)]" />;
                description = "Pekerja Menengah. Boleh bekerja mandiri pada risiko rendah-sedang.";
              } else {
                badgeColor = "glass-badge glass-badge-danger";
                icon = <ShieldAlert className="h-4 w-4 text-[var(--accent-danger)]" />;
                description = "Pekerja Magang / Junior. Wajib didampingi pekerja status HIJAU (Mentor).";
              }

              return (
                <Link
                  key={w.id}
                  href={`/supervisor/pekerja/${w.id}`}
                  className="glass rounded-2xl p-5 flex flex-col justify-between hover:shadow-md hover:border-[var(--accent-primary)] transition-all group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`h-11 w-11 rounded-full border-2 flex items-center justify-center text-sm font-bold ${getAvatarBgClass(w.status)}`}>
                          {getInitials(w.fullName)}
                        </div>
                        <div>
                          <h3 className="font-extrabold text-[var(--text-primary)] text-[15px] leading-tight group-hover:text-[var(--accent-primary)] transition-colors">
                            {w.fullName}
                          </h3>
                          <p className="text-xs text-[var(--text-muted)] font-semibold mt-0.5">{w.position}</p>
                          {w.site && (
                            <div className="flex items-center gap-1 mt-1 text-[11px] text-[var(--text-muted)]">
                              <MapPin className="h-3 w-3" />
                              {w.site}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeColor}`}>
                        {icon}
                        {w.status}
                      </span>
                    </div>

                    <div className="bg-white/[0.03] border border-[var(--glass-border)] rounded-xl p-3.5 mb-4">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold text-[var(--text-muted)]">Skor Kompetensi</span>
                        <span className="text-sm font-extrabold text-[var(--text-primary)]">{w.competencyScore}%</span>
                      </div>
                      <div className="w-full bg-white/[0.1] h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            w.status === "HIJAU" ? "bg-[var(--accent-success)]" :
                            w.status === "KUNING" ? "bg-[var(--accent-warning)]" : "bg-[var(--accent-danger)]"
                          }`}
                          style={{ width: `${w.competencyScore}%` }}
                        />
                      </div>
                    </div>

                    <p className="text-xs font-semibold text-[var(--text-muted)] leading-relaxed">
                      {description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[var(--glass-border)] flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
                    <span>NIK: {w.nik || "-"}</span>
                    <span className="text-[var(--accent-primary)] group-hover:underline">Lihat Detail →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
