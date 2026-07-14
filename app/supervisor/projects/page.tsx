import prisma from "@/lib/prisma";
import Link from "next/link";
import { Building2, MapPin, Briefcase, Users, ArrowLeft, Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { workers: true, workOrders: true }
      }
    }
  });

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
            <Building2 className="h-8 w-8 text-[var(--accent-primary)]" />
            Manajemen Proyek
          </h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">Kelola proyek dan unit operasi</p>
        </div>
        <Link
          href="/supervisor/projects/tambah"
          className="flex items-center gap-2 glass-btn glass-btn-primary px-5 py-2 rounded-xl text-sm font-bold shadow-md transition-colors"
        >
          <Plus className="h-4 w-4" />
          Tambah Proyek
        </Link>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="glass rounded-2xl border border-[var(--glass-border)] p-12 text-center">
          <Building2 className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-4" />
          <h3 className="text-lg font-bold text-[var(--text-secondary)] mb-2">Belum Ada Proyek</h3>
          <p className="text-[var(--text-muted)] text-sm mb-6">Tambahkan proyek pertama untuk memulai pengelolaan pekerja dan work order.</p>
          <Link
            href="/supervisor/projects/tambah"
            className="inline-flex items-center gap-2 glass-btn glass-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold shadow-md transition-colors"
          >
            <Plus className="h-4 w-4" />
            Tambah Proyek
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/supervisor?project=${project.id}`}
              className="glass rounded-2xl p-5 border border-[var(--glass-border)] hover:shadow-md hover:border-[var(--accent-primary)]/30 transition-all group"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-11 w-11 rounded-xl bg-[var(--accent-primary)]/10 flex items-center justify-center shrink-0 group-hover:bg-[var(--accent-primary)]/20 transition-colors">
                    <Building2 className="h-5 w-5 text-[var(--accent-primary)]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-[var(--text-primary)] text-[15px] leading-tight truncate">
                      {project.name}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] font-semibold mt-0.5 flex items-center gap-1">
                      <Briefcase className="h-3 w-3" />
                      {project.client || "—"}
                    </p>
                  </div>
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${getStatusClass(project.status)}`}>
                  {project.status}
                </span>
              </div>

              {project.location && (
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-4">
                  <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
                  <span className="truncate">{project.location}</span>
                </div>
              )}

              <div className="flex items-center gap-4 pt-4 border-t border-[var(--glass-border)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
                  <Users className="h-4 w-4 text-[var(--text-muted)]" />
                  <span>{project._count.workers} Pekerja</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
                  <Briefcase className="h-4 w-4 text-[var(--text-muted)]" />
                  <span>{project._count.workOrders} WO</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
