import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import {
  Activity,
  ShieldCheck,
  ClipboardCheck,
  Users,
  AlertTriangle,
  FileCheck2,
  ListTodo,
  TrendingUp,
  ArrowRight,
  ShieldAlert,
  UserCheck,
  Clock,
  CheckCircle2
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ManagementDashboardPage() {
  const session = await getSession();
  const userName = session?.name || "Manager";

  // 1. Fetch DB Stats for Compliance
  const totalSignoffs = await prisma.workerSignoff.count();
  const completedSignoffs = await prisma.workerSignoff.count({
    where: { hasRead: true }
  });
  const pendingSignoffs = totalSignoffs - completedSignoffs;
  const complianceRate = totalSignoffs > 0 
    ? Math.round((completedSignoffs / totalSignoffs) * 100) 
    : 100;

  // 2. Fetch Workforce Risk Composition
  const greenWorkers = await prisma.worker.count({ where: { status: "HIJAU", isActive: true } });
  const yellowWorkers = await prisma.worker.count({ where: { status: "KUNING", isActive: true } });
  const redWorkers = await prisma.worker.count({ where: { status: "MERAH", isActive: true } });
  const totalWorkers = greenWorkers + yellowWorkers + redWorkers;

  // 3. Fetch Work Order Stats
  const activeWo = await prisma.workOrder.count({ where: { status: "ACTIVE" } });
  const completedWo = await prisma.workOrder.count({ where: { status: "COMPLETED" } });
  const draftWo = await prisma.workOrder.count({ where: { status: "DRAFT" } });
  const totalWo = activeWo + completedWo + draftWo;

  // 4. Fetch Incident Stats
  const totalIncidents = await prisma.incidentCase.count();
  const openIncidents = await prisma.incidentCase.count({
    where: { status: { in: ["OPEN", "INVESTIGATING", "ACTION_TRACKING"] } }
  });
  
  // Incident severity counts
  const highSevIncidents = await prisma.incidentCase.count({
    where: { severity: { in: ["HIGH", "CRITICAL"] } }
  });
  const medSevIncidents = await prisma.incidentCase.count({
    where: { severity: "MEDIUM" }
  });
  const lowSevIncidents = await prisma.incidentCase.count({
    where: { severity: "LOW" }
  });

  // 5. Fetch CAPA Action Tracker Stats
  const totalActions = await prisma.investigationAction.count();
  const openActions = await prisma.investigationAction.count({ where: { status: "OPEN" } });
  const inProgressActions = await prisma.investigationAction.count({ where: { status: "IN_PROGRESS" } });
  const closedActions = await prisma.investigationAction.count({ where: { status: { in: ["CLOSED", "VERIFIED"] } } });

  // 6. Fetch Recent High-Risk Work Orders for registry overview
  const recentWorkOrders = await prisma.workOrder.findMany({
    include: {
      allocations: {
        include: { worker: true }
      },
      documents: {
        include: { document: true }
      }
    },
    orderBy: { createdAt: "desc" },
    take: 5
  });

  // 7. Fetch Open Corrective Actions
  const openActionDetails = await prisma.investigationAction.findMany({
    where: { status: { in: ["OPEN", "IN_PROGRESS"] } },
    include: {
      incidentCase: true
    },
    orderBy: { dueDate: "asc" },
    take: 5
  });

  // Donut chart calculations
  const donutRadius = 50;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const strokeDashoffset = donutCircumference - (complianceRate / 100) * donutCircumference;

  return (
    <div className="space-y-8">
      {/* Upper Welcome Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-[var(--glass-border)] pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent-success)]">Ringkasan Eksekutif</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Dashboard Kepatuhan K3 & Risiko</h1>
          <p className="text-[var(--text-muted)] text-sm mt-1.5">
            Selamat bekerja kembali, <span className="font-semibold text-[var(--text-primary)]">{userName}</span>. Tinjau kepatuhan personel, status penugasan, insiden, dan penutupan mitigasi K3 secara real-time.
          </p>
        </div>
        <div className="flex gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--glass-bg-surface)] border border-[var(--glass-border)] text-xs font-bold text-[var(--text-secondary)]">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Live DB Synced
          </span>
        </div>
      </div>

      {/* Primary KPI Stats Row */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1: Compliance Rate */}
        <div className="rounded-2xl border border-[var(--glass-border)] glass-sm p-6 flex flex-col justify-between hover:border-emerald-500/30 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Kepatuhan Sign-Off</span>
            <div className="rounded-lg p-2 bg-emerald-500/10 text-[var(--accent-success)]">
              <FileCheck2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-white">{complianceRate}%</h3>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              {completedSignoffs} dari {totalSignoffs} dokumen K3 ditandatangani pekerja
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--glass-border)] flex items-center gap-1.5 text-[10px] text-[var(--accent-success)] font-bold">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Target Industri: &gt;95%</span>
          </div>
        </div>

        {/* KPI 2: Active Work Orders */}
        <div className="rounded-2xl border border-[var(--glass-border)] glass-sm p-6 flex flex-col justify-between hover:border-sky-500/30 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Work Order Aktif</span>
            <div className="rounded-lg p-2 bg-sky-500/10 text-sky-400">
              <Activity className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-white">{activeWo} <span className="text-sm font-normal text-[var(--text-muted)]">WO</span></h3>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Dari total {totalWo} penugasan lapangan yang terdaftar
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--glass-border)] flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] font-semibold">
            <span>Draf: {draftWo}</span>
            <span className="h-1 w-1 rounded-full bg-[var(--glass-bg-elevated)]" />
            <span>Selesai: {completedWo}</span>
          </div>
        </div>

        {/* KPI 3: Incident Cases */}
        <div className="rounded-2xl border border-[var(--glass-border)] glass-sm p-6 flex flex-col justify-between hover:border-rose-500/30 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Kasus Insiden</span>
            <div className="rounded-lg p-2 bg-rose-500/10 text-[var(--accent-danger)]">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-white">{openIncidents} <span className="text-xs font-normal text-[var(--text-muted)]">dalam investigasi</span></h3>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              {totalIncidents} dilaporkan, {totalIncidents - openIncidents} kasus telah ditutup
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--glass-border)] flex items-center gap-1.5 text-[10px] text-[var(--accent-danger)] font-bold">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>{highSevIncidents} Kasus Risiko Tinggi/Kritis</span>
          </div>
        </div>

        {/* KPI 4: CAPA Actions */}
        <div className="rounded-2xl border border-[var(--glass-border)] glass-sm p-6 flex flex-col justify-between hover:border-amber-500/30 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Rencana Tindak Lanjut</span>
            <div className="rounded-lg p-2 bg-amber-500/10 text-[var(--accent-warning)]">
              <ListTodo className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-white">{openActions + inProgressActions} <span className="text-sm font-normal text-[var(--text-muted)]">Tindakan</span></h3>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              {closedActions} selesai ditindaklanjuti dari total {totalActions} CAPA
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--glass-border)] flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] font-semibold">
            <span>Baru: {openActions}</span>
            <span className="h-1 w-1 rounded-full bg-[var(--glass-bg-elevated)]" />
            <span>Sedang Jalan: {inProgressActions}</span>
          </div>
        </div>
      </section>

      {/* Main Analytics Visualizations */}
      <section className="grid gap-6 lg:grid-cols-3">
        {/* Visual 1: Donut Chart Kepatuhan */}
        <div className="rounded-2xl border border-[var(--glass-border)] glass p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Visualisasi Kepatuhan K3</h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">Persentase pekerja yang telah melakukan digital sign-off JSA & SOP sebelum bekerja.</p>
          </div>
          
          <div className="my-6 flex justify-center relative items-center">
            {/* SVG Donut Chart */}
            <svg width="160" height="160" viewBox="0 0 120 120" className="transform -rotate-90">
              <circle
                cx="60"
                cy="60"
                r={donutRadius}
                fill="transparent"
                stroke="#0f172a"
                strokeWidth="12"
              />
              <circle
                cx="60"
                cy="60"
                r={donutRadius}
                fill="transparent"
                stroke="url(#compliance-gradient)"
                strokeWidth="12"
                strokeDasharray={donutCircumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
              <defs>
                <linearGradient id="compliance-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute text-center">
              <span className="text-3xl font-extrabold text-white block leading-none">{complianceRate}%</span>
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider mt-1 block">Patuh K3</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center text-xs border-t border-[var(--glass-border)] pt-4">
            <div>
              <span className="text-[var(--text-muted)] block">Selesai Dibaca</span>
              <span className="text-sm font-bold text-[var(--accent-success)] block mt-0.5">{completedSignoffs} Dok</span>
            </div>
            <div className="border-l border-[var(--glass-border)]">
              <span className="text-[var(--text-muted)] block">Belum Dibaca</span>
              <span className="text-sm font-bold text-[var(--accent-danger)] block mt-0.5">{pendingSignoffs} Dok</span>
            </div>
          </div>
        </div>

        {/* Visual 2: Komposisi Risiko Kru */}
        <div className="rounded-2xl border border-[var(--glass-border)] glass p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Komposisi Risiko Tenaga Kerja</h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">Breakdown status safety pekerja lapangan aktif berdasarkan nilai kompetensi.</p>
          </div>

          <div className="my-6 space-y-4">
            {/* Stacked Progress Bar representation */}
            <div className="h-6 w-full rounded-lg overflow-hidden flex bg-[var(--glass-bg-surface)] border border-[var(--glass-border)]">
              {greenWorkers > 0 && (
                <div 
                  className="bg-emerald-500 transition-all" 
                  style={{ width: `${(greenWorkers / totalWorkers) * 100}%` }}
                  title={`Hijau: ${greenWorkers} Pekerja`}
                />
              )}
              {yellowWorkers > 0 && (
                <div 
                  className="bg-amber-500 transition-all" 
                  style={{ width: `${(yellowWorkers / totalWorkers) * 100}%` }}
                  title={`Kuning: ${yellowWorkers} Pekerja`}
                />
              )}
              {redWorkers > 0 && (
                <div 
                  className="bg-rose-500 transition-all" 
                  style={{ width: `${(redWorkers / totalWorkers) * 100}%` }}
                  title={`Merah: ${redWorkers} Pekerja`}
                />
              )}
            </div>

            {/* Legends & Detailed Counts */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-emerald-500" />
                  <span className="font-semibold text-[var(--text-secondary)]">Hijau (Kompeten / Lead)</span>
                </div>
                <span className="font-bold text-white">{greenWorkers} Pekerja ({totalWorkers > 0 ? Math.round((greenWorkers / totalWorkers) * 100) : 0}%)</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-amber-500" />
                  <span className="font-semibold text-[var(--text-secondary)]">Kuning (Dasar / Perlu Pengawasan)</span>
                </div>
                <span className="font-bold text-white">{yellowWorkers} Pekerja ({totalWorkers > 0 ? Math.round((yellowWorkers / totalWorkers) * 100) : 0}%)</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-500" />
                  <span className="font-semibold text-[var(--text-secondary)]">Merah (Wajib Pendampingan Hijau)</span>
                </div>
                <span className="font-bold text-[var(--accent-danger)]">{redWorkers} Pekerja ({totalWorkers > 0 ? Math.round((redWorkers / totalWorkers) * 100) : 0}%)</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--glass-border)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span>Total Pekerja Aktif</span>
            <span className="font-bold text-[var(--text-secondary)]">{totalWorkers} Personel</span>
          </div>
        </div>

        {/* Visual 3: Distribusi Insiden */}
        <div className="rounded-2xl border border-[var(--glass-border)] glass p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Keparahan Kasus Insiden</h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">Status dan severity kasus yang dilaporkan dalam investigasi digital.</p>
          </div>

          <div className="my-6 space-y-4">
            {/* Simple horizontal bar graphs for severity */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Tinggi & Kritis</span>
                <span className="font-bold text-[var(--accent-danger)]">{highSevIncidents} Kasus</span>
              </div>
              <div className="h-2 w-full bg-[var(--glass-bg-surface)] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-rose-500 rounded-full" 
                  style={{ width: `${totalIncidents > 0 ? (highSevIncidents / totalIncidents) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Medium / Sedang</span>
                <span className="font-bold text-[var(--accent-warning)]">{medSevIncidents} Kasus</span>
              </div>
              <div className="h-2 w-full bg-[var(--glass-bg-surface)] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-amber-500 rounded-full" 
                  style={{ width: `${totalIncidents > 0 ? (medSevIncidents / totalIncidents) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Rendah / Minor</span>
                <span className="font-bold text-[var(--accent-success)]">{lowSevIncidents} Kasus</span>
              </div>
              <div className="h-2 w-full bg-[var(--glass-bg-surface)] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 rounded-full" 
                  style={{ width: `${totalIncidents > 0 ? (lowSevIncidents / totalIncidents) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--glass-border)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span>Rasio Penyelesaian</span>
            <span className="font-bold text-[var(--accent-success)]">
              {totalIncidents > 0 ? Math.round(((totalIncidents - openIncidents) / totalIncidents) * 100) : 100}% Selesai
            </span>
          </div>
        </div>
      </section>

      {/* Detailed Tables Registry Summary */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Registry 1: Recent Work Orders */}
        <div className="rounded-2xl border border-[var(--glass-border)] glass p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--glass-border)] pb-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4.5 w-4.5 text-sky-400" />
              <h3 className="text-base font-bold text-white">Work Order Terkini</h3>
            </div>
            <Link href="/management/workorders" className="text-xs font-bold text-[var(--accent-success)] hover:text-[var(--accent-success)] flex items-center gap-1">
              Lihat Semua
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[var(--text-muted)]">
              <thead>
                <tr className="border-b border-[var(--glass-border)] text-[var(--text-muted)] font-semibold uppercase">
                  <th className="py-2.5">No. WO</th>
                  <th className="py-2.5">Pekerjaan</th>
                  <th className="py-2.5 text-center">Komposisi Kru</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--glass-border)]">
                {recentWorkOrders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-[var(--text-muted)]">Belum ada Work Order.</td>
                  </tr>
                ) : (
                  recentWorkOrders.map((wo) => {
                    // Risk and status pill colors
                    let statusClass = "text-[var(--text-muted)] bg-[var(--glass-bg-base)]";
                    if (wo.status === "ACTIVE") statusClass = "text-sky-400 bg-sky-500/10 border border-sky-500/20";
                    if (wo.status === "COMPLETED") statusClass = "text-[var(--accent-success)] bg-emerald-500/10 border border-emerald-500/20";

                    // Determine worker statuses
                    const roles = wo.allocations.map(a => a.worker.status);
                    const greenCount = roles.filter(r => r === "HIJAU").length;
                    const yellowCount = roles.filter(r => r === "KUNING").length;
                    const redCount = roles.filter(r => r === "MERAH").length;

                    return (
                      <tr key={wo.id} className="hover:bg-white/[0.04]">
                        <td className="py-3 font-bold text-white">{wo.woNumber}</td>
                        <td className="py-3">
                          <p className="font-semibold text-[var(--text-primary)]">{wo.taskName}</p>
                          <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">{wo.assetLocation}</span>
                        </td>
                        <td className="py-3 text-center">
                          <div className="inline-flex gap-1.5">
                            {greenCount > 0 && <span className="h-3 px-1 rounded bg-emerald-500 text-[8px] font-bold text-slate-950 flex items-center justify-center">H:{greenCount}</span>}
                            {yellowCount > 0 && <span className="h-3 px-1 rounded bg-amber-500 text-[8px] font-bold text-slate-950 flex items-center justify-center">K:{yellowCount}</span>}
                            {redCount > 0 && <span className="h-3 px-1 rounded bg-rose-500 text-[8px] font-bold text-slate-950 flex items-center justify-center">M:{redCount}</span>}
                          </div>
                        </td>
                        <td className="py-3 text-right">
                          <span className={`inline-block rounded px-2 py-0.5 text-[10px] font-extrabold ${statusClass}`}>
                            {wo.status}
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

        {/* Registry 2: Open CAPAs */}
        <div className="rounded-2xl border border-[var(--glass-border)] glass p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--glass-border)] pb-3">
            <div className="flex items-center gap-2">
              <ListTodo className="h-4.5 w-4.5 text-[var(--accent-warning)]" />
              <h3 className="text-base font-bold text-white">Tindak Lanjut CAPA Aktif</h3>
            </div>
            <Link href="/management/incidents" className="text-xs font-bold text-[var(--accent-success)] hover:text-[var(--accent-success)] flex items-center gap-1">
              Kelola Insiden
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[var(--text-muted)]">
              <thead>
                <tr className="border-b border-[var(--glass-border)] text-[var(--text-muted)] font-semibold uppercase">
                  <th className="py-2.5">Deskripsi Tindakan</th>
                  <th className="py-2.5">PIC</th>
                  <th className="py-2.5">Jatuh Tempo</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--glass-border)]">
                {openActionDetails.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-[var(--text-muted)]">Semua rencana tindak lanjut (CAPA) telah selesai ditutup.</td>
                  </tr>
                ) : (
                  openActionDetails.map((action) => {
                    const isOverdue = new Date(action.dueDate) < new Date() && action.status !== "CLOSED" && action.status !== "VERIFIED";

                    let statusText = action.status;
                    let statusColor = "text-[var(--text-muted)] bg-[var(--glass-bg-surface)] border border-[var(--glass-border)]";
                    if (action.status === "OPEN") statusColor = "text-[var(--text-secondary)] bg-[var(--glass-bg-elevated)] border border-[var(--glass-border)]";
                    if (action.status === "IN_PROGRESS") statusColor = "text-[var(--accent-warning)] bg-amber-500/10 border border-amber-500/20";
                    if (isOverdue) {
                      statusText = "OVERDUE";
                      statusColor = "text-[var(--accent-danger)] bg-rose-500/10 border border-rose-500/20 animate-pulse";
                    }

                    const date = new Date(action.dueDate);
                    const formattedDate = date.toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' });

                    return (
                      <tr key={action.id} className="hover:bg-white/[0.04]">
                        <td className="py-3 pr-2">
                          <p className="font-semibold text-[var(--text-primary)] line-clamp-1">{action.description}</p>
                          <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">Ref: {action.incidentCase.caseNumber} ({action.actionType})</span>
                        </td>
                        <td className="py-3 font-medium text-[var(--text-secondary)]">{action.pic}</td>
                        <td className={`py-3 font-semibold ${isOverdue ? "text-[var(--accent-danger)]" : "text-[var(--text-muted)]"}`}>{formattedDate}</td>
                        <td className="py-3 text-right">
                          <span className={`inline-block rounded px-2 py-0.5 text-[9px] font-extrabold ${statusColor}`}>
                            {statusText}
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
