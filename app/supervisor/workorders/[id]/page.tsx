import prisma from "@/lib/prisma";
import Link from "next/link";
import {
  ClipboardList,
  ArrowLeft,
  MapPin,
  Users,
  FileText,
  AlertTriangle,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Circle,
  Send,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import ApprovalStepper from "./ApprovalStepper";

export const dynamic = "force-dynamic";

interface WODetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function WODetailPage({ params }: WODetailPageProps) {
  const { id } = await params;
  const woId = parseInt(id);
  const session = await getSession();
  const userRole = session?.role || "SUPERVISOR";

  const wo = await prisma.workOrder.findUnique({
    where: { id: woId },
    include: {
      allocations: {
        include: { worker: true }
      },
      documents: {
        include: { document: true }
      },
      project: true,
      approvals: {
        orderBy: { createdAt: "asc" }
      },
      assignmentSnapshots: {
        orderBy: { capturedAt: "desc" },
        take: 1
      },
      incidentCases: true
    }
  });

  if (!wo) {
    return (
      <div className="space-y-6">
        <Link href="/supervisor/workorders" className="text-[var(--accent-primary)] hover:text-[var(--accent-primary)] font-semibold flex items-center gap-1 text-sm">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Work Orders
        </Link>
        <div className="glass-sm rounded-2xl p-12 text-center">
          <ClipboardList className="h-12 w-12 mx-auto text-[var(--text-muted)] mb-4" />
          <h2 className="text-xl font-bold text-[var(--text-secondary)]">Work Order tidak ditemukan</h2>
          <p className="text-[var(--text-muted)] mt-2">WO dengan ID #{woId} tidak tersedia dalam sistem.</p>
        </div>
      </div>
    );
  }

  const latestSnapshot = wo.assignmentSnapshots[0];

  const getInitials = (name: string) =>
    name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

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
          <Link
            href="/supervisor/workorders"
            className="text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors flex items-center gap-1 text-sm font-semibold mb-1"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Registri WO
          </Link>
          <h1 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight flex items-center gap-3">
            <ClipboardList className="h-8 w-8 text-[var(--accent-primary)]" />
            {wo.woNumber}
          </h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">{wo.taskName}</p>
        </div>
        <span
          className={`inline-flex rounded-full border px-3 py-1.5 text-sm font-bold ${
            wo.status === "ACTIVE"
              ? "bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20 text-[var(--accent-primary)]"
              : wo.status === "COMPLETED"
              ? "glass-badge glass-badge-success"
              : wo.status === "DRAFT"
              ? "bg-white/[0.04] border-[var(--glass-border)] text-[var(--text-muted)]"
              : "glass-badge glass-badge-danger"
          }`}
        >
          {wo.status}
        </span>
      </div>

      {/* Approval Stepper */}
      <ApprovalStepper
        approvals={wo.approvals.map((a) => ({
          id: a.id,
          stage: a.stage,
          status: a.status,
          approvedBy: a.approvedBy,
          rejectedBy: a.rejectedBy,
          reason: a.reason,
          createdAt: a.createdAt.toISOString(),
          respondedAt: a.respondedAt?.toISOString() || null
        }))}
        woStatus={wo.status}
        woId={wo.id}
        userRole={userRole}
      />

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: WO Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-sm rounded-2xl p-6">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)] mb-4">Detail Work Order</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wide">Nomor WO</p>
                <p className="text-sm font-bold text-[var(--text-primary)]">{wo.woNumber}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wide">Status</p>
                <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-bold ${
                  wo.status === "ACTIVE" ? "bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20 text-[var(--accent-primary)]" :
                  wo.status === "DRAFT" ? "bg-white/[0.04] border-[var(--glass-border)] text-[var(--text-muted)]" :
                  "glass-badge glass-badge-success"
                }`}>{wo.status}</span>
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wide">Tingkat Risiko</p>
                <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                  wo.riskLevel === "HIGH" || wo.riskLevel === "CRITICAL"
                    ? "bg-[var(--accent-danger)]/10 border-[var(--accent-danger)]/20 text-[var(--accent-danger)]"
                    : wo.riskLevel === "MEDIUM"
                    ? "bg-[var(--accent-warning)]/10 border-[var(--accent-warning)]/20 text-[var(--accent-warning)]"
                    : "bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20 text-[var(--accent-primary)]"
                }`}>{wo.riskLevel}</span>
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wide">Proyek</p>
                <p className="text-sm font-bold text-[var(--text-primary)]">{wo.project?.name || "—"}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wide">Lokasi Aset</p>
                <p className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  {wo.assetLocation}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wide">Dibuat Oleh</p>
                <p className="text-sm font-bold text-[var(--text-primary)]">{wo.createdBy || "System"}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wide">Tanggal Dibuat</p>
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {new Date(wo.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
                  })}
                </p>
              </div>
              {wo.sentAt && (
                <div>
                  <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wide">Dikirim</p>
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    {new Date(wo.sentAt).toLocaleDateString("id-ID", {
                      day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
                    })}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Crew List */}
          <div className="glass-sm rounded-2xl p-6">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)] mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-[var(--accent-primary)]" />
              Kru Terlibat ({wo.allocations.length})
            </h2>
            {wo.allocations.length > 0 ? (
              <div className="space-y-3">
                {wo.allocations.map((alloc) => (
                  <div
                    key={alloc.id}
                    className="flex items-center justify-between bg-white/[0.02] rounded-xl p-3 border border-[var(--glass-border)]"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-9 w-9 rounded-full border flex items-center justify-center text-xs font-bold ${getAvatarBgClass(alloc.worker.status)}`}>
                        {getInitials(alloc.worker.fullName)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[var(--text-primary)]">{alloc.worker.fullName}</p>
                        <p className="text-xs text-[var(--text-muted)]">{alloc.worker.position}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-[var(--text-muted)]">Skor: {alloc.worker.competencyScore}%</span>
                      <span className={`text-xs font-bold border px-2 py-0.5 rounded-full ${
                        alloc.worker.status === "HIJAU" ? "bg-[var(--accent-success)]/10 border-[var(--accent-success)]/20 text-[var(--accent-success)]" :
                        alloc.worker.status === "KUNING" ? "bg-[var(--accent-warning)]/10 border-[var(--accent-warning)]/20 text-[var(--accent-warning)]" :
                        "bg-[var(--accent-danger)]/10 border-[var(--accent-danger)]/20 text-[var(--accent-danger)]"
                      }`}>{alloc.worker.status}</span>
                      <span className="text-[10px] font-bold bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] px-2 py-0.5 rounded-full">
                        {alloc.teamRole}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)] italic">Belum ada kru ditugaskan.</p>
            )}
          </div>

          {/* Documents */}
          <div className="glass-sm rounded-2xl p-6">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)] mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-[var(--accent-primary)]" />
              Dokumen K3 ({wo.documents.length})
            </h2>
            {wo.documents.length > 0 ? (
              <div className="space-y-3">
                {wo.documents.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between bg-white/[0.02] rounded-xl p-3 border border-[var(--glass-border)]">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-[var(--accent-primary)]/60" />
                      <div>
                        <p className="text-sm font-bold text-[var(--text-primary)]">{doc.document.title}</p>
                        <p className="text-xs text-[var(--text-muted)]">Revisi: {doc.document.revisionNo || "N/A"}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-bold border px-2 py-0.5 rounded-full ${
                      doc.document.docType === "SOP" ? "bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20 text-[var(--accent-primary)]" :
                      "bg-purple-500/10 border-purple-500/20 text-purple-400"
                    }`}>{doc.document.docType}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)] italic">Belum ada dokumen dilampirkan.</p>
            )}
          </div>
        </div>

        {/* Right Sidebar: Snapshot & Incidents */}
        <div className="space-y-6">
          {latestSnapshot && (
            <div className="glass-sm rounded-2xl p-6">
              <h2 className="text-lg font-extrabold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[var(--accent-success)]" />
                Smart Pairing Result
              </h2>
              <div className={`p-4 rounded-xl border ${
                latestSnapshot.pairingResult === "PASS"
                  ? "bg-[var(--accent-success)]/10 border-[var(--accent-success)]/20"
                  : latestSnapshot.pairingResult === "OVERRIDE"
                  ? "bg-[var(--accent-warning)]/10 border-[var(--accent-warning)]/20"
                  : "bg-[var(--accent-danger)]/10 border-[var(--accent-danger)]/20"
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  {latestSnapshot.pairingResult === "PASS" ? (
                    <CheckCircle2 className="h-5 w-5 text-[var(--accent-success)]" />
                  ) : latestSnapshot.pairingResult === "OVERRIDE" ? (
                    <AlertTriangle className="h-5 w-5 text-[var(--accent-warning)]" />
                  ) : (
                    <XCircle className="h-5 w-5 text-[var(--accent-danger)]" />
                  )}
                  <span className={`font-extrabold text-sm ${
                    latestSnapshot.pairingResult === "PASS" ? "text-[var(--accent-success)]" :
                    latestSnapshot.pairingResult === "OVERRIDE" ? "text-[var(--accent-warning)]" :
                    "text-[var(--accent-danger)]"
                  }`}>
                    {latestSnapshot.pairingResult === "PASS" ? "PASS - Tim Valid" :
                     latestSnapshot.pairingResult === "OVERRIDE" ? "OVERRIDE - Dengan Catatan" :
                     "BLOCKED"}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  Captured: {new Date(latestSnapshot.capturedAt).toLocaleString("id-ID")}
                </p>
              </div>
            </div>
          )}

          {/* Incidents */}
          {wo.incidentCases.length > 0 && (
            <div className="glass-sm rounded-2xl p-6">
              <h2 className="text-lg font-extrabold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-[var(--accent-danger)]" />
                Insiden Terkait ({wo.incidentCases.length})
              </h2>
              <div className="space-y-3">
                {wo.incidentCases.map((inc) => (
                  <Link
                    key={inc.id}
                    href={`/supervisor/incidents`}
                    className="block bg-[var(--accent-danger)]/10 border border-[var(--accent-danger)]/20 rounded-xl p-3 hover:bg-[var(--accent-danger)]/20 transition-colors"
                  >
                    <p className="text-sm font-bold text-[var(--accent-danger)]">{inc.caseNumber}</p>
                    <p className="text-xs text-[var(--accent-danger)] mt-1">{inc.incidentType} - {inc.severity}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="glass-sm rounded-2xl p-6">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)] mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-[var(--text-muted)]" />
              Timeline
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-[var(--text-muted)]">
                <div className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
                <span>Dibuat: {new Date(wo.createdAt).toLocaleDateString("id-ID")}</span>
              </div>
              {wo.sentAt && (
                <div className="flex items-center gap-2 text-[var(--text-muted)]">
                  <div className="h-2 w-2 rounded-full bg-[var(--accent-success)]" />
                  <span>Dikirim: {new Date(wo.sentAt).toLocaleDateString("id-ID")}</span>
                </div>
              )}
              {wo.approvals.filter(a => a.status === "APPROVED").length > 0 && (
                <div className="flex items-center gap-2 text-[var(--text-muted)]">
                  <div className="h-2 w-2 rounded-full bg-[var(--accent-success)]" />
                  <span>
                    {wo.approvals.filter(a => a.status === "APPROVED").length} stage(s) approved
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
