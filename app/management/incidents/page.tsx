import prisma from "@/lib/prisma";
import Link from "next/link";
import {
  AlertTriangle,
  ChevronRight,
  ShieldCheck,
  Calendar,
  User,
  PlusCircle,
  ExternalLink,
  ClipboardList,
  CheckCircle2,
  FileCheck2,
  XCircle,
  AlertCircle
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ManagementIncidentsPage() {
  // 1. Fetch Incident Cases
  const incidentCases = await prisma.incidentCase.findMany({
    include: {
      workOrder: true,
      impactedWorkers: {
        include: {
          worker: true
        }
      },
      evidence: true,
      actions: true
    },
    orderBy: { createdAt: "desc" }
  });

  // 2. Fetch all CAPA actions
  const actions = await prisma.investigationAction.findMany({
    include: {
      incidentCase: true
    },
    orderBy: { dueDate: "asc" }
  });

  const incidentTypesMap: Record<string, string> = {
    NEAR_MISS: "Near Miss",
    FIRST_AID: "First Aid Case",
    MEDICAL_TREATMENT: "Medical Treatment",
    LTI: "Lost Time Injury (LTI)",
    FATALITY: "Fatality",
    ASSET_DAMAGE: "Asset Damage",
    ENVIRONMENTAL: "Environmental Spill"
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[var(--glass-border)] pb-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
          <Link href="/management" className="hover:underline">Manajemen Portal</Link>
          <ChevronRight className="h-3 w-3 text-[var(--text-muted)]" />
          <span>Kasus Insiden</span>
        </div>
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)] mt-2">Investigasi & Manajemen Insiden</h1>
        <p className="text-[var(--text-muted)] text-sm mt-1">
          Daftar seluruh laporan kecelakaan kerja, near miss, penelusuran bukti fisik (Evidence Snapshot), kronologi kejadian, dan pemantauan tindakan perbaikan.
        </p>
      </div>

      {/* Incident cases section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-rose-500" />
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Registri Kasus Insiden K3</h2>
        </div>

        <div className="rounded-2xl border border-[var(--glass-border)] glass overflow-hidden shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[var(--text-muted)] border-collapse">
              <thead className="bg-white/[0.04] text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--glass-border)]">
                <tr>
                  <th className="px-6 py-4">No. Kasus</th>
                  <th className="px-6 py-4">Work Order Terkait</th>
                  <th className="px-6 py-4">Jenis Kejadian</th>
                  <th className="px-6 py-4">Keparahan</th>
                  <th className="px-6 py-4">Lokasi & Tanggal</th>
                  <th className="px-6 py-4 text-center">Bukti / CAPA</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--glass-border)]/40">
                {incidentCases.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-10 text-center text-[var(--text-muted)]">
                      Belum ada laporan insiden yang terdaftar.
                    </td>
                  </tr>
                ) : (
                  incidentCases.map((ic) => {
                    let severityColor = "text-[var(--text-muted)] bg-white/[0.04] border-[var(--glass-border)]";
                    if (ic.severity === "HIGH" || ic.severity === "CRITICAL") {
                      severityColor = "text-rose-400 bg-rose-500/10 border-rose-500/20";
                    } else if (ic.severity === "MEDIUM") {
                      severityColor = "text-amber-400 bg-amber-500/10 border-amber-500/20";
                    } else if (ic.severity === "LOW") {
                      severityColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
                    }

                    let statusColor = "text-[var(--text-muted)] bg-white/[0.04] border-[var(--glass-border)] border";
                    if (ic.status === "OPEN") statusColor = "text-rose-400 bg-rose-500/10 border-rose-500/20 border";
                    if (ic.status === "INVESTIGATING") statusColor = "text-sky-400 bg-sky-500/10 border-sky-500/20 border";
                    if (ic.status === "ACTION_TRACKING") statusColor = "text-amber-400 bg-amber-500/10 border-amber-500/20 border";
                    if (ic.status === "CLOSED") statusColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20 border";

                    const incidentDate = new Date(ic.incidentAt);
                    const formattedDate = incidentDate.toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' });

                    const completedCapa = ic.actions.filter(a => a.status === "CLOSED" || a.status === "VERIFIED").length;
                    const totalCapa = ic.actions.length;

                    return (
                      <tr key={ic.id} className="hover:bg-white/[0.04] transition-colors">
                        <td className="px-6 py-4.5 font-bold text-[var(--text-primary)]">{ic.caseNumber}</td>
                        <td className="px-6 py-4.5">
                          <p className="font-bold text-[var(--text-primary)] leading-tight">{ic.workOrder.woNumber}</p>
                          <span className="text-[11px] text-[var(--text-muted)] block mt-1 truncate max-w-[160px]">{ic.workOrder.taskName}</span>
                        </td>
                        <td className="px-6 py-4.5 font-semibold text-[var(--text-primary)]">
                          {incidentTypesMap[ic.incidentType] || ic.incidentType}
                        </td>
                        <td className="px-6 py-4.5">
                          <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${severityColor}`}>
                            {ic.severity}
                          </span>
                        </td>
                        <td className="px-6 py-4.5">
                          <p className="font-semibold text-[var(--text-secondary)] leading-tight">{ic.location}</p>
                          <span className="text-[10px] text-[var(--text-muted)] block mt-1">{formattedDate}</span>
                        </td>
                        <td className="px-6 py-4.5 text-center">
                          <div className="inline-flex flex-col items-center">
                            <span className="text-xs font-bold text-[var(--text-secondary)]">
                              {ic.evidence.length} File Bukti
                            </span>
                            <span className="text-[10px] text-[var(--text-muted)] mt-0.5">
                              CAPA: {completedCapa}/{totalCapa} Tutup
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4.5">
                          <span className={`inline-block rounded px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${statusColor}`}>
                            {ic.status.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-6 py-4.5 text-center">
                          <Link
                            href={`/investigation/${ic.workOrderId}`}
                            className="inline-flex items-center gap-1 glass-btn px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] shadow transition-colors"
                          >
                            <span>Masuk Investigasi</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CAPA action item tracker section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-amber-500" />
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Corrective & Preventive Action Tracker (CAPA)</h2>
        </div>

        <div className="rounded-2xl border border-[var(--glass-border)] glass overflow-hidden shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[var(--text-muted)] border-collapse">
              <thead className="bg-white/[0.04] text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--glass-border)]">
                <tr>
                  <th className="px-6 py-4">Kasus Insiden</th>
                  <th className="px-6 py-4">Deskripsi Tindakan Mitigasi</th>
                  <th className="px-6 py-4">Jenis Tindakan</th>
                  <th className="px-6 py-4">Penanggung Jawab (PIC)</th>
                  <th className="px-6 py-4">Tanggal Batas</th>
                  <th className="px-6 py-4">Status Rencana</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--glass-border)]/40">
                {actions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-[var(--text-muted)]">
                      Belum ada tindakan CAPA yang terdaftar dalam sistem.
                    </td>
                  </tr>
                ) : (
                  actions.map((action) => {
                    const isOverdue = new Date(action.dueDate) < new Date() && action.status !== "CLOSED" && action.status !== "VERIFIED";

                    let statusText = action.status;
                    let statusColor = "text-[var(--text-muted)] bg-white/[0.04] border border-[var(--glass-border)]";
                    if (action.status === "OPEN") statusColor = "text-[var(--text-secondary)] bg-white/[0.04] border border-[var(--glass-border)]";
                    if (action.status === "IN_PROGRESS") statusColor = "text-amber-400 bg-amber-500/10 border border-amber-500/20";
                    if (action.status === "CLOSED" || action.status === "VERIFIED") statusColor = "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20";
                    if (isOverdue) {
                      statusText = "OVERDUE";
                      statusColor = "text-rose-400 bg-rose-500/10 border border-rose-500/20 animate-pulse";
                    }

                    let typeColor = "text-sky-400 bg-sky-500/10";
                    if (action.actionType === "PREVENTIVE") typeColor = "text-indigo-400 bg-indigo-500/10";

                    const date = new Date(action.dueDate);
                    const formattedDate = date.toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' });

                    return (
                      <tr key={action.id} className="hover:bg-white/[0.04] transition-colors">
                        <td className="px-6 py-4 font-bold text-[var(--text-primary)]">{action.incidentCase.caseNumber}</td>
                        <td className="px-6 py-4 text-[var(--text-primary)] font-medium">
                          {action.description}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-block rounded px-2.5 py-0.5 text-[9px] font-extrabold uppercase ${typeColor}`}>
                            {action.actionType}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-[var(--text-secondary)] font-semibold">{action.pic}</td>
                        <td className={`px-6 py-4 font-bold ${isOverdue ? "text-rose-400" : "text-[var(--text-muted)]"}`}>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>{formattedDate}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-block rounded px-2.5 py-0.5 text-[9px] font-extrabold uppercase ${statusColor}`}>
                            {statusText.replace("_", " ")}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
