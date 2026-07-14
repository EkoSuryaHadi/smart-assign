import prisma from "@/lib/prisma";
import Link from "next/link";
import { FileBarChart, ArrowLeft, Clock, ShieldAlert, ShieldCheck, UserCheck, PlusCircle, CheckCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SupervisorAuditPage() {
  const auditLogs = await prisma.auditLog.findMany({
    include: {
      workOrder: true
    },
    orderBy: { createdAt: "desc" },
    take: 50
  });

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case "WO_CREATED":
        return <PlusCircle className="h-5 w-5 text-[var(--accent-primary)]" />;
      case "WO_SENT":
        return <ShieldCheck className="h-5 w-5 text-[var(--accent-success)]" />;
      case "SIGN_OFF":
      case "SIGNOFF":
        return <UserCheck className="h-5 w-5 text-purple-600" />;
      case "INCIDENT_REPORTED":
      case "INCIDENT":
        return <ShieldAlert className="h-5 w-5 text-[var(--accent-danger)]" />;
      default:
        return <CheckCircle className="h-5 w-5 text-[var(--text-muted)]" />;
    }
  };

  const getEventColorClass = (eventType: string) => {
    switch (eventType) {
      case "WO_CREATED":
        return "bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20";
      case "WO_SENT":
        return "bg-[var(--accent-success)]/10 border-[var(--accent-success)]/20";
      case "SIGN_OFF":
      case "SIGNOFF":
        return "bg-purple-500/10 border-purple-500/20";
      case "INCIDENT_REPORTED":
      case "INCIDENT":
        return "bg-[var(--accent-danger)]/10 border-[var(--accent-danger)]/20";
      default:
        return "bg-white/[0.04] border-[var(--glass-border)]";
    }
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
            <FileBarChart className="h-8 w-8 text-[var(--accent-primary)]" />
            Audit Trail & Laporan Aktivitas
          </h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">Log kepatuhan forensik digital, pembuatan otorisasi, penugasan kru, dan investigasi K3</p>
        </div>
      </div>

      {/* Audit Log Card List */}
      <div className="glass rounded-2xl p-6 shadow-sm">
        <h2 className="text-[17px] font-extrabold text-[var(--text-primary)] mb-6 flex items-center gap-2">
          <Clock className="h-5 w-5 text-[var(--text-muted)]" />
          Timeline Aktivitas Sistem (50 Log Terakhir)
        </h2>

        <div className="relative border-l-2 border-[var(--glass-border)] ml-4 pl-6 space-y-6">
          {auditLogs.map((log) => {
            let payloadObj: any = null;
            try {
              if (log.payload) payloadObj = JSON.parse(log.payload);
            } catch {
              payloadObj = null;
            }

            return (
              <div key={log.id} className="relative">
                {/* Timeline Icon Marker */}
                <div className={`absolute -left-[35px] top-0.5 rounded-full border p-1 bg-white shrink-0`}>
                  {getEventIcon(log.eventType)}
                </div>

                <div className={`border rounded-xl p-4 ${getEventColorClass(log.eventType)}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {log.actorType} ({log.actorId})
                    </span>
                    <h4 className="font-extrabold text-sm text-[var(--text-primary)] mt-0.5">
                      Tipe Aksi: {log.eventType}
                    </h4>
                  </div>
                  <span className="text-xs text-[var(--text-muted)] font-medium">
                    {new Date(log.createdAt).toLocaleString("id-ID")}
                  </span>
                </div>

                <div className="text-xs text-[var(--text-secondary)] font-medium space-y-1">
                    {log.workOrder && (
                      <p>
                        <strong>Work Order terkait:</strong> {log.workOrder.woNumber} - {log.workOrder.taskName}
                      </p>
                    )}
                    {payloadObj && (
                      <div className="bg-white/[0.04] border border-[var(--glass-border)] rounded-lg p-2.5 mt-2 font-mono text-[11px] text-[var(--text-muted)] overflow-x-auto whitespace-pre-wrap">
                        {JSON.stringify(payloadObj, null, 2)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {auditLogs.length === 0 && (
            <div className="text-center py-8 text-[var(--text-muted)] italic">
              Belum ada log aktivitas tercatat.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
