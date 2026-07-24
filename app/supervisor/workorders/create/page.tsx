"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Wrench, FileText, AlertTriangle } from "lucide-react";
import { authFetch } from "@/lib/auth-client";
import { PageShell, Panel, RiskBadge, StatusDot, Button, Input, Select, EmptyState } from "@/components/ui/industrial";

interface WorkType { id: number; code: string; name: string; description: string | null; riskLevel: string; requiredCompetencies: { id: number; isMandatory: boolean; competency: { id: number; code: string; name: string; category: string } }[]; }

export default function CreateWorkOrderPage() {
  const router = useRouter();
  const [workTypes, setWorkTypes] = useState<WorkType[]>([]);
  const [selectedWT, setSelectedWT] = useState<WorkType | null>(null);
  const [taskName, setTaskName] = useState("");
  const [assetLocation, setAssetLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    authFetch("/api/work-types").then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setWorkTypes(data); else setFetchError("Gagal memuat work types"); })
      .catch(() => setFetchError("Koneksi gagal"));
  }, []);

  const handleWT = (id: string) => setSelectedWT(workTypes.find((t) => t.id === parseInt(id)) || null);
  const mandatory = selectedWT?.requiredCompetencies.filter((c) => c.isMandatory) || [];
  const recommended = selectedWT?.requiredCompetencies.filter((c) => !c.isMandatory) || [];
  const woNumber = `WO-${Date.now().toString(36).toUpperCase()}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWT || !taskName) return;
    setError(""); setLoading(true);
    try {
      const res = await authFetch("/api/tasks", { method: "POST", body: JSON.stringify({ workTypeId: selectedWT.id, woNumber, taskName, assetLocation }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Gagal"); setLoading(false); return; }
      router.push(`/supervisor/workorders/${data.id}`);
    } catch { setError("Koneksi gagal"); setLoading(false); }
  };

  return (
    <PageShell title="Create Work Order" subtitle="Pilih tipe pekerjaan — sistem otomatis memetakan sertifikasi wajib"
      breadcrumb={[{ label: "DASHBOARD", href: "/supervisor" }, { label: "NEW WO" }]}
    >
      {fetchError && (
        <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-xl bg-[var(--accent-danger)]/10 border border-[var(--accent-danger)]/20 text-sm text-[var(--accent-danger)] font-medium">
          <AlertTriangle className="w-4 h-4" /> {fetchError}
        </div>
      )}

      <div className="max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Panel title="Step 1: Pilih Tipe Pekerjaan" icon={<Wrench className="w-4 h-4 text-[var(--accent-primary)]" />}>
            <Select value={selectedWT?.id || ""} onChange={(e) => handleWT(e.target.value)} required>
              <option value="" disabled>-- Pilih Work Type --</option>
              {workTypes.map((wt) => (
                <option key={wt.id} value={wt.id}>{wt.code} — {wt.name} [{wt.riskLevel}]</option>
              ))}
            </Select>

            {selectedWT && (
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)]">{selectedWT.name}</span>
                  <RiskBadge level={selectedWT.riskLevel} />
                </div>
                {selectedWT.description && <p className="text-xs text-[var(--text-muted)]">{selectedWT.description}</p>}

                <div className="pt-3 border-t border-[var(--glass-border)]">
                  <div className="text-[0.625rem] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">Sertifikasi Diperlukan</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {mandatory.map((c) => (
                      <div key={c.id} className="flex items-center gap-2 px-2.5 py-1.5 bg-[var(--glass-bg-surface)] rounded-lg border border-[var(--accent-danger)]/20">
                        <StatusDot status="red" />
                        <div>
                          <span className="text-xs font-semibold text-[var(--text-primary)]">{c.competency.name}</span>
                          <span className="text-[0.5625rem] text-[var(--accent-danger)] ml-1.5 font-bold">WAJIB</span>
                        </div>
                      </div>
                    ))}
                    {recommended.map((c) => (
                      <div key={c.id} className="flex items-center gap-2 px-2.5 py-1.5 bg-[var(--glass-bg-surface)] rounded-lg border border-[var(--accent-warning)]/20">
                        <StatusDot status="amber" />
                        <div>
                          <span className="text-xs text-[var(--text-secondary)]">{c.competency.name}</span>
                          <span className="text-[0.5625rem] text-[var(--accent-warning)] ml-1.5 font-bold">DISARANKAN</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </Panel>

          {selectedWT && (
            <Panel title="Step 2: Detail Pekerjaan" icon={<FileText className="w-4 h-4 text-[var(--accent-primary)]" />}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">WO Number (auto)</label>
                  <Input value={woNumber} readOnly className="opacity-60" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">Nama Pekerjaan *</label>
                  <Input value={taskName} onChange={(e) => setTaskName(e.target.value)} placeholder="Contoh: Perbaikan Boiler Unit 3" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">Lokasi Aset</label>
                  <Input value={assetLocation} onChange={(e) => setAssetLocation(e.target.value)} placeholder="Contoh: Area B - Boiler Room" />
                </div>
              </div>
            </Panel>
          )}

          {error && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[var(--accent-danger)]/10 border border-[var(--accent-danger)]/20 text-sm text-[var(--accent-danger)] font-medium">
              <AlertTriangle className="w-4 h-4" /> {error}
            </div>
          )}

          {selectedWT && (
            <div className="flex items-center gap-3">
              <Button type="submit" variant="primary" icon={<Plus className="w-4 h-4" />} disabled={loading || !taskName}>
                {loading ? "Creating..." : "Create Work Order"}
              </Button>
              <span className="text-xs text-[var(--text-muted)]">{mandatory.length + recommended.length} sertifikasi akan di-mapping otomatis</span>
            </div>
          )}
        </form>
      </div>
    </PageShell>
  );
}
