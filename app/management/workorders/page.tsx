import prisma from "@/lib/prisma";
import Link from "next/link";
import {
  FileText,
  AlertTriangle,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  CheckCircle,
  Clock,
  User
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ManagementWorkOrdersPage() {
  // Fetch Work Orders
  const dbWorkOrders = await prisma.workOrder.findMany({
    include: {
      allocations: {
        include: {
          worker: true,
          signoffs: true
        }
      },
      documents: {
        include: {
          document: true
        }
      },
      incidentCases: true
    },
    orderBy: { createdAt: "desc" }
  });

  const workOrders = dbWorkOrders.map((wo) => {
    // Calculate total required signoffs vs completed
    let totalSignoffs = 0;
    let completedSignoffs = 0;

    wo.allocations.forEach((alloc) => {
      alloc.signoffs.forEach((s) => {
        totalSignoffs++;
        if (s.hasRead) {
          completedSignoffs++;
        }
      });
    });

    const complianceRate = totalSignoffs > 0
      ? Math.round((completedSignoffs / totalSignoffs) * 100)
      : 100;

    return {
      id: wo.id,
      woNumber: wo.woNumber,
      taskName: wo.taskName,
      assetLocation: wo.assetLocation,
      riskLevel: wo.riskLevel,
      status: wo.status,
      createdBy: wo.createdBy || "System",
      createdAt: wo.createdAt,
      sentAt: wo.sentAt,
      workers: wo.allocations.map(a => ({
        id: a.worker.id,
        fullName: a.worker.fullName,
        status: a.worker.status,
        position: a.worker.position,
        teamRole: a.teamRole
      })),
      documentsCount: wo.documents.length,
      complianceRate,
      totalSignoffs,
      completedSignoffs,
      hasActiveIncident: wo.incidentCases.some(ic => ic.status !== "CLOSED"),
      incidentId: wo.incidentCases.find(ic => ic.status !== "CLOSED")?.id || null
    };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[var(--glass-border)] pb-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
          <Link href="/management" className="hover:underline">Manajemen Portal</Link>
          <ChevronRight className="h-3 w-3 text-[var(--text-muted)]" />
          <span>Work Orders</span>
        </div>
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)] mt-2">Registri Work Order</h1>
        <p className="text-[var(--text-muted)] text-sm mt-1">
          Daftar seluruh penugasan lapangan aktif, kepatuhan safety sign-off mandiri, audit kompetensi tim, dan status mitigasi K3.
        </p>
      </div>

      {/* Registry Table */}
      <div className="rounded-2xl border border-[var(--glass-border)] glass overflow-hidden shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[var(--text-muted)] border-collapse">
            <thead className="bg-white/[0.04] text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--glass-border)]">
              <tr>
                <th className="px-6 py-4">No. Work Order</th>
                <th className="px-6 py-4">Deskripsi Tugas & Lokasi</th>
                <th className="px-6 py-4">Tingkat Risiko</th>
                <th className="px-6 py-4">Tim Pelaksana</th>
                <th className="px-6 py-4 text-center">Kepatuhan K3</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--glass-border)]/40">
              {workOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-[var(--text-muted)]">
                    Belum ada Work Order yang terdaftar dalam sistem.
                  </td>
                </tr>
              ) : (
                workOrders.map((wo) => {
                  let riskColor = "text-[var(--text-muted)] bg-white/[0.04] border-[var(--glass-border)]";
                  if (wo.riskLevel === "HIGH" || wo.riskLevel === "CRITICAL") {
                    riskColor = "text-rose-400 bg-rose-500/10 border-rose-500/20";
                  } else if (wo.riskLevel === "MEDIUM") {
                    riskColor = "text-amber-400 bg-amber-500/10 border-amber-500/20";
                  } else if (wo.riskLevel === "LOW") {
                    riskColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
                  }

                  let statusColor = "text-[var(--text-muted)] bg-white/[0.04]";
                  if (wo.status === "ACTIVE") statusColor = "text-sky-400 bg-sky-500/10 border-sky-500/20 border";
                  if (wo.status === "COMPLETED") statusColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20 border";
                  if (wo.status === "DRAFT") statusColor = "text-[var(--text-muted)] bg-white/[0.04] border-[var(--glass-border)] border border-dashed";

                  return (
                    <tr key={wo.id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="px-6 py-4.5 font-bold text-[var(--text-primary)]">{wo.woNumber}</td>
                      <td className="px-6 py-4.5">
                        <p className="font-bold text-[var(--text-primary)] leading-tight">{wo.taskName}</p>
                        <span className="text-[11px] text-[var(--text-muted)] block mt-1">{wo.assetLocation}</span>
                      </td>
                      <td className="px-6 py-4.5">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${riskColor}`}>
                          {wo.riskLevel}
                        </span>
                      </td>
                      <td className="px-6 py-4.5">
                        <div className="flex flex-wrap gap-1.5 max-w-[240px]">
                          {wo.workers.length === 0 ? (
                            <span className="text-[11px] text-[var(--text-muted)] italic">Belum ada pekerja</span>
                          ) : (
                            wo.workers.map((w) => {
                              let badgeColor = "bg-white/[0.04] text-[var(--text-secondary)]";
                              if (w.status === "HIJAU") badgeColor = "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20";
                              if (w.status === "KUNING") badgeColor = "bg-amber-500/15 text-amber-400 border border-amber-500/20";
                              if (w.status === "MERAH") badgeColor = "bg-rose-500/15 text-rose-400 border border-rose-500/20 animate-pulse";

                              return (
                                <span
                                  key={w.id}
                                  className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold ${badgeColor}`}
                                  title={`${w.position} (${w.teamRole})`}
                                >
                                  {w.fullName}
                                </span>
                              );
                            })
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4.5 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span className={`text-xs font-extrabold ${wo.complianceRate >= 90 ? "text-emerald-400" : wo.complianceRate >= 60 ? "text-amber-400" : "text-rose-400"}`}>
                            {wo.complianceRate}%
                          </span>
                          <span className="text-[10px] text-[var(--text-muted)] mt-0.5">
                            {wo.completedSignoffs}/{wo.totalSignoffs} Sign
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4.5">
                        <span className={`inline-block rounded px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${statusColor}`}>
                          {wo.status}
                        </span>
                      </td>
                      <td className="px-6 py-4.5 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {wo.hasActiveIncident ? (
                            <Link
                              href={`/investigation/${wo.id}`}
                              className="inline-flex items-center gap-1 glass-btn px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] shadow transition-colors"
                            >
                              <AlertTriangle className="h-3.5 w-3.5" />
                              <span>Kasus Aktif</span>
                            </Link>
                          ) : (
                            <span className="text-[11px] text-[var(--text-muted)] italic mr-1">Tidak ada insiden</span>
                          )}
                          {(wo.status === "ACTIVE" || wo.status === "COMPLETED") && (
                            <Link
                              href={`/investigation/${wo.id}`}
                              className="inline-flex items-center gap-1 glass-btn px-2.5 py-1.5 text-xs font-bold text-[var(--text-secondary)] shadow transition-all"
                            >
                              <span>Lihat Audit</span>
                              <ExternalLink className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
