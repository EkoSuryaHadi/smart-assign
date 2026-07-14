import prisma from "@/lib/prisma";
import Link from "next/link";
import { ClipboardList, ArrowLeft, MapPin, Users, FileText, ShieldCheck } from "lucide-react";
import type { WorkerStatus } from "@/lib/types";
import WorkOrderDocumentSection from "@/components/WorkOrderDocumentSection";

export const dynamic = "force-dynamic";

interface WorkOrdersPageProps {
  searchParams: Promise<{ project?: string }>;
}

function ApprovalMiniBadge({ approvals }: { approvals: any[] }) {
  const stages = ["SUPERVISOR", "HSE", "MANAGER"];
  const approvalMap = new Map(approvals.map((a: any) => [a.stage, a]));
  const allApproved = stages.every((s) => approvalMap.get(s)?.status === "APPROVED");
  const hasRejected = stages.some((s) => approvalMap.get(s)?.status === "REJECTED");
  const anyExist = approvals.length > 0;

  if (!anyExist) return null;

  return (
    <div className="flex items-center gap-1 mt-1.5">
      {stages.map((stage) => {
        const a = approvalMap.get(stage);
        const color = a?.status === "APPROVED" ? "bg-[var(--accent-success)]" :
                      a?.status === "REJECTED" ? "bg-[var(--accent-danger)]" : "bg-[var(--text-muted)]";
        return (
          <div
            key={stage}
            className={`h-1.5 w-1.5 rounded-full ${color}`}
            title={`${stage}: ${a?.status || "PENDING"}`}
          />
        );
      })}
      <span className={`text-[10px] font-bold ${
        allApproved ? "text-[var(--accent-success)]" : hasRejected ? "text-[var(--accent-danger)]" : "text-[var(--accent-warning)]"
      }`}>
        {allApproved ? "Approved" : hasRejected ? "Ditolak" : "Pending"}
      </span>
    </div>
  );
}

export default async function SupervisorWorkOrdersPage({ searchParams }: WorkOrdersPageProps) {
  const { project: projectParam } = await searchParams;
  const projectId = projectParam ? parseInt(projectParam) : null;
  const projectFilter = projectId ? { projectId } : {};

  const workOrders = await prisma.workOrder.findMany({
    where: projectFilter,
    include: {
      allocations: {
        include: {
          worker: true
        }
      },
      documents: {
        include: {
          document: true
        }
      },
      project: true,
      approvals: {
        orderBy: { createdAt: "asc" }
      }
    },
    orderBy: { createdAt: "desc" }
  });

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
            <ClipboardList className="h-8 w-8 text-[var(--accent-primary)]" />
            Registri Work Order
          </h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">Daftar penugasan kerja dan status kepatuhan kru</p>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="glass-sm rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-[var(--glass-border)] bg-white/[0.02] flex justify-between items-center">
          <h3 className="font-extrabold text-[var(--text-primary)] text-base">Semua Work Order</h3>
          <span className="text-xs font-bold bg-white/[0.06] px-3 py-1 rounded-full text-[var(--text-secondary)]">Total: {workOrders.length}</span>
        </div>

        {/* Mobile Card Layout (visible on < md screens) */}
        <div className="md:hidden divide-y divide-[var(--glass-border)]">
          {workOrders.map((wo) => (
            <Link
              key={wo.id}
              href={`/supervisor/workorders/${wo.id}`}
              className="block p-4 hover:bg-white/[0.04] transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-[var(--accent-primary)] text-sm">{wo.woNumber}</span>
                <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                  wo.status === "ACTIVE"
                    ? "bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20 text-[var(--accent-primary)]"
                    : wo.status === "COMPLETED"
                    ? "glass-badge glass-badge-success"
                    : "bg-white/[0.04] border-[var(--glass-border)] text-[var(--text-muted)]"
                }`}>
                  {wo.status}
                </span>
              </div>
              <p className="font-bold text-[var(--text-primary)] text-sm mb-1">{wo.taskName}</p>
              <div className="flex items-center gap-1 text-xs text-[var(--text-muted)] mb-2">
                <MapPin className="h-3 w-3 text-[var(--text-muted)] shrink-0" />
                <span className="truncate">{wo.assetLocation}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`inline-flex rounded-full border px-2 py-0.5 font-bold ${
                  wo.riskLevel === "HIGH" || wo.riskLevel === "CRITICAL"
                    ? "bg-[var(--accent-danger)]/10 border-[var(--accent-danger)]/20 text-[var(--accent-danger)]"
                    : wo.riskLevel === "MEDIUM"
                    ? "bg-[var(--accent-warning)]/10 border-[var(--accent-warning)]/20 text-[var(--accent-warning)]"
                    : "bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20 text-[var(--accent-primary)]"
                }`}>
                  {wo.riskLevel}
                </span>
                <span className="text-[var(--text-muted)]">
                  {new Date(wo.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                </span>
                {wo.project?.name && (
                  <span className="text-[var(--text-muted)]">· {wo.project.name}</span>
                )}
                <span className="text-[var(--text-muted)]">· {wo.allocations.length} kru</span>
              </div>
              <ApprovalMiniBadge approvals={wo.approvals} />
            </Link>
          ))}
        </div>

        {/* Desktop Table (hidden on < md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm text-[var(--text-muted)]">
            <thead className="border-b border-[var(--glass-border)] bg-white/[0.02]">
              <tr>
                <th className="px-6 py-3.5 font-bold text-[var(--text-secondary)]">No. WO & Tanggal</th>
                <th className="px-6 py-3.5 font-bold text-[var(--text-secondary)]">Nama Pekerjaan & Lokasi</th>
                <th className="px-6 py-3.5 font-bold text-[var(--text-secondary)]">Proyek</th>
                <th className="px-6 py-3.5 font-bold text-[var(--text-secondary)]">Risiko</th>
                <th className="px-6 py-3.5 font-bold text-[var(--text-secondary)]">Kru Terlibat</th>
                <th className="px-6 py-3.5 font-bold text-[var(--text-secondary)]">Dokumen K3</th>
                <th className="px-6 py-3.5 font-bold text-[var(--text-secondary)] text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--glass-border)]">
              {workOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <ClipboardList className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-3" />
                    <p className="text-[var(--text-muted)] font-semibold">Belum ada Work Order</p>
                    <p className="text-sm text-[var(--text-muted)] mt-1">Buat Work Order baru dari Dashboard untuk memulai penugasan.</p>
                  </td>
                </tr>
              ) : (
                workOrders.map((wo) => (
                <tr key={wo.id} className="hover:bg-white/[0.04] transition-colors">
                  <td className="px-6 py-4">
                    <Link href={`/supervisor/workorders/${wo.id}`} className="font-bold text-[var(--accent-primary)] hover:underline block">
                      {wo.woNumber}
                    </Link>
                    <span className="text-xs text-[var(--text-muted)] font-medium block mt-1">
                      {new Date(wo.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                    <ApprovalMiniBadge approvals={wo.approvals} />
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-[var(--text-primary)] text-sm block">{wo.taskName}</span>
                    <span className="text-xs text-[var(--text-muted)] font-medium flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3 text-[var(--text-muted)] shrink-0" />
                      {wo.assetLocation}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-semibold text-[var(--text-muted)]">
                      {wo.project?.name || "—"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                      wo.riskLevel === "HIGH" || wo.riskLevel === "CRITICAL"
                        ? "bg-[var(--accent-danger)]/10 border-[var(--accent-danger)]/20 text-[var(--accent-danger)]"
                        : wo.riskLevel === "MEDIUM"
                        ? "bg-[var(--accent-warning)]/10 border-[var(--accent-warning)]/20 text-[var(--accent-warning)]"
                        : "bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20 text-[var(--accent-primary)]"
                    }`}>
                      {wo.riskLevel}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 flex-wrap max-w-xs">
                      {wo.allocations.map((alloc) => (
                        <div
                          key={alloc.id}
                          className="flex items-center gap-1.5 bg-white/[0.02] border border-[var(--glass-border)] rounded-lg px-2 py-1"
                          title={`${alloc.worker.fullName} (${alloc.teamRole})`}
                        >
                          <div className={`h-5 w-5 rounded-full border flex items-center justify-center text-[9px] font-bold ${getAvatarBgClass(alloc.worker.status)}`}>
                            {getInitials(alloc.worker.fullName)}
                          </div>
                          <span className="text-[11px] font-bold text-[var(--text-secondary)] truncate max-w-[80px]">
                            {alloc.worker.fullName.split(" ")[0]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      {wo.documents.map((doc) => (
                        <span key={doc.id} className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                          <FileText className="h-3 w-3 text-[var(--text-muted)]" />
                          <span className="truncate max-w-[150px]" title={doc.document.title}>{doc.document.title}</span>
                        </span>
                      ))}
                      {wo.documents.length === 0 && (
                        <span className="text-xs text-[var(--text-muted)] italic">Tidak ada dokumen</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${
                      wo.status === "ACTIVE"
                        ? "bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20 text-[var(--accent-primary)]"
                        : wo.status === "COMPLETED"
                        ? "glass-badge glass-badge-success"
                        : "bg-white/[0.04] border-[var(--glass-border)] text-[var(--text-muted)]"
                    }`}>
                      {wo.status}
                    </span>
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Document Upload Section */}
      <WorkOrderDocumentSection
        workOrders={workOrders.map(wo => ({ id: wo.id, woNumber: wo.woNumber, taskName: wo.taskName }))}
      />
    </div>
  );
}
