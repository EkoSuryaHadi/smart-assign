"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, FileCheck, Shield } from "lucide-react";
import { authFetch } from "@/lib/auth-client";
import { StatusDot } from "@/components/ui/industrial";

interface SignoffDoc {
  documentId: number;
  docType: string;
  title: string;
  hasRead: boolean;
  signedAt: string | null;
}

interface WorkerSignoff {
  allocationId: number;
  workerId: number;
  workerName: string;
  workerPosition: string;
  teamRole: string;
  allSigned: boolean;
  documents: SignoffDoc[];
}

interface SignoffData {
  workOrderId: number;
  totalAssigned: number;
  totalBriefed: number;
  briefingComplete: boolean;
  workers: WorkerSignoff[];
}

export function SignoffSection({ workOrderId }: { workOrderId: number }) {
  const router = useRouter();
  const [data, setData] = useState<SignoffData | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOff, setSigningOff] = useState<number | null>(null);

  const fetchSignoffs = async () => {
    try {
      const res = await authFetch(`/api/workorders/${workOrderId}/signoffs`);
      if (res.ok) setData(await res.json());
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { fetchSignoffs(); }, [workOrderId]);

  const handleSignoff = async (allocationId: number) => {
    setSigningOff(allocationId);
    try {
      const res = await authFetch(`/api/allocations/${allocationId}/signoff`, { method: "POST" });
      if (res.ok) {
        await fetchSignoffs();
        router.refresh();
      }
    } catch { /* ignore */ }
    setSigningOff(null);
  };

  if (loading) return <div className="text-xs text-[var(--text-muted)] py-4 text-center">Loading signoff status...</div>;
  if (!data || data.totalAssigned === 0) return null;

  return (
    <div className="space-y-3">
      {/* Summary bar */}
      <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold ${
        data.briefingComplete
          ? "bg-[var(--accent-success)]/10 border border-[var(--accent-success)]/20 text-[var(--accent-success)]"
          : "bg-[var(--accent-warning)]/10 border border-[var(--accent-warning)]/20 text-[var(--accent-warning)]"
      }`}>
        {data.briefingComplete ? (
          <><CheckCircle2 className="w-4 h-4" /> Semua pekerja sudah briefing ({data.totalBriefed}/{data.totalAssigned})</>
        ) : (
          <><Clock className="w-4 h-4" /> {data.totalBriefed}/{data.totalAssigned} pekerja sudah briefing</>
        )}
      </div>

      {/* Per-worker status */}
      <div className="space-y-2">
        {data.workers.map((w) => (
          <div key={w.allocationId}
            className={`flex items-center justify-between p-2.5 rounded-xl border ${
              w.allSigned
                ? "bg-[var(--glass-bg-surface)] border-[var(--accent-success)]/20"
                : "bg-[var(--glass-bg-surface)] border-[var(--accent-warning)]/20"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <StatusDot status={w.allSigned ? "green" : "amber"} />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[var(--text-primary)]">{w.workerName}</div>
                <div className="text-[0.625rem] text-[var(--text-muted)]">
                  {w.workerPosition} · {w.teamRole} · {w.documents.filter((d) => d.hasRead).length}/{w.documents.length} dokumen
                </div>
              </div>
            </div>

            {w.allSigned ? (
              <div className="flex items-center gap-1.5 text-xs text-[var(--accent-success)] font-semibold shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" /> Briefed
              </div>
            ) : (
              <button
                onClick={() => handleSignoff(w.allocationId)}
                disabled={signingOff === w.allocationId}
                className="glass-btn-primary text-xs px-3 py-1.5 font-bold flex items-center gap-1.5 disabled:opacity-50 shrink-0"
              >
                {signingOff === w.allocationId ? (
                  <span className="anim-pulse">...</span>
                ) : (
                  <><FileCheck className="w-3.5 h-3.5" /> Briefing</>
                )}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
