import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Shield, Clock, User, Award, ChevronRight, Wrench } from "lucide-react";
import { PageShell, Panel, StatusDot, WorkerStatusTag, CompetencyGauge, Tag, EmptyState } from "@/components/ui/industrial";

export const dynamic = "force-dynamic";

export default async function WorkerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const worker = await prisma.worker.findUnique({
    where: { id: parseInt(id) },
    include: {
      certifications: { include: { competency: true }, orderBy: { expiresAt: "asc" } },
      allocations: { include: { workOrder: true }, orderBy: { createdAt: "desc" }, take: 5 },
    },
  });
  if (!worker) notFound();

  const now = new Date();
  const activeCerts = worker.certifications.filter((c) => c.expiresAt >= now && c.status === "ACTIVE");
  const expiredCerts = worker.certifications.filter((c) => c.expiresAt < now || c.status !== "ACTIVE");
  const daysBetween = (a: Date, b: Date) => Math.ceil((a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <PageShell title={worker.fullName} subtitle={`${worker.position} · NIK: ${worker.nik}`}
      breadcrumb={[{ label: "DASHBOARD", href: "/supervisor" }, { label: worker.fullName }]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <Panel title="Active Certifications" icon={<Shield className="w-4 h-4 text-[var(--accent-success)]" />}>
            {activeCerts.length === 0 ? (
              <EmptyState icon={<Shield className="w-6 h-6" />} title="No certifications" description="Worker has no active certifications." />
            ) : (
              <div className="space-y-2">
                {activeCerts.map((cert) => {
                  const daysLeft = daysBetween(cert.expiresAt, now);
                  const severity = daysLeft <= 30 ? "red" : daysLeft <= 90 ? "amber" : "green";
                  return (
                    <div key={cert.id} className="flex items-center gap-3 p-3 bg-[var(--glass-bg-surface)] rounded-xl border border-[var(--glass-border)] card-premium">
                      <div className="w-9 h-9 rounded-xl bg-[var(--glass-bg-elevated)] border border-[var(--glass-border)] flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4 text-[var(--accent-primary)]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-[var(--text-primary)]">{cert.competency.name}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[0.625rem] text-[var(--accent-safety)] font-semibold">{cert.competency.code}</span>
                          <span className="text-[0.625rem] text-[var(--text-muted)]">#{cert.certNumber}</span>
                          <span className="text-[0.625rem] text-[var(--text-muted)]">{cert.issuedBy}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <StatusDot status={severity} />
                        <span className="text-sm font-bold">{daysLeft}d</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>

          {expiredCerts.length > 0 && (
            <Panel title="Expired / Inactive" icon={<Clock className="w-4 h-4 text-[var(--text-muted)]" />}>
              <div className="space-y-1.5 opacity-50">
                {expiredCerts.map((cert) => (
                  <div key={cert.id} className="flex items-center gap-3 p-2 bg-[var(--glass-bg-surface)] rounded-xl">
                    <StatusDot status="red" />
                    <span className="text-xs text-[var(--text-secondary)]">{cert.competency.name}</span>
                    <span className="text-[0.625rem] text-[var(--text-muted)]">{cert.competency.code}</span>
                    <span className="ml-auto text-[0.625rem] text-[var(--accent-danger)]">{cert.expiresAt.toLocaleDateString("id-ID")}</span>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>

        <div className="space-y-5">
          <Panel title="Worker Profile" icon={<User className="w-4 h-4 text-[var(--accent-primary)]" />}>
            <div className="flex flex-col items-center text-center mb-4">
              <div className="w-16 h-16 rounded-2xl bg-[var(--glass-bg-elevated)] border border-[var(--glass-border)] flex items-center justify-center mb-3">
                <User className="w-8 h-8 text-[var(--text-muted)]" />
              </div>
              <div className="flex items-center gap-2">
                <CompetencyGauge score={worker.competencyScore} size={56} />
                <div className="text-left">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">Competency</div>
                  <div className="text-xl font-extrabold text-[var(--accent-primary)]">{worker.competencyScore}</div>
                </div>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-1.5 border-b border-[var(--glass-border)]">
                <span className="text-[var(--text-muted)]">Status</span>
                <WorkerStatusTag status={worker.status} />
              </div>
              <div className="flex justify-between py-1.5 border-b border-[var(--glass-border)]">
                <span className="text-[var(--text-muted)]">NIK</span>
                <span className="font-semibold text-[var(--text-primary)]">{worker.nik}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[var(--glass-border)]">
                <span className="text-[var(--text-muted)]">Position</span>
                <span className="font-semibold text-[var(--text-primary)]">{worker.position}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[var(--glass-border)]">
                <span className="text-[var(--text-muted)]">Site</span>
                <span className="text-[var(--text-primary)]">{worker.site || "—"}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-[var(--text-muted)]">Active Certs</span>
                <span className="font-bold text-[var(--accent-success)]">{activeCerts.length}</span>
              </div>
            </div>
          </Panel>

          {worker.allocations.length > 0 && (
            <Panel title="Recent Tasks" icon={<Wrench className="w-4 h-4 text-[var(--text-muted)]" />}>
              <div className="space-y-2">
                {worker.allocations.map((a) => (
                  <Link key={a.id} href={`/supervisor/workorders/${a.workOrder.id}`}
                    className="flex items-center justify-between p-2.5 bg-[var(--glass-bg-surface)] rounded-xl border border-[var(--glass-border)] hover:border-[var(--accent-primary)]/30 transition-all">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--accent-primary)] truncate">{a.workOrder.woNumber}</div>
                      <div className="text-[0.625rem] text-[var(--text-muted)] truncate">{a.workOrder.taskName}</div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  </Link>
                ))}
              </div>
            </Panel>
          )}
        </div>
      </div>
    </PageShell>
  );
}
