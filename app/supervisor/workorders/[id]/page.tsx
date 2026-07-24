import { prisma } from "@/lib/prisma";
import { getQualifiedWorkers } from "@/lib/services/competency";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Shield, User, AlertTriangle, CheckCircle2, XCircle, Clock, ChevronRight, Wrench, Lock, ClipboardList, FileCheck } from "lucide-react";
import { PageShell, Panel, RiskBadge, StatusBadge, StatusDot, WorkerStatusTag, CompetencyGauge, Tag, Button, EmptyState } from "@/components/ui/industrial";
import { AssignWorkerButton } from "./AssignWorkerButton";
import { SignoffSection } from "./SignoffSection";

export const dynamic = "force-dynamic";

export default async function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const workOrder = await prisma.workOrder.findUnique({
    where: { id: parseInt(id) },
    include: {
      requiredCompetencies: { include: { competency: true } },
      allocations: { include: { worker: true } },
      assignmentSnapshots: { orderBy: { capturedAt: "desc" }, take: 10 },
    },
  });
  if (!workOrder) notFound();

  const workers = await getQualifiedWorkers(workOrder.id);
  const qualifiedWorkers = workers.filter((w) => w.qualified);
  const blockedWorkers = workers.filter((w) => !w.qualified);

  return (
    <PageShell title={`WO: ${workOrder.woNumber}`} subtitle={workOrder.taskName}
      breadcrumb={[{ label: "DASHBOARD", href: "/supervisor" }, { label: workOrder.woNumber }]}
    >
      {/* Task Header */}
      <div className="glass-lg p-5 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">{workOrder.taskName}</h2>
              <RiskBadge level={workOrder.riskLevel} />
              <StatusBadge status={workOrder.status} />
            </div>
            <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
              <span className="flex items-center gap-1"><Wrench className="w-3.5 h-3.5" /> {workOrder.assetLocation || "—"}</span>
              <span className="opacity-30">|</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {workOrder.createdAt.toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
              <span className="opacity-30">|</span>
              <span className="flex items-center gap-1"><ClipboardList className="w-3.5 h-3.5" /> {workOrder.requiredCompetencies.length} certs</span>
              {workOrder.allocations.length > 0 && (<><span className="opacity-30">|</span>
                <span className="flex items-center gap-1 text-[var(--accent-success)] font-semibold"><User className="w-3.5 h-3.5" /> {workOrder.allocations.length} assigned</span></>)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Competencies + Assigned + Audit */}
        <div className="lg:col-span-2 space-y-5">
          <Panel title="Required Competencies" icon={<Shield className="w-4 h-4 text-[var(--accent-danger)]" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {workOrder.requiredCompetencies.map((rc) => (
                <div key={rc.id} className="flex items-start gap-2.5 p-2.5 bg-[var(--glass-bg-surface)] rounded-xl border border-[var(--glass-border)]">
                  <StatusDot status="red" />
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-primary)]">{rc.competency.name}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[0.625rem] text-[var(--accent-safety)] font-semibold">{rc.competency.code}</span>
                      <span className="text-[0.625rem] text-[var(--text-muted)]">{rc.competency.category}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          {workOrder.allocations.length > 0 && (
            <Panel title="Assigned Workers" icon={<User className="w-4 h-4 text-[var(--accent-primary)]" />}>
              <div className="space-y-2">
                {workOrder.allocations.map((a) => (
                  <Link key={a.id} href={`/supervisor/pekerja/${a.worker.id}`}
                    className="flex items-center justify-between p-3 bg-[var(--glass-bg-surface)] rounded-xl border border-[var(--glass-border)] hover:border-[var(--accent-primary)]/30 transition-all card-premium">
                    <div className="flex items-center gap-3">
                      <CompetencyGauge score={a.worker.competencyScore} size={32} />
                      <div>
                        <div className="text-sm font-semibold text-[var(--text-primary)]">{a.worker.fullName}</div>
                        <div className="text-xs text-[var(--text-muted)]">{a.worker.position} · {a.teamRole}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <WorkerStatusTag status={a.worker.status} />
                      <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    </div>
                  </Link>
                ))}
              </div>
            </Panel>
          )}

          {workOrder.allocations.length > 0 && (
            <Panel title="Worker Briefing Status" icon={<FileCheck className="w-4 h-4 text-[var(--accent-primary)]" />}>
              <SignoffSection workOrderId={workOrder.id} />
            </Panel>
          )}

          {workOrder.assignmentSnapshots.length > 0 && (
            <Panel title="Audit Trail" icon={<Lock className="w-4 h-4 text-[var(--text-muted)]" />}>
              <div className="space-y-2">
                {workOrder.assignmentSnapshots.map((snap) => (
                  <div key={snap.id} className="p-3 bg-[var(--glass-bg-surface)] rounded-xl border border-[var(--glass-border)]">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-[var(--text-muted)]">{snap.capturedAt.toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                      <span className={`inline-flex items-center gap-1.5 text-[0.625rem] font-bold ${snap.allValid ? "text-[var(--accent-success)]" : "text-[var(--accent-danger)]"}`}>
                        <StatusDot status={snap.allValid ? "green" : "red"} /> {snap.pairingResult}
                      </span>
                    </div>
                    {snap.competenciesMatched && (
                      <details>
                        <summary className="text-xs text-[var(--text-muted)] cursor-pointer hover:text-[var(--accent-primary)]">View snapshot ▸</summary>
                        <pre className="mt-2 p-2 rounded-lg bg-[var(--glass-bg-base)] text-[0.625rem] text-[var(--text-muted)] overflow-x-auto max-h-32 overflow-y-auto">{JSON.stringify(JSON.parse(snap.competenciesMatched), null, 2)}</pre>
                      </details>
                    )}
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>

        {/* Right: Workers */}
        <div className="space-y-5">
          <Panel title="Qualified" icon={<CheckCircle2 className="w-4 h-4 text-[var(--accent-success)]" />}>
            {qualifiedWorkers.length === 0 ? (
              <div className="flex flex-col items-center py-8 gap-2">
                <XCircle className="w-8 h-8 text-[var(--text-muted)]" />
                <p className="text-xs text-[var(--text-muted)] text-center font-medium">No qualified workers</p>
              </div>
            ) : (
              <div className="space-y-2">
                {qualifiedWorkers.map(({ worker, matchCount, totalRequired }) => (
                  <div key={worker.id} className="flex items-center justify-between p-2.5 bg-[var(--glass-bg-surface)] rounded-xl border border-[var(--accent-success)]/20 card-premium">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CompetencyGauge score={worker.competencyScore} size={32} />
                      <div className="min-w-0">
                        <Link href={`/supervisor/pekerja/${worker.id}`} className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors block truncate">{worker.fullName}</Link>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-[var(--text-muted)]">{worker.position}</span>
                          <span className="text-xs text-[var(--accent-success)] font-bold">{matchCount}/{totalRequired}</span>
                        </div>
                      </div>
                    </div>
                    <AssignWorkerButton workOrderId={workOrder.id} workerId={worker.id} />
                  </div>
                ))}
              </div>
            )}
          </Panel>

          {blockedWorkers.length > 0 && (
            <Panel title="Not Qualified" icon={<AlertTriangle className="w-4 h-4 text-[var(--accent-warning)]" />}>
              <div className="space-y-2 opacity-60">
                {blockedWorkers.map(({ worker, matchCount, totalRequired, missing }) => (
                  <div key={worker.id} className="p-2.5 bg-[var(--glass-bg-surface)] rounded-xl border border-[var(--glass-border)]">
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <CompetencyGauge score={worker.competencyScore} size={28} />
                      <div>
                        <div className="text-xs font-semibold text-[var(--text-secondary)]">{worker.fullName}</div>
                        <div className="text-[0.625rem] text-[var(--text-muted)]">{worker.position} · {matchCount}/{totalRequired}</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 pl-9">
                      {missing.map((m) => <Tag key={m.code} variant="mandatory">{m.code}</Tag>)}
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>
      </div>
    </PageShell>
  );
}
