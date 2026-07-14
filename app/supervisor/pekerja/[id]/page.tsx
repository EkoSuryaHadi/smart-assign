import prisma from "@/lib/prisma";
import Link from "next/link";
import {
  ArrowLeft, User, Shield, AlertTriangle, ShieldAlert,
  Phone, MapPin, Calendar, Hash, Briefcase, Award,
  ClipboardList, Activity, Pencil, FileText
} from "lucide-react";
import WorkerTimesheet from "@/components/WorkerTimesheet";
import DocumentUploader from "@/components/DocumentUploader";
import DocumentList from "@/components/DocumentList";

export const dynamic = "force-dynamic";

export default async function WorkerDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idStr } = await params;
  const workerId = parseInt(idStr);
  if (isNaN(workerId)) {
    return (
      <div className="text-center py-16">
        <p className="text-[var(--text-muted)] font-semibold">ID Pekerja tidak valid</p>
      </div>
    );
  }

  const worker = await prisma.worker.findUnique({
    where: { id: workerId },
    include: { project: true }
  });

  if (!worker) {
    return (
      <div className="text-center py-16">
        <User className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-4" />
        <p className="text-[var(--text-muted)] font-semibold">Pekerja tidak ditemukan</p>
        <Link
          href="/supervisor/pekerja"
          className="text-[var(--accent-primary)] text-sm font-bold mt-2 inline-block hover:underline"
        >
          Kembali ke Daftar Pekerja
        </Link>
      </div>
    );
  }

  // Fetch task allocations for this worker
  const allocations = await prisma.taskAllocation.findMany({
    where: { workerId: workerId },
    include: {
      workOrder: { select: { id: true, woNumber: true, taskName: true, assetLocation: true, riskLevel: true, status: true } }
    },
    orderBy: { createdAt: "desc" },
    take: 20
  });

  // Fetch audit logs for this worker
  const auditLogs = await prisma.auditLog.findMany({
    where: {
      payload: { contains: worker.fullName }
    },
    orderBy: { createdAt: "desc" },
    take: 15
  });

  // Fetch timesheets for this worker
  const timesheets = await prisma.timesheet.findMany({
    where: { workerId },
    include: {
      workOrder: { select: { id: true, woNumber: true, taskName: true } }
    },
    orderBy: { clockIn: "desc" },
    take: 20
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const getStatusBadge = (status: string) => {
    if (status === "HIJAU") {
      return {
        bg: "glass-badge glass-badge-success",
        icon: <Shield className="h-5 w-5 text-[var(--accent-success)]" />,
        label: "HIJAU - Senior / Mentor Mandiri"
      };
    }
    if (status === "KUNING") {
      return {
        bg: "glass-badge glass-badge-warning",
        icon: <AlertTriangle className="h-5 w-5 text-[var(--accent-warning)]" />,
        label: "KUNING - Pekerja Menengah"
      };
    }
    return {
      bg: "glass-badge glass-badge-danger",
      icon: <ShieldAlert className="h-5 w-5 text-[var(--accent-danger)]" />,
      label: "MERAH - Magang / Junior"
    };
  };

  const getRiskBadge = (risk: string) => {
    if (risk === "CRITICAL") return "bg-[var(--accent-danger)]/10 text-[var(--accent-danger)] border-[var(--accent-danger)]/20";
    if (risk === "HIGH") return "bg-[var(--accent-safety)]/10 text-[var(--accent-safety)] border-[var(--accent-safety)]/20";
    if (risk === "MEDIUM") return "bg-[var(--accent-warning)]/10 text-[var(--accent-warning)] border-[var(--accent-warning)]/20";
    return "bg-[var(--accent-success)]/10 text-[var(--accent-success)] border-[var(--accent-success)]/20";
  };

  const statusBadge = getStatusBadge(worker.status);

  // Serialize timesheets for client component
  const serializedTimesheets = timesheets.map((t) => ({
    ...t,
    clockIn: t.clockIn.toISOString(),
    clockOut: t.clockOut?.toISOString() || null,
    createdAt: t.createdAt.toISOString()
  }));

  return (
    <div className="space-y-6">
      {/* Back header */}
      <div className="flex items-center gap-2 text-[var(--text-muted)] mb-1">
        <Link
          href="/supervisor/pekerja"
          className="hover:text-[var(--accent-primary)] transition-colors flex items-center gap-1 text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Pekerja
        </Link>
      </div>

      {/* Header */}
      <div className="glass-sm rounded-2xl p-6">
        <div className="flex flex-col md:flex-row items-start gap-6">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {worker.photo ? (
              <img
                src={worker.photo}
                alt={worker.fullName}
                className="h-24 w-24 rounded-2xl object-cover border-4 border-white shadow-lg"
              />
            ) : (
              <div className={`h-24 w-24 rounded-2xl border-4 border-white shadow-lg flex items-center justify-center text-2xl font-extrabold ${
                worker.status === "HIJAU"
                  ? "bg-[var(--accent-success)]/10 text-[var(--accent-success)]"
                  : worker.status === "KUNING"
                  ? "bg-[var(--accent-warning)]/10 text-[var(--accent-warning)]"
                  : "bg-[var(--accent-danger)]/10 text-[var(--accent-danger)]"
              }`}>
                {getInitials(worker.fullName)}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">{worker.fullName}</h1>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${statusBadge.bg}`}>
                    {statusBadge.icon}
                    {statusBadge.label}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border-[var(--accent-primary)]/20">
                    <Briefcase className="h-4 w-4" />
                    {worker.position}
                  </span>
                </div>
              </div>
              <Link
                href={`/supervisor/pekerja/${worker.id}/edit`}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/[0.04] text-[var(--text-secondary)] rounded-xl font-bold text-sm hover:bg-white/[0.06] transition-colors"
              >
                <Pencil className="h-4 w-4" />
                Edit Pekerja
              </Link>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              {worker.nik && (
                <div className="flex items-center gap-2 text-sm">
                  <Hash className="h-4 w-4 text-[var(--text-muted)] flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-[var(--text-muted)]">NIK</p>
                    <p className="font-semibold text-[var(--text-primary)]">{worker.nik}</p>
                  </div>
                </div>
              )}
              {worker.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-[var(--text-muted)] flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-[var(--text-muted)]">Telepon</p>
                    <p className="font-semibold text-[var(--text-primary)]">{worker.phone}</p>
                  </div>
                </div>
              )}
              {(worker.site || worker.project) && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-[var(--text-muted)] flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-[var(--text-muted)]">Site</p>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {worker.site || worker.project?.name || "-"}
                    </p>
                  </div>
                </div>
              )}
              {worker.joinDate && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-[var(--text-muted)] flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-[var(--text-muted)]">Tanggal Bergabung</p>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {new Date(worker.joinDate).toLocaleDateString("id-ID")}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Competency + History WO */}
        <div className="lg:col-span-2 space-y-6">
          {/* Kompetensi Card */}
          <div className="glass-sm rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Award className="h-5 w-5 text-[var(--accent-primary)]" />
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Kompetensi</h2>
            </div>
            <div className="bg-white/[0.03] border border-[var(--glass-border)] rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-[var(--text-muted)]">Skor Kompetensi</span>
                <span className="text-3xl font-extrabold text-[var(--text-primary)]">{worker.competencyScore}%</span>
              </div>
              <div className="w-full bg-white/[0.1] h-3 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    worker.status === "HIJAU"
                      ? "bg-[var(--accent-success)]"
                      : worker.status === "KUNING"
                      ? "bg-[var(--accent-warning)]"
                      : "bg-[var(--accent-danger)]"
                  }`}
                  style={{ width: `${worker.competencyScore}%` }}
                ></div>
              </div>
              <div className="flex justify-between mt-2 text-xs font-bold text-[var(--text-muted)]">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
              <p className="text-xs font-semibold text-[var(--text-muted)] mt-3 leading-relaxed">
                {worker.status === "HIJAU"
                  ? "Pekerja dengan kompetensi tinggi. Dapat bertindak sebagai mentor dan bekerja mandiri pada semua tingkat risiko."
                  : worker.status === "KUNING"
                  ? "Pekerja dengan kompetensi menengah. Dapat bekerja mandiri pada risiko rendah hingga sedang."
                  : "Pekerja dengan kompetensi dasar. Wajib didampingi oleh pekerja status HIJAU (Mentor) dalam setiap pekerjaan."
                }
              </p>
            </div>
          </div>

          {/* History WO */}
          <div className="glass-sm rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <ClipboardList className="h-5 w-5 text-[var(--accent-primary)]" />
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Riwayat Work Order</h2>
            </div>
            {allocations.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] font-semibold py-4 text-center">
                Belum ada riwayat penugasan
              </p>
            ) : (
              <div className="space-y-3">
                {allocations.map((alloc) => (
                  <div
                    key={alloc.id}
                    className="flex items-center justify-between p-3.5 bg-white/[0.02] border border-[var(--glass-border)] rounded-xl"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex-shrink-0 w-1.5 h-8 rounded-full bg-[var(--accent-primary)]"></div>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[var(--text-primary)] truncate">
                          {alloc.workOrder.woNumber}
                        </p>
                        <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                          {alloc.workOrder.taskName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${getRiskBadge(alloc.workOrder.riskLevel)}`}>
                        {alloc.workOrder.riskLevel}
                      </span>
                      <span className="text-[11px] font-bold text-[var(--text-muted)]">
                        {alloc.teamRole}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Timesheet + Dokumen + Log Aktivitas */}
        <div className="space-y-6">
          {/* Timesheet Section */}
          <WorkerTimesheet
            workerId={worker.id}
            timesheets={serializedTimesheets as any}
            workerName={worker.fullName}
          />

          {/* Dokumen Pekerja */}
          <div className="glass-sm rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="h-5 w-5 text-[var(--accent-primary)]" />
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Dokumen</h2>
            </div>
            <p className="text-xs font-semibold text-[var(--text-muted)] mb-4">
              Unggah sertifikat, foto, izin, atau kontrak untuk {worker.fullName}
            </p>
            
            <DocumentUploader
              referenceType="WORKER"
              referenceId={worker.id}
            />
            
            <div className="mt-6">
              <h3 className="text-sm font-bold text-[var(--text-secondary)] mb-3">Dokumen Tersimpan</h3>
              <DocumentList
                referenceType="WORKER"
                referenceId={worker.id}
              />
            </div>
          </div>

          {/* Log Aktivitas */}
          <div className="glass-sm rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="h-5 w-5 text-[var(--accent-primary)]" />
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Log Aktivitas</h2>
            </div>
            {auditLogs.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] font-semibold py-4 text-center">
                Belum ada log aktivitas
              </p>
            ) : (
              <div className="space-y-3">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex gap-3 p-3 bg-white/[0.02] border border-[var(--glass-border)] rounded-xl"
                  >
                    <div className="flex-shrink-0 w-2 h-2 rounded-full bg-[var(--accent-primary)]/60 mt-1.5"></div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--text-primary)]">{log.eventType}</p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {new Date(log.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </p>
                      {log.payload && (
                        <p className="text-[11px] text-[var(--text-muted)] mt-1 truncate">
                          {log.payload.length > 80
                            ? log.payload.slice(0, 80) + "..."
                            : log.payload}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
