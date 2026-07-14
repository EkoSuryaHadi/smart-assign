"use client";

import { useState, useMemo } from "react";
import { Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";

interface TimesheetEntry {
  id: number;
  workerId: number;
  worker: { id: number; fullName: string; position: string; status: string };
  workOrderId: number | null;
  workOrder: { id: number; woNumber: string; taskName: string } | null;
  clockIn: string;
  clockOut: string | null;
  status: string;
  approvedBy: string | null;
  notes: string | null;
  createdAt: string;
}

interface Worker {
  id: number;
  fullName: string;
}

interface WorkOrder {
  id: number;
  woNumber: string;
  taskName: string;
}

export function TimesheetClient({
  timesheets,
  workers,
  workOrders
}: {
  timesheets: TimesheetEntry[];
  workers: Worker[];
  workOrders: WorkOrder[];
}) {
  const [filterWorker, setFilterWorker] = useState<string>("");
  const [filterWO, setFilterWO] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [filterDateFrom, setFilterDateFrom] = useState<string>("");
  const [filterDateTo, setFilterDateTo] = useState<string>("");
  const [loadingApprove, setLoadingApprove] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const filtered = useMemo(() => {
    return timesheets.filter((t) => {
      if (filterWorker && t.workerId !== parseInt(filterWorker)) return false;
      if (filterWO && t.workOrderId !== parseInt(filterWO)) return false;
      if (filterStatus && t.status !== filterStatus) return false;
      if (filterDateFrom && new Date(t.clockIn) < new Date(filterDateFrom)) return false;
      if (filterDateTo) {
        const end = new Date(filterDateTo);
        end.setHours(23, 59, 59, 999);
        if (new Date(t.clockIn) > end) return false;
      }
      return true;
    });
  }, [timesheets, filterWorker, filterWO, filterStatus, filterDateFrom, filterDateTo]);

  const getDuration = (clockIn: string, clockOut: string | null) => {
    const start = new Date(clockIn);
    const end = clockOut ? new Date(clockOut) : new Date();
    const diffMs = end.getTime() - start.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    if (hours === 0 && minutes === 0) return "< 1 mnt";
    return `${hours}j ${minutes}m`;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return (
          <span className="glass-badge inline-flex items-center gap-1">
            <Clock className="h-3 w-3" /> AKTIF
          </span>
        );
      case "COMPLETED":
        return (
          <span className="glass-badge glass-badge-warning inline-flex items-center gap-1">
            <CheckCircle className="h-3 w-3" /> SELESAI
          </span>
        );
      case "APPROVED":
        return (
          <span className="glass-badge glass-badge-success inline-flex items-center gap-1">
            <CheckCircle className="h-3 w-3" /> DISETUJUI
          </span>
        );
      default:
        return <span className="text-xs">{status}</span>;
    }
  };

  const handleApprove = async (id: number) => {
    setLoadingApprove(id);
    setMessage(null);
    try {
      const res = await fetch(`/api/timesheets/${id}`, { method: "PATCH" });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: "success", text: "Timesheet disetujui!" });
        // Reload the page to refresh data
        setTimeout(() => window.location.reload(), 800);
      } else {
        setMessage({ type: "error", text: data.error || "Gagal menyetujui" });
      }
    } catch {
      setMessage({ type: "error", text: "Gagal menyetujui timesheet" });
    } finally {
      setLoadingApprove(null);
    }
  };

  const activeCount = filtered.filter((t) => t.status === "ACTIVE").length;
  const completedCount = filtered.filter((t) => t.status === "COMPLETED").length;
  const approvedCount = filtered.filter((t) => t.status === "APPROVED").length;

  return (
    <div className="glass rounded-2xl shadow-sm overflow-hidden">
      {/* Filters */}
      <div className="p-4 border-b border-[var(--glass-border)] bg-white/[0.03]">
        <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-3">
          <select
            value={filterWorker}
            onChange={(e) => setFilterWorker(e.target.value)}
            className="text-sm glass-input rounded-lg px-3 py-1.5 font-medium w-full sm:w-auto"
          >
            <option value="">Semua Pekerja</option>
            {workers.map((w) => (
              <option key={w.id} value={w.id}>{w.fullName}</option>
            ))}
          </select>

          <select
            value={filterWO}
            onChange={(e) => setFilterWO(e.target.value)}
            className="text-sm glass-input rounded-lg px-3 py-1.5 font-medium w-full sm:w-auto"
          >
            <option value="">Semua WO</option>
            {workOrders.map((wo) => (
              <option key={wo.id} value={wo.id}>{wo.woNumber}</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-sm glass-input rounded-lg px-3 py-1.5 font-medium w-full sm:w-auto"
          >
            <option value="">Semua Status</option>
            <option value="ACTIVE">AKTIF</option>
            <option value="COMPLETED">SELESAI</option>
            <option value="APPROVED">DISETUJUI</option>
          </select>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 w-full sm:w-auto">
            <input
              type="date"
              value={filterDateFrom}
              onChange={(e) => setFilterDateFrom(e.target.value)}
              className="text-sm glass-input rounded-lg px-2 py-1.5 font-medium w-full sm:w-auto"
            />
            <span className="text-xs text-slate-400 text-center sm:text-left">s/d</span>
            <input
              type="date"
              value={filterDateTo}
              onChange={(e) => setFilterDateTo(e.target.value)}
              className="text-sm glass-input rounded-lg px-2 py-1.5 font-medium w-full sm:w-auto"
            />
          </div>

          {(filterWorker || filterWO || filterStatus || filterDateFrom || filterDateTo) && (
            <button
              onClick={() => {
                setFilterWorker("");
                setFilterWO("");
                setFilterStatus("");
                setFilterDateFrom("");
                setFilterDateTo("");
              }}
              className="text-xs text-[var(--accent-primary)] hover:text-[var(--accent-primary)]/80 font-bold"
            >
              Reset Filter
            </button>
          )}
        </div>

        {/* Status counts */}
        <div className="flex gap-4 mt-3 text-xs font-semibold text-[var(--text-muted)]">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            Aktif: {activeCount}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Selesai: {completedCount}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Disetujui: {approvedCount}
          </span>
          <span>Total: {filtered.length}</span>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`px-4 py-2 text-sm font-semibold ${
          message.type === "success"
            ? "bg-[var(--accent-success)]/10 text-[var(--accent-success)] border-b border-[var(--accent-success)]/20"
            : "bg-[var(--accent-danger)]/10 text-[var(--accent-danger)] border-b border-[var(--accent-danger)]/20"
        }`}>
          {message.text}
        </div>
      )}

      {/* Mobile Card Layout */}
      <div className="md:hidden divide-y divide-[var(--glass-border)]">
        {filtered.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <AlertCircle className="h-8 w-8 text-[var(--text-muted)] mx-auto mb-2" />
            <p className="text-sm text-[var(--text-muted)] font-semibold">Belum ada data timesheet</p>
            <p className="text-xs text-[var(--text-muted)] mt-1">Clock-in pekerja melalui halaman detail pekerja</p>
          </div>
        ) : (
          filtered.map((t) => (
            <div key={t.id} className="p-4 hover:bg-white/[0.04] transition-colors">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-extrabold text-[var(--text-primary)] text-sm">{t.worker.fullName}</p>
                  <p className="text-xs text-[var(--text-muted)]">{t.worker.position}</p>
                </div>
                <div>{getStatusBadge(t.status)}</div>
              </div>
              {t.workOrder && (
                <div className="mb-2">
                  <span className="text-xs font-bold text-[var(--text-muted)]">{t.workOrder.woNumber}</span>
                  <span className="text-xs text-[var(--text-muted)] ml-2 truncate">{t.workOrder.taskName}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-2">
                <span>In: {new Date(t.clockIn).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                <span>·</span>
                <span>{t.clockOut ? new Date(t.clockOut).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : <span className="text-[var(--accent-primary)] font-bold">Berjalan</span>}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text-primary)]">{getDuration(t.clockIn, t.clockOut)}</span>
                {t.status === "COMPLETED" && (
                  <button
                    onClick={() => handleApprove(t.id)}
                    disabled={loadingApprove === t.id}
                    className="glass-btn inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold disabled:opacity-50"
                  >
                    {loadingApprove === t.id ? "Menyetujui..." : <><CheckCircle className="h-3.5 w-3.5" /> Setujui</>}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--glass-border)] bg-white/[0.02]">
              <th className="text-left px-4 py-3 font-extrabold text-[var(--text-muted)] text-xs uppercase tracking-wider">Pekerja</th>
              <th className="text-left px-4 py-3 font-extrabold text-[var(--text-muted)] text-xs uppercase tracking-wider">Work Order</th>
              <th className="text-left px-4 py-3 font-extrabold text-[var(--text-muted)] text-xs uppercase tracking-wider">Clock In</th>
              <th className="text-left px-4 py-3 font-extrabold text-[var(--text-muted)] text-xs uppercase tracking-wider">Clock Out</th>
              <th className="text-left px-4 py-3 font-extrabold text-[var(--text-muted)] text-xs uppercase tracking-wider">Durasi</th>
              <th className="text-left px-4 py-3 font-extrabold text-[var(--text-muted)] text-xs uppercase tracking-wider">Status</th>
              <th className="text-left px-4 py-3 font-extrabold text-[var(--text-muted)] text-xs uppercase tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--glass-border)]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center">
                  <AlertCircle className="h-8 w-8 text-[var(--text-muted)] mx-auto mb-2" />
                  <p className="text-sm text-[var(--text-muted)] font-semibold">Belum ada data timesheet</p>
                  <p className="text-xs text-[var(--text-muted)] mt-1">Clock-in pekerja melalui halaman detail pekerja</p>
                </td>
              </tr>
            ) : (
              filtered.map((t) => (
                <tr key={t.id} className="hover:bg-white/[0.04] transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-extrabold text-[var(--text-primary)]">{t.worker.fullName}</p>
                    <p className="text-xs text-[var(--text-muted)]">{t.worker.position}</p>
                  </td>
                  <td className="px-4 py-3">
                    {t.workOrder ? (
                      <>
                        <p className="font-bold text-[var(--text-primary)]">{t.workOrder.woNumber}</p>
                        <p className="text-xs text-[var(--text-muted)] truncate max-w-[150px]">{t.workOrder.taskName}</p>
                      </>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)] italic">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)] font-medium whitespace-nowrap">
                    {new Date(t.clockIn).toLocaleString("id-ID", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)] font-medium whitespace-nowrap">
                    {t.clockOut
                      ? new Date(t.clockOut).toLocaleString("id-ID", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit"
                        })
                      : <span className="text-[var(--accent-primary)] font-bold">Sedang berjalan</span>}
                  </td>
                  <td className="px-4 py-3 font-bold text-[var(--text-primary)]">
                    {getDuration(t.clockIn, t.clockOut)}
                  </td>
                  <td className="px-4 py-3">
                    {getStatusBadge(t.status)}
                    {t.approvedBy && (
                      <p className="text-[10px] text-[var(--text-muted)] mt-0.5">oleh: {t.approvedBy}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {t.status === "COMPLETED" && (
                      <button
                        onClick={() => handleApprove(t.id)}
                        disabled={loadingApprove === t.id}
                        className="glass-btn inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold disabled:opacity-50"
                      >
                        {loadingApprove === t.id ? (
                          "Menyetujui..."
                        ) : (
                          <>
                            <CheckCircle className="h-3.5 w-3.5" />
                            Setujui
                          </>
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
