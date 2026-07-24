import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  AlertTriangle,
  Users,
  Shield,
  ClipboardCheck,
  Plus,
  ChevronRight,
  Wrench,
} from "lucide-react";
import {
  PageShell,
  MetricCard,
  Panel,
  RiskBadge,
  StatusBadge,
  CompetencyGauge,
  StatusDot,
  WorkerStatusTag,
  Button,
  EmptyState,
} from "@/components/ui/industrial";

export const dynamic = "force-dynamic";

function daysBetween(a: Date, b: Date): number {
  return Math.ceil((a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24));
}

// ─── page ───────────────────────────────────────────────────────────────────

export default async function SupervisorDashboard() {
  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const ninetyDaysFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

  const [
    totalWorkers,
    certifiedWorkerIds,
    expiringCertsCount,
    activeTasks,
    expiringCerts,
    recentOrders,
    workers,
  ] = await Promise.all([
    prisma.worker.count(),
    prisma.workerCertification.findMany({
      where: { status: "ACTIVE" },
      select: { workerId: true },
      distinct: ["workerId"],
    }),
    prisma.workerCertification.count({
      where: { status: "ACTIVE", expiresAt: { lt: thirtyDaysFromNow } },
    }),
    prisma.workOrder.count({
      where: { status: { notIn: ["DONE", "CANCELLED"] } },
    }),
    prisma.workerCertification.findMany({
      where: { status: "ACTIVE", expiresAt: { gte: now, lt: ninetyDaysFromNow } },
      include: {
        worker: { select: { fullName: true } },
        competency: { select: { name: true, code: true } },
      },
      orderBy: { expiresAt: "asc" },
    }),
    prisma.workOrder.findMany({
      include: { requiredCompetencies: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.worker.findMany({
      orderBy: { competencyScore: "desc" },
      take: 5,
    }),
  ]);

  const certifiedWorkers = certifiedWorkerIds.length;

  return (
    <PageShell
      title="Control Room"
      subtitle={`${totalWorkers} workers · ${activeTasks} active tasks · ${expiringCertsCount} certs expiring`}
      breadcrumb={[{ label: "DASHBOARD" }]}
      actions={
        <Link href="/supervisor/workorders/create">
          <Button variant="primary" icon={<Plus className="w-3.5 h-3.5" />}>
            New WO
          </Button>
        </Link>
      }
    >
      {/* ── Critical Alerts Row ─────────────────────────────────────────── */}
      {expiringCertsCount > 0 && (
        <div className="mb-6 flex items-center gap-3 px-4 py-3 border border-ktrl-red/30 bg-ktrl-red/5">
          <div className="flex items-center gap-2">
            <StatusDot status="red" size="md" />
            <span className="font-mono text-[0.625rem] font-bold tracking-[0.1em] text-ktrl-red uppercase">
              Alert
            </span>
          </div>
          <span className="font-mono text-[0.6875rem] text-ktrl-text">
            {expiringCertsCount} sertifikasi akan kadaluarsa dalam 30 hari.
          </span>
          <ChevronRight className="w-3 h-3 text-ktrl-red ml-auto" />
        </div>
      )}

      {/* ── Metric Cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        <MetricCard
          label="Total Workers"
          value={totalWorkers}
          status="green"
          icon={<Users className="w-5 h-5" />}
        />
        <MetricCard
          label="Certified"
          value={certifiedWorkers}
          sub={
            totalWorkers > 0
              ? `${Math.round((certifiedWorkers / totalWorkers) * 100)}% Coverage`
              : undefined
          }
          status={certifiedWorkers === totalWorkers ? "green" : "amber"}
          icon={<Shield className="w-5 h-5" />}
        />
        <MetricCard
          label="Expiring &lt;30d"
          value={expiringCertsCount}
          status={expiringCertsCount > 0 ? "red" : "green"}
          icon={<AlertTriangle className="w-5 h-5" />}
        />
        <MetricCard
          label="Active Tasks"
          value={activeTasks}
          status="green"
          icon={<ClipboardCheck className="w-5 h-5" />}
        />
      </div>

      {/* ── Main Grid: Expiring Certs + Recent WO ───────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* ── Expiring Certifications ─────────────────────────────────── */}
        <div className="xl:col-span-2">
          <Panel title="Expiring Certifications" icon={<AlertTriangle className="w-3.5 h-3.5 text-ktrl-amber" />}>
            {expiringCerts.length === 0 ? (
              <EmptyState
                icon={<Shield className="w-6 h-6" />}
                title="All certifications valid"
                description="No expiring certifications in the next 90 days."
              />
            ) : (
              <div className="overflow-x-auto -mx-4">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Worker</th>
                      <th>Competency</th>
                      <th>Cert #</th>
                      <th>Issuer</th>
                      <th className="text-right">Expiry</th>
                      <th className="text-right">Days</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expiringCerts.map((cert) => {
                      const daysLeft = daysBetween(cert.expiresAt, now);
                      const severity =
                        daysLeft <= 30 ? "red" : daysLeft <= 60 ? "amber" : "green";
                      return (
                        <tr key={cert.id}>
                          <td>{cert.worker.fullName}</td>
                          <td>
                            <div>{cert.competency.name}</div>
                            <span className="mono text-ktrl-text-muted">
                              {cert.competency.code}
                            </span>
                          </td>
                          <td className="mono">{cert.certNumber ?? "—"}</td>
                          <td>{cert.issuedBy ?? "—"}</td>
                          <td className="mono text-right">
                            {cert.expiresAt.toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </td>
                          <td className="text-right">
                            <span className="inline-flex items-center gap-1.5">
                              <StatusDot status={severity} />
                              <span className="mono font-bold text-[0.6875rem]">
                                {daysLeft}
                              </span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>

        {/* ── Worker Competency Panel ──────────────────────────────────── */}
        <div>
          <Panel title="Top Workers" icon={<Users className="w-3.5 h-3.5 text-ktrl-amber" />}>
            {workers.length === 0 ? (
              <EmptyState icon={<Users className="w-6 h-6" />} title="No workers" description="Add workers to see competency scores." />
            ) : (
              <div className="space-y-3">
                {workers.map((w) => (
                  <Link
                    key={w.id}
                    href={`/supervisor/pekerja/${w.id}`}
                    className="flex items-center gap-3 p-2 -mx-2 hover:bg-ktrl-amber/5 transition-colors group"
                  >
                    <CompetencyGauge score={w.competencyScore} size={36} />
                    <div className="flex-1 min-w-0">
                      <div className="font-mono text-[0.75rem] font-semibold text-ktrl-text truncate">
                        {w.fullName}
                      </div>
                      <div className="text-[0.625rem] text-ktrl-text-muted font-mono truncate">
                        {w.position}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-0.5">
                      <WorkerStatusTag status={w.status} />
                      <ChevronRight className="w-3 h-3 text-ktrl-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>

      {/* ── Recent Work Orders ──────────────────────────────────────────── */}
      <div className="mt-5">
        <Panel title="Recent Work Orders" icon={<ClipboardCheck className="w-3.5 h-3.5 text-ktrl-amber" />}>
          {recentOrders.length === 0 ? (
            <EmptyState
              icon={<Wrench className="w-6 h-6" />}
              title="No work orders"
              description="Create your first work order to get started."
            />
          ) : (
            <div className="overflow-x-auto -mx-4">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>WO Number</th>
                    <th>Task</th>
                    <th>Location</th>
                    <th>Risk</th>
                    <th>Certs</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((wo) => (
                    <tr key={wo.id}>
                      <td className="mono font-semibold">{wo.woNumber}</td>
                      <td>{wo.taskName}</td>
                      <td className="text-ktrl-text-dim text-[0.75rem]">
                        {wo.assetLocation || "—"}
                      </td>
                      <td>
                        <RiskBadge level={wo.riskLevel} />
                      </td>
                      <td className="mono">
                        {wo.requiredCompetencies.length}
                      </td>
                      <td>
                        <StatusBadge status={wo.status} />
                      </td>
                      <td className="text-right">
                        <Link
                          href={`/supervisor/workorders/${wo.id}`}
                          className="inline-flex items-center gap-1 font-mono text-[0.625rem] text-ktrl-amber hover:text-ktrl-amber-glow transition-colors"
                        >
                          VIEW
                          <ChevronRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </PageShell>
  );
}