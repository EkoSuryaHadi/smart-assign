"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  ClipboardList,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Plus,
  ArrowRight,
  MapPin,
  Clock,
  User,
  ShieldAlert,
  ShieldCheck,
  PlayCircle,
  X,
  FileText,
  Download,
  AlertCircle,
  Check,
  Briefcase,
  Building2,
  Send,
  Clock4
} from "lucide-react";
import type { Worker, SafetyDocument, WorkerStatus } from "@/lib/types";
import { validateSmartPairing } from "@/lib/smartPairing";

interface SupervisorClientProps {
  workers: Worker[];
  documents: SafetyDocument[];
  workOrders: any[];
  auditLogs: any[];
  latestIncident: any;
  smartPairingAlerts: any[];
  recentNotifications?: {
    id: number;
    type: string;
    title: string;
    message: string;
    link: string | null;
    isRead: boolean;
    createdAt: string;
  }[];
  kpis: {
    activeWo: number;
    highRisk: number;
    pendingSignoff: number;
    compliance: string;
    totalWorkers: number;
    todaySignoffs: number;
    pendingApprovals: number;
  };
  activeProjectName?: string | null;
}

export default function SupervisorClient({
  workers,
  documents,
  workOrders,
  auditLogs,
  latestIncident,
  smartPairingAlerts,
  recentNotifications,
  kpis,
  activeProjectName
}: SupervisorClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskName, setTaskName] = useState("");
  const [assetLocation, setAssetLocation] = useState("");
  const [riskLevel, setRiskLevel] = useState("MEDIUM");
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<number[]>([]);
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<number[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  // Get active/latest Work Order for "Penugasan Work Order" panel
  const latestActiveWo = workOrders.find(wo => wo.status === "ACTIVE") || workOrders[0];

  // Helper to generate initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  // Get color for initials avatar background
  const getAvatarBgClass = (status: WorkerStatus) => {
    if (status === "HIJAU") return "bg-emerald-100 text-emerald-700 border-emerald-200";
    if (status === "KUNING") return "bg-amber-100 text-amber-700 border-amber-200";
    return "bg-rose-100 text-[var(--accent-danger)] border-rose-200";
  };

  // Calculate live smart pairing validation for selected workers in modal
  const selectedWorkersForValidation = workers.filter((w) =>
    selectedWorkerIds.includes(w.id)
  );
  const liveValidation = validateSmartPairing(selectedWorkersForValidation);

  // Handle worker checkbox toggle
  const handleWorkerToggle = (id: number) => {
    setSelectedWorkerIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Handle document checkbox toggle
  const handleDocumentToggle = (id: number) => {
    setSelectedDocumentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Handle Submit Form Pembuatan Work Order
  const handleSubmitWorkOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!taskName || !assetLocation || selectedWorkerIds.length === 0) {
      setFormError("Mohon lengkapi semua bidang wajib dan pilih minimal satu pekerja.");
      return;
    }

    if (!liveValidation.isValid && liveValidation.severity === "blocked") {
      setFormError("Validasi Smart Pairing diblokir. Pekerja merah wajib didampingi pekerja hijau.");
      return;
    }

    startTransition(async () => {
      try {
        // 1. POST to Create Work Order (DRAFT)
        const createRes = await fetch("/api/workorders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            taskName,
            assetLocation,
            riskLevel,
            workerIds: selectedWorkerIds,
            documentIds: selectedDocumentIds,
            supervisor: "Dian Supervisor"
          })
        });

        const createData = await createRes.json();
        if (!createRes.ok) {
          throw new Error(createData.error || "Gagal membuat Work Order");
        }

        const newWoId = createData.data.id;

        // 2. POST to Send Work Order (ACTIVE status & init signoffs)
        const sendRes = await fetch(`/api/workorders/${newWoId}/send`, {
          method: "POST"
        });

        const sendData = await sendRes.json();
        if (!sendRes.ok) {
          throw new Error(sendData.error || "Gagal mengaktifkan Work Order");
        }

        // Success: Reset state and close modal
        setTaskName("");
        setAssetLocation("");
        setRiskLevel("MEDIUM");
        setSelectedWorkerIds([]);
        setSelectedDocumentIds([]);
        setIsModalOpen(false);
        router.refresh();
      } catch (err: any) {
        console.error(err);
        setFormError(err.message || "Terjadi kesalahan sistem saat memproses.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
            Supervisor Dashboard
            {activeProjectName && (
              <span className="ml-3 text-sm font-semibold text-[var(--accent-primary)] bg-[var(--accent-primary)]/10 px-3 py-1 rounded-lg glass-sm inline-flex items-center gap-1.5">
                <Building2 className="h-4 w-4" />
                {activeProjectName}
              </span>
            )}
          </h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">Ringkasan Operasi & Kepatuhan K3</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 glass-btn px-4 py-2 text-sm font-bold shadow-sm">
            <Calendar className="h-4 w-4 text-[var(--text-muted)]" />
            <span>24 Juni 2026</span>
          </div>
          <Link
            href="/supervisor/laporan"
            className="flex items-center gap-2 glass-btn px-4 py-2 text-sm font-bold hover:bg-[var(--accent-primary)]/10 transition-colors"
          >
            <Download className="h-4 w-4" />
            Export Laporan
          </Link>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 glass-btn glass-btn-primary px-5 py-2 text-sm font-bold transition-colors"
          >
            <Plus className="h-4 w-4" />
            Buat Work Order
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
        <div className="glass-metric flex items-start gap-4">
          <div className="bg-[var(--accent-success)]/10 p-3 rounded-full text-[var(--accent-success)] mt-1">
            <Users className="h-7 w-7" />
          </div>
          <div>
            <p className="text-sm font-bold text-[var(--text-secondary)]">Pekerja Aktif</p>
            <h3 className="text-3xl font-extrabold text-[var(--text-primary)] mt-0.5">{kpis.totalWorkers}</h3>
            <p className="text-xs font-semibold text-[var(--accent-success)] flex items-center gap-1 mt-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-success)]"></span>
              Semua pekerja terdaftar
            </p>
          </div>
        </div>

        <div className="glass-metric flex items-start gap-4">
          <div className="bg-[var(--accent-primary)]/10 p-3 rounded-full text-[var(--accent-primary)] mt-1">
            <ClipboardList className="h-7 w-7" />
          </div>
          <div>
            <p className="text-sm font-bold text-[var(--text-secondary)]">WO Aktif</p>
            <h3 className="text-3xl font-extrabold text-[var(--text-primary)] mt-0.5">{kpis.activeWo}</h3>
            <p className="text-xs font-semibold text-[var(--accent-warning)] flex items-center gap-1.5 mt-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-warning)]"></span>
              Sedang dalam pengerjaan
            </p>
          </div>
        </div>

        <div className="glass-metric flex items-start gap-4">
          <div className="bg-[var(--accent-danger)]/10 p-3 rounded-full text-[var(--accent-danger)] mt-1">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <div>
            <p className="text-sm font-bold text-[var(--text-secondary)]">Risiko Tinggi</p>
            <h3 className="text-3xl font-extrabold text-[var(--text-primary)] mt-0.5">{kpis.highRisk}</h3>
            <p className="text-xs font-semibold text-[var(--accent-danger)] flex items-center gap-1.5 mt-1">
              Butuh mitigasi & interlock
            </p>
          </div>
        </div>

        <div className="glass-metric flex items-start gap-4">
          <div className="bg-[var(--accent-success)]/10 p-3 rounded-full text-[var(--accent-success)] mt-1">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div>
            <p className="text-sm font-bold text-[var(--text-secondary)]">Sign-off Hari Ini</p>
            <h3 className="text-3xl font-extrabold text-[var(--text-primary)] mt-0.5">{kpis.todaySignoffs}</h3>
            <p className="text-xs font-semibold text-[var(--accent-success)] flex items-center gap-1.5 mt-1">
              Compliance Rate: {kpis.compliance}
            </p>
          </div>
        </div>

        <div className="glass-metric flex items-start gap-4">
          <div className={`p-3 rounded-full mt-1 ${kpis.pendingApprovals > 0 ? "bg-amber-100/50 text-[var(--accent-warning)]" : "bg-slate-100/50 text-[var(--text-muted)]"}`}>
            <Send className="h-7 w-7" />
          </div>
          <div>
            <p className="text-sm font-bold text-[var(--text-secondary)]">Approval Pending</p>
            <h3 className="text-3xl font-extrabold text-[var(--text-primary)] mt-0.5">{kpis.pendingApprovals}</h3>
            <p className={`text-xs font-semibold flex items-center gap-1.5 mt-1 ${kpis.pendingApprovals > 0 ? "text-[var(--accent-warning)]" : "text-[var(--text-muted)]"}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${kpis.pendingApprovals > 0 ? "bg-[var(--accent-warning)]" : "bg-[var(--glass-border)]"}`}></span>
              {kpis.pendingApprovals > 0 ? "Butuh persetujuan" : "Semua approved"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Matriks, Penugasan, Smart Pairing */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_340px_350px] 2xl:grid-cols-[1fr_400px_420px] gap-4 md:gap-6">
        
        {/* Matriks Kompetensi Pekerja */}
        <div className="glass overflow-hidden flex flex-col">
          <div className="p-5 border-b border-[var(--glass-border)]">
            <h2 className="text-[17px] font-extrabold text-[var(--text-primary)]">Matriks Kompetensi Pekerja</h2>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left text-sm text-[var(--text-muted)]">
              <thead className="border-b border-[var(--glass-border)] bg-white/[0.02]">
                <tr>
                  <th className="px-5 py-3 font-bold text-[var(--text-secondary)]">Pekerja</th>
                  <th className="px-5 py-3 font-bold text-[var(--text-secondary)]">Jabatan</th>
                  <th className="px-5 py-3 font-bold text-[var(--text-secondary)]">Skor Kompetensi</th>
                  <th className="px-5 py-3 font-bold text-[var(--text-secondary)] text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--glass-border)]">
                {workers.slice(0, 5).map((w) => {
                  let badgeClass = "";
                  if (w.status === "HIJAU") badgeClass = "bg-[var(--accent-success)]/10 text-[var(--accent-success)] border-[var(--accent-success)]/20";
                  if (w.status === "KUNING") badgeClass = "bg-[var(--accent-warning)]/10 text-[var(--accent-warning)] border-[var(--accent-warning)]/20";
                  if (w.status === "MERAH") badgeClass = "bg-[var(--accent-danger)]/10 text-[var(--accent-danger)] border-[var(--accent-danger)]/20";

                  return (
                    <tr key={w.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded-full border flex items-center justify-center text-xs font-bold ${getAvatarBgClass(w.status)}`}>
                            {getInitials(w.fullName)}
                          </div>
                          <span className="font-bold text-[var(--text-primary)] text-sm">{w.fullName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-sm">{w.position}</td>
                      <td className="px-5 py-3.5 font-bold text-[var(--text-primary)]">{w.competencyScore}%</td>
                      <td className="px-5 py-3.5 text-center">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${badgeClass}`}>
                          {w.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-[var(--glass-border)]">
            <button
              onClick={() => router.push("/supervisor/pekerja")}
              className="text-[var(--accent-primary)] hover:opacity-80 text-sm font-bold flex items-center gap-1.5 transition-colors"
            >
              Lihat semua pekerja <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Penugasan Work Order */}
        <div className="bg-white rounded-2xl shadow-sm border border-[var(--glass-border)]/60 p-5 flex flex-col justify-between">
          {latestActiveWo ? (
            <>
              <div>
                <h2 className="text-[17px] font-extrabold text-[var(--text-primary)] mb-5">Penugasan Work Order</h2>
                
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-sm font-bold text-[var(--text-primary)] bg-slate-100 px-3 py-1 rounded-md">{latestActiveWo.woNumber}</span>
                  <span className="text-xs font-bold text-[var(--accent-primary)] bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 px-2 py-1 rounded-md">Aktif</span>
                </div>

                <h3 className="text-lg font-extrabold text-[var(--text-primary)] mb-5">{latestActiveWo.taskName}</h3>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-[var(--text-muted)] shrink-0 mt-0.5" />
                    <p className="text-sm text-[var(--text-muted)] leading-snug">{latestActiveWo.assetLocation}</p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-[var(--text-muted)] shrink-0" />
                    <p className="text-sm text-[var(--text-muted)]">Dibuat: {new Date(latestActiveWo.createdAt).toLocaleDateString("id-ID")}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <User className="h-5 w-5 text-[var(--text-muted)] shrink-0" />
                    <p className="text-sm text-[var(--text-muted)]">Supervisor: {latestActiveWo.createdBy}</p>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-2">
                  <span className="text-sm text-[var(--text-muted)] font-semibold">Prioritas</span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${
                    latestActiveWo.riskLevel === "HIGH" || latestActiveWo.riskLevel === "CRITICAL"
                      ? "text-[var(--accent-danger)] bg-rose-50 border-rose-200"
                      : "text-[var(--accent-primary)] bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20"
                  }`}>
                    {latestActiveWo.riskLevel}
                  </span>
                </div>
              </div>

              <button
                onClick={() => router.push(`/supervisor/workorders`)}
                className="w-full mt-8 border border-[var(--accent-primary)] text-[var(--accent-primary)] font-bold py-2.5 rounded-xl hover:bg-[var(--accent-primary)]/10 transition-colors"
              >
                Lihat Detail WO
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center py-8">
              <Briefcase className="h-10 w-10 text-[var(--text-muted)] mb-3" />
              <p className="text-[var(--text-muted)] font-medium">Belum ada Work Order aktif saat ini.</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-4 text-sm font-bold text-[var(--accent-primary)] hover:opacity-80"
              >
                Buat baru sekarang
              </button>
            </div>
          )}
        </div>

        {/* Smart Pairing */}
        <div className="bg-white rounded-2xl shadow-sm border border-[var(--glass-border)]/60 p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-[17px] font-extrabold text-[var(--text-primary)] mb-5">Smart Pairing (Logika Alokasi)</h2>
            
            {smartPairingAlerts.length > 0 ? (
              <div className="space-y-4">
                {smartPairingAlerts.map((alert, idx) => (
                  <div key={idx} className="bg-[var(--accent-danger)]/10 border-[var(--accent-danger)]/20 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="h-5 w-5 text-[var(--accent-danger)] shrink-0" />
                      <h4 className="text-[var(--accent-danger)] font-bold text-[15px] leading-tight">
                        Pelanggaran Pendampingan
                      </h4>
                    </div>
                    <p className="text-[var(--accent-danger)]/80 text-sm leading-relaxed font-medium">
                      Pekerja MERAH pada <strong>{alert.workOrder.woNumber} ({alert.workOrder.taskName})</strong> wajib didampingi minimal satu pekerja HIJAU.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {alert.redWorkers.map((rw: any) => (
                        <span key={rw.id} className="text-xs font-bold text-[var(--accent-danger)] bg-rose-100 border border-rose-200 px-2 py-0.5 rounded">
                          {rw.fullName} (Merah)
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
                
                {/* Visual Recommendation Box */}
                <div className="bg-white/[0.03] border border-[var(--glass-border)] rounded-xl p-4 flex flex-col items-center text-center">
                  <p className="text-xs text-[var(--text-muted)] font-medium mb-3">Rekomendasi pendamping yang tersedia:</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {workers.filter(w => w.status === "HIJAU").slice(0, 2).map(w => (
                      <div key={w.id} className="flex items-center gap-2 bg-[var(--accent-success)]/10 border-[var(--accent-success)]/20 rounded-lg px-2.5 py-1">
                        <span className="h-2 w-2 rounded-full bg-[var(--accent-success)]"></span>
                        <span className="text-xs font-bold text-[var(--text-primary)]">{w.fullName}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-[var(--accent-success)]/10 border-[var(--accent-success)]/20 rounded-xl p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[var(--accent-success)] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-[var(--accent-success)] font-bold text-[15px] leading-tight">Aturan Kepatuhan K3 Terpenuhi</h4>
                    <p className="text-[var(--text-secondary)] text-sm mt-1 leading-relaxed">
                      Tidak ada pelanggaran pendampingan kru. Semua pekerja dengan status merah dalam WO aktif telah didampingi oleh mentor hijau.
                    </p>
                  </div>
                </div>

                <div className="border border-[var(--glass-border)] rounded-xl p-5 flex flex-col items-center justify-center text-center">
                  <ShieldCheck className="h-12 w-12 text-[var(--accent-success)] mb-2" />
                  <span className="text-sm font-bold text-[var(--text-primary)]">Sistem Proteksi K3 Aktif</span>
                  <span className="text-xs text-[var(--text-muted)] mt-1">Smart Pairing berjalan otomatis</span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => router.push("/supervisor/penugasan")}
              className="w-full bg-[var(--accent-primary)] text-white font-bold py-3 rounded-xl hover:brightness-110 shadow-md shadow-blue-900/20 transition-colors mb-4"
            >
              Lihat Penugasan Tim
            </button>
            <button
              onClick={() => router.push("/supervisor/kompetensi")}
              className="text-[var(--accent-primary)] hover:opacity-80 text-sm font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              Lihat aturan Smart Pairing <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Bottom Row: Pemberitahuan & Incident Log */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-4 md:gap-6">
        
        {/* Pemberitahuan K3 */}
        <div className="bg-white rounded-2xl shadow-sm border border-[var(--glass-border)]/60 p-5 flex flex-col">
          <h2 className="text-[17px] font-extrabold text-[var(--text-primary)] mb-4">Pemberitahuan K3</h2>
          
          <div className="glass-sm border-[var(--accent-warning)]/30 rounded-2xl p-5 flex-1 relative overflow-hidden flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4 text-[var(--accent-warning)]">
                <ShieldAlert className="h-5 w-5" />
                <h3 className="font-extrabold text-base">Izin Kerja & Pengendalian Risiko</h3>
              </div>
              <ul className="space-y-3">
                <li className="flex items-start gap-2.5 text-[var(--text-secondary)] text-sm font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-warning)] mt-1.5 shrink-0"></span>
                  Pastikan Permit To Work (PTW) aktif sebelum pekerjaan.
                </li>
                <li className="flex items-start gap-2.5 text-[var(--text-secondary)] text-sm font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-warning)] mt-1.5 shrink-0"></span>
                  Lakukan LOTO untuk isolasi energi.
                </li>
                <li className="flex items-start gap-2.5 text-[var(--text-secondary)] text-sm font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-warning)] mt-1.5 shrink-0"></span>
                  Gunakan APD sesuai potensi bahaya.
                </li>
                <li className="flex items-start gap-2.5 text-[var(--text-secondary)] text-sm font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-warning)] mt-1.5 shrink-0"></span>
                  Laporkan kondisi tidak aman melalui Hazard Report.
                </li>
              </ul>
            </div>
            
            <div className="mt-8 self-end text-center">
              <div className="h-16 w-16 mx-auto rounded-full border-2 border-[var(--accent-primary)] flex items-center justify-center text-[var(--accent-primary)] bg-[var(--accent-primary)]/10 mb-2">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <p className="text-[var(--accent-primary)] font-bold text-sm">Utamakan<br/>Keselamatan</p>
            </div>
          </div>
        </div>

        {/* Incident Log */}
        <div className="bg-white rounded-2xl shadow-sm border border-[var(--glass-border)]/60 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[17px] font-extrabold text-[var(--text-primary)]">Incident Investigation / Evidence Log</h2>
            <button
              onClick={() => router.push("/supervisor/incidents")}
              className="text-[var(--accent-primary)] hover:opacity-80 text-xs font-bold transition-colors"
            >
              Lihat Semua
            </button>
          </div>

          {latestIncident ? (
            <div className="flex flex-col md:flex-row gap-8">
              {/* Timeline */}
              <div className="w-full md:w-1/3 relative border-l-2 border-blue-100 ml-3 shrink-0">
                <div className="absolute -top-3 -left-[5px] bg-white px-1 font-bold text-xs text-[var(--text-muted)]">
                  {new Date(latestIncident.incidentAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                </div>
                
                <div className="mt-6 relative pl-5">
                  <div className="absolute left-[-5.5px] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--accent-primary)] border-2 border-white"></div>
                  <div className="flex items-start gap-3">
                    <span className="text-sm font-bold text-[var(--text-primary)] shrink-0">
                      {new Date(latestIncident.incidentAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <div className="text-sm">
                      <p className="font-bold text-[var(--text-secondary)]">Insiden Terjadi</p>
                      <p className="text-[var(--text-muted)] text-xs mt-0.5">{latestIncident.incidentType}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 relative pl-5">
                  <div className="absolute left-[-5.5px] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--accent-primary)] border-2 border-white"></div>
                  <div className="flex items-start gap-3">
                    <span className="text-sm font-bold text-[var(--text-primary)] shrink-0">
                      {new Date(latestIncident.reportedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <div className="text-sm">
                      <p className="font-bold text-[var(--text-secondary)]">Dilaporkan & Direspon</p>
                      <p className="text-[var(--text-muted)] text-xs mt-0.5">Status: {latestIncident.status}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 relative pl-5">
                  <div className="absolute left-[-5.5px] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--accent-primary)] border-2 border-white"></div>
                  <div className="flex items-start gap-3">
                    <span className="text-sm font-bold text-[var(--text-primary)] shrink-0">—</span>
                    <div className="text-sm">
                      <p className="font-bold text-[var(--text-secondary)]">Evidence Dikumpulkan</p>
                      <p className="text-[var(--text-muted)] text-xs mt-0.5">{latestIncident.evidence.length} Bukti</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content Details */}
              <div className="w-full md:w-2/3 space-y-5">
                <div>
                  <h3 className="text-xs font-bold text-[var(--text-muted)] mb-3 glass-sm inline-block px-3 py-1 rounded-full">
                    Kasus: {latestIncident.caseNumber} (Severity: {latestIncident.severity})
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] font-medium leading-relaxed mb-4">
                    {latestIncident.description}
                  </p>

                  <h3 className="text-xs font-bold text-[var(--text-muted)] mb-2">Evidence (Bukti Tersimpan)</h3>
                  {latestIncident.evidence.length > 0 ? (
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      {latestIncident.evidence.slice(0, 3).map((ev: any) => (
                        <div key={ev.id} className="bg-white/[0.03] border border-[var(--glass-border)] rounded-lg p-2.5 flex flex-col justify-between h-20">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                            <span className="text-xs font-bold text-[var(--text-primary)] truncate" title={ev.title}>
                              {ev.title}
                            </span>
                          </div>
                          <span className="text-[10px] text-[var(--text-muted)]">
                            {ev.evidenceType}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--text-muted)] italic">Belum ada evidence diupload.</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white/[0.03] rounded-xl p-4 border border-[var(--glass-border)]">
                    <h3 className="text-xs font-bold text-[var(--text-muted)] mb-2">Akar Masalah (Root Cause)</h3>
                    <p className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
                      {latestIncident.rootCause || "Sedang dalam analisis investigasi K3..."}
                    </p>
                  </div>
                  <div className="bg-white/[0.03] rounded-xl p-4 border border-[var(--glass-border)]">
                    <h3 className="text-xs font-bold text-[var(--text-muted)] mb-2">Tindakan Perbaikan (Corrective Action)</h3>
                    {latestIncident.actions.length > 0 ? (
                      <ol className="list-decimal list-inside text-[13px] font-semibold text-[var(--text-primary)] space-y-1">
                        {latestIncident.actions.slice(0, 3).map((act: any) => (
                          <li key={act.id} className="truncate" title={act.description}>
                            {act.description}
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="text-xs text-[var(--text-muted)] italic">Belum ada rencana tindakan.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-center bg-white/[0.03] border border-dashed border-[var(--glass-border)] rounded-xl">
              <ShieldCheck className="h-8 w-8 text-[var(--accent-success)] mb-2" />
              <p className="text-sm font-bold text-[var(--text-secondary)]">Operasi Aman / Zero Incident</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">Tidak ada insiden K3 yang tercatat baru-baru ini.</p>
            </div>
          )}
        </div>
      </div>

      {/* Fase 2: Modal Dialog Form Pembuatan Work Order */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto glass-overlay p-4">
          <div className="relative w-full max-w-2xl glass-lg overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-[var(--glass-border)]">
              <div>
                <h3 className="text-lg font-extrabold text-[var(--text-primary)]">Buat Work Order Baru</h3>
                <p className="text-xs text-[var(--text-muted)] font-medium">Sistem proteksi K3 & validasi Smart Pairing</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-white/[0.03] hover:text-[var(--text-muted)] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmitWorkOrder} className="flex-1 overflow-y-auto p-6 space-y-6">
              {formError && (
                <div className="bg-[var(--accent-danger)]/10 border-[var(--accent-danger)]/20 rounded-xl p-3 flex items-start gap-2.5 text-[var(--accent-danger)] text-sm font-medium">
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Task Name */}
              <div>
                <label className="block text-sm font-bold text-[var(--text-secondary)] mb-1.5">
                  Nama Tugas Pekerjaan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Perbaikan Separator V-102"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--glass-border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none transition-colors"
                />
              </div>

              {/* Asset Location & Risk Level */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-[var(--text-secondary)] mb-1.5">
                    Lokasi Aset <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Refinery Unit - Area Train 2"
                    value={assetLocation}
                    onChange={(e) => setAssetLocation(e.target.value)}
                    className="w-full rounded-xl border border-[var(--glass-border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-[var(--text-secondary)] mb-1.5">
                    Tingkat Risiko <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={riskLevel}
                    onChange={(e) => setRiskLevel(e.target.value)}
                    className="w-full rounded-xl border border-[var(--glass-border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none bg-white transition-colors"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>
                </div>
              </div>

              {/* Worker Checkboxes */}
              <div>
                <label className="block text-sm font-bold text-[var(--text-secondary)] mb-2">
                  Pilih Pekerja Terlibat <span className="text-rose-500">*</span>
                </label>
                <div className="border border-[var(--glass-border)] rounded-xl overflow-hidden divide-y divide-[var(--glass-border)] max-h-48 overflow-y-auto">
                  {workers.map((w) => (
                    <label
                      key={w.id}
                      className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/[0.02] transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedWorkerIds.includes(w.id)}
                        onChange={() => handleWorkerToggle(w.id)}
                        className="h-4.5 w-4.5 rounded border-[var(--glass-border)] text-[var(--accent-primary)] focus:ring-[#1e40af]"
                      />
                      <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className={`h-7 w-7 rounded-full border flex items-center justify-center text-[10px] font-bold ${getAvatarBgClass(w.status)}`}>
                            {getInitials(w.fullName)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[var(--text-primary)] leading-tight">{w.fullName}</p>
                            <p className="text-[11px] text-[var(--text-muted)] font-medium">{w.position}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 self-start sm:self-auto pl-9 sm:pl-0">
                          <span className="text-xs font-semibold text-[var(--text-muted)]">Skor: {w.competencyScore}%</span>
                          <span className={`text-[10px] font-extrabold border px-2 py-0.5 rounded-full ${
                            w.status === "HIJAU" ? "bg-[var(--accent-success)]/10 border-[var(--accent-success)]/20 text-[var(--accent-success)]" :
                            w.status === "KUNING" ? "bg-[var(--accent-warning)]/10 border-[var(--accent-warning)]/20 text-[var(--accent-warning)]" :
                            "bg-[var(--accent-danger)]/10 border-[var(--accent-danger)]/20 text-[var(--accent-danger)]"
                          }`}>
                            {w.status}
                          </span>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Smart Pairing Validation Visual Panel */}
              <div className="bg-white/[0.03] border border-[var(--glass-border)] rounded-xl p-4">
                <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">Live Smart Pairing Assessment</h4>
                
                {selectedWorkerIds.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)] italic">Pilih pekerja di atas untuk melihat status kecocokan tim.</p>
                ) : (
                  <div className={`p-3 rounded-lg border flex gap-3 items-start ${
                    liveValidation.severity === "blocked" ? "bg-rose-50 border-rose-200 text-[var(--accent-danger)]" :
                    liveValidation.severity === "warning" ? "bg-amber-50 border-amber-200 text-[var(--accent-warning)]" :
                    "bg-emerald-50 border-emerald-200 text-emerald-800"
                  }`}>
                    {liveValidation.severity === "blocked" ? (
                      <AlertTriangle className="h-5 w-5 text-[var(--accent-danger)] shrink-0 mt-0.5" />
                    ) : liveValidation.severity === "warning" ? (
                      <AlertTriangle className="h-5 w-5 text-[var(--accent-warning)] shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="h-5 w-5 text-[var(--accent-success)] shrink-0 mt-0.5" />
                    )}
                    <div className="text-xs font-bold">
                      <p className="leading-tight">
                        {liveValidation.severity === "blocked" ? "DIBLOKIR: Pelanggaran K3" :
                         liveValidation.severity === "warning" ? "PERINGATAN: Pendampingan Diperlukan" :
                         "VALID: Tim Sesuai Regulasi"}
                      </p>
                      <p className="opacity-90 font-medium mt-1 leading-normal">
                        {liveValidation.message}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Safety Document Checkboxes */}
              <div>
                <label className="block text-sm font-bold text-[var(--text-secondary)] mb-2">
                  Lampirkan Dokumen K3 Wajib (SOP & JSA)
                </label>
                <div className="border border-[var(--glass-border)] rounded-xl overflow-hidden divide-y divide-[var(--glass-border)] max-h-40 overflow-y-auto">
                  {documents.map((doc) => (
                    <label
                      key={doc.id}
                      className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/[0.02] transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedDocumentIds.includes(doc.id)}
                        onChange={() => handleDocumentToggle(doc.id)}
                        className="h-4.5 w-4.5 rounded border-[var(--glass-border)] text-[var(--accent-primary)] focus:ring-[#1e40af]"
                      />
                      <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-w-0">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[var(--text-primary)] leading-tight truncate" title={doc.title}>{doc.title}</p>
                          <p className="text-[11px] text-[var(--text-muted)] font-medium">Revisi: {doc.revisionNo}</p>
                        </div>
                        <span className={`text-[10px] font-extrabold border px-2 py-0.5 rounded self-start sm:self-auto pl-0 sm:pl-0 shrink-0 ${
                          doc.type === "SOP" ? "bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20 text-[var(--accent-primary)]" : "bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20 text-[var(--accent-primary)]"
                        }`}>
                          {doc.type}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Submit / Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--glass-border)]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isPending}
                  className="px-5 py-2.5 rounded-xl border border-[var(--glass-border)] text-[var(--text-secondary)] font-bold text-sm hover:bg-white/[0.03] transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending || (!liveValidation.isValid && liveValidation.severity === "blocked")}
                  className="bg-[var(--accent-primary)] hover:brightness-110 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-md transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {isPending ? (
                    <>
                      <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Memproses...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      Aktifkan Work Order
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
