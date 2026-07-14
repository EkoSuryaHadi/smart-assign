import prisma from "@/lib/prisma";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Calendar, MapPin, User, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SupervisorIncidentsPage() {
  const incidents = await prisma.incidentCase.findMany({
    include: {
      workOrder: true,
      evidence: true,
      actions: true
    },
    orderBy: { incidentAt: "desc" }
  });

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
            <AlertTriangle className="h-8 w-8 text-[var(--accent-primary)]" />
            Registri Insiden & Investigasi
          </h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">Log insiden keselamatan, investigasi root-cause (RCA), dan pelacakan tindakan perbaikan</p>
        </div>
      </div>

      {/* Main List */}
      <div className="space-y-6">
        {incidents.map((incident) => (
          <div key={incident.id} className="glass rounded-2xl p-6 shadow-sm">
            {/* Header Case */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--glass-border)] pb-4 mb-5">
              <div>
                <span className="text-xs font-bold text-[var(--accent-danger)] bg-[var(--accent-danger)]/10 border border-[var(--accent-danger)]/20 px-2.5 py-1 rounded-md">
                  {incident.caseNumber}
                </span>
                <h3 className="text-base font-extrabold text-[var(--text-primary)] mt-2">
                  Tipe: {incident.incidentType} (Keparahan: {incident.severity})
                </h3>
              </div>
              <div>
                <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${
                  incident.status === "CLOSED"
                    ? "bg-[var(--accent-success)]/10 border-[var(--accent-success)]/20 text-[var(--accent-success)]"
                    : "bg-[var(--accent-danger)]/10 border-[var(--accent-danger)]/20 text-[var(--accent-danger)]"
                }`}>
                  Investigasi: {incident.status}
                </span>
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Location & Time */}
              <div className="space-y-3.5">
                <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Detail Kejadian</h4>
                <div className="flex items-start gap-2.5 text-sm text-[var(--text-muted)]">
                  <MapPin className="h-5 w-5 text-[var(--text-muted)] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[var(--text-primary)] block">Lokasi:</span>
                    {incident.location}
                  </div>
                </div>
                <div className="flex items-start gap-2.5 text-sm text-[var(--text-muted)]">
                  <Calendar className="h-5 w-5 text-[var(--text-muted)] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[var(--text-primary)] block">Tanggal & Waktu:</span>
                    {new Date(incident.incidentAt).toLocaleString("id-ID")}
                  </div>
                </div>
                <div className="flex items-start gap-2.5 text-sm text-[var(--text-muted)]">
                  <User className="h-5 w-5 text-[var(--text-muted)] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[var(--text-primary)] block">Work Order Terkait:</span>
                    {incident.workOrder.woNumber} - {incident.workOrder.taskName}
                  </div>
                </div>
              </div>

              {/* Description & Cause */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">Deskripsi</h4>
                  <p className="text-sm font-semibold text-[var(--text-secondary)] leading-relaxed bg-white/[0.03] border border-[var(--glass-border)] p-3 rounded-xl">
                    {incident.description}
                  </p>
                </div>
                {incident.rootCause && (
                  <div>
                    <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1">Akar Masalah (RCA)</h4>
                    <p className="text-xs text-[var(--accent-danger)] bg-[var(--accent-danger)]/10 border border-[var(--accent-danger)]/20 p-2.5 rounded-lg font-semibold leading-normal">
                      {incident.rootCause}
                    </p>
                  </div>
                )}
              </div>

              {/* Corrective Actions */}
              <div>
                <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-3">Tindakan Perbaikan ({incident.actions.length})</h4>
                <div className="space-y-2.5">
                  {incident.actions.map((act) => (
                    <div key={act.id} className="bg-white/[0.03] border border-[var(--glass-border)] rounded-xl p-3 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--text-primary)] leading-normal">
                          {act.description}
                        </span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                          act.status === "CLOSED" ? "bg-[var(--accent-success)]/10 text-[var(--accent-success)]" : "bg-[var(--accent-warning)]/10 text-[var(--accent-warning)]"
                        }`}>
                          {act.status}
                        </span>
                      </div>
                      <div className="mt-2 pt-2 border-t border-[var(--glass-border)] flex items-center justify-between text-[10px] text-[var(--text-muted)] font-bold">
                        <span>PIC: {act.pic}</span>
                        <span>Due: {new Date(act.dueDate).toLocaleDateString("id-ID")}</span>
                      </div>
                    </div>
                  ))}
                  {incident.actions.length === 0 && (
                    <p className="text-xs text-[var(--text-muted)] italic">Belum ada tindakan perbaikan.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {incidents.length === 0 && (
          <div className="glass rounded-2xl p-12 text-center shadow-sm">
            <AlertTriangle className="h-12 w-12 text-[var(--accent-success)] mx-auto mb-3" />
            <h3 className="text-lg font-bold text-[var(--text-secondary)]">Zero Incident / Operasi Aman</h3>
            <p className="text-sm text-[var(--text-muted)] mt-1">Tidak ada laporan kecelakaan kerja atau near-miss tercatat di unit kerja ini.</p>
          </div>
        )}
      </div>
    </div>
  );
}
