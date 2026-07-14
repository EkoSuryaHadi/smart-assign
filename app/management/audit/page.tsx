import prisma from "@/lib/prisma";
import Link from "next/link";
import {
  History,
  ChevronRight,
  ShieldCheck,
  Clock,
  Terminal,
  User,
  FileText,
  Send,
  BookOpen,
  CheckCircle,
  AlertTriangle,
  Info
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ManagementAuditTrailPage() {
  // Fetch Audit Logs
  const auditLogs = await prisma.auditLog.findMany({
    include: {
      workOrder: true
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[var(--glass-border)] pb-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
          <Link href="/management" className="hover:underline">Manajemen Portal</Link>
          <ChevronRight className="h-3 w-3 text-[var(--text-muted)]" />
          <span>Audit Trail</span>
        </div>
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)] mt-2">Log Audit Kepatuhan Digital</h1>
        <p className="text-[var(--text-muted)] text-sm mt-1">
          Daftar seluruh rekaman peristiwa K3 yang bersifat append-only, tidak dapat dirubah (anti-tamper), lengkap dengan metadata perangkat, alamat IP, dan bukti digital sign-off.
        </p>
      </div>

      {/* Audit Log Timeline */}
      <div className="rounded-2xl border border-[var(--glass-border)] glass p-6 space-y-6 shadow-md">
        <div className="flex items-center gap-2 pb-3 border-b border-[var(--glass-border)]">
          <Terminal className="h-5 w-5 text-emerald-400" />
          <h2 className="text-base font-bold text-[var(--text-primary)]">Console Log Peristiwa Keamanan</h2>
        </div>

        <div className="space-y-4 max-h-[800px] overflow-y-auto pr-2">
          {auditLogs.length === 0 ? (
            <div className="text-center py-10 text-[var(--text-muted)] text-sm">
              Belum ada log audit yang terdaftar di sistem.
            </div>
          ) : (
            auditLogs.map((log) => {
              // Custom colors & icons based on eventType
              let eventLabel = log.eventType;
              let eventIcon = <Clock className="h-4 w-4" />;
              let iconBg = "bg-white/[0.04] text-[var(--text-muted)] border border-[var(--glass-border)]";

              if (log.eventType === "WO_CREATED") {
                eventLabel = `Work Order ${log.workOrder?.woNumber || ""} Dibuat`;
                eventIcon = <FileText className="h-4 w-4" />;
                iconBg = "bg-sky-500/10 text-sky-400 border border-sky-500/20";
              } else if (log.eventType === "WO_SENT") {
                eventLabel = `Work Order ${log.workOrder?.woNumber || ""} Dikirim`;
                eventIcon = <Send className="h-4 w-4" />;
                iconBg = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
              } else if (log.eventType === "SOP_READ" || log.eventType === "JSA_READ" || log.eventType === "DOCUMENT_READ") {
                eventLabel = `Dokumen K3 Diakses Pekerja`;
                eventIcon = <BookOpen className="h-4 w-4" />;
                iconBg = "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20";
              } else if (log.eventType === "HANDSHAKE" || log.eventType === "WO_SIGNED") {
                eventLabel = `Digital Handshake Kepatuhan Terkonfirmasi`;
                eventIcon = <CheckCircle className="h-4 w-4" />;
                iconBg = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
              } else if (log.eventType === "INCIDENT_REPORTED") {
                eventLabel = `Laporan Insiden Baru Masuk`;
                eventIcon = <AlertTriangle className="h-4 w-4" />;
                iconBg = "bg-rose-500/10 text-rose-400 border border-rose-500/20";
              }

              // Parse payload if exists
              let ipAddress = "";
              let deviceInfo = "";
              let extraDetails = null;

              if (log.payload) {
                try {
                  const parsed = JSON.parse(log.payload);
                  if (parsed.ipAddress) ipAddress = parsed.ipAddress;
                  if (parsed.deviceInfo) deviceInfo = parsed.deviceInfo;
                  
                  // Clean up standard attributes
                  const cleanPayload = { ...parsed };
                  delete cleanPayload.ipAddress;
                  delete cleanPayload.deviceInfo;
                  
                  if (Object.keys(cleanPayload).length > 0) {
                    extraDetails = cleanPayload;
                  }
                } catch {
                  extraDetails = log.payload;
                }
              }

              const logDate = new Date(log.createdAt);
              const formattedTime = logDate.toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit', second: '2-digit' });
              const formattedDate = logDate.toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' });

              return (
                <div key={log.id} className="relative flex gap-4 text-xs border-b border-[var(--glass-border)] pb-4 last:border-0 last:pb-0 hover:bg-white/[0.04] p-2 rounded-xl transition-all">
                  {/* Event icon bubble */}
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
                    {eventIcon}
                  </div>

                  {/* Log body details */}
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <p className="font-extrabold text-[var(--text-primary)] text-sm tracking-tight">{eventLabel}</p>
                      <span className="text-[10px] text-[var(--text-muted)] shrink-0 font-mono">
                        {formattedDate} - {formattedTime}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--text-muted)]">
                      <div className="flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        <span>Aktor: <span className="font-semibold text-[var(--text-secondary)]">{log.actorId || "System"}</span> ({log.actorType})</span>
                      </div>
                      {log.workOrder && (
                        <div className="flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                          <span>Work Order: <span className="font-mono text-[var(--text-secondary)]">{log.workOrder.woNumber}</span></span>
                        </div>
                      )}
                    </div>

                    {/* Metadata Box */}
                    {(ipAddress || deviceInfo || extraDetails) && (
                      <div className="mt-2 rounded-lg border border-[var(--glass-border)] bg-white/[0.04] p-3 font-mono text-[10px] text-[var(--text-muted)] leading-relaxed max-w-2xl space-y-1.5">
                        <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-[var(--glass-border)] pb-1.5 mb-1.5 text-[var(--text-muted)]">
                          <span>SIGNATURE METADATA</span>
                          {ipAddress && <span className="font-bold text-[var(--text-muted)]">IP: {ipAddress}</span>}
                        </div>
                        {deviceInfo && (
                          <p><span className="text-[var(--text-muted)]">UserAgent:</span> {deviceInfo}</p>
                        )}
                        {extraDetails && (
                          <div className="text-[9px]">
                            <span className="text-[var(--text-muted)] block mb-0.5">Payload Data:</span>
                            <pre className="text-emerald-500 bg-white/[0.04] p-1.5 rounded overflow-x-auto whitespace-pre-wrap leading-normal font-sans">
                              {typeof extraDetails === "object" ? JSON.stringify(extraDetails, null, 2) : String(extraDetails)}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
