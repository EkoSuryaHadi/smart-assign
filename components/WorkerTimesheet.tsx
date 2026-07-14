"use client";

import { useState } from "react";
import { Clock, Play, StopCircle, CheckCircle } from "lucide-react";

interface TimesheetEntry {
  id: number;
  workerId: number;
  clockIn: string;
  clockOut: string | null;
  status: string;
  approvedBy: string | null;
  notes: string | null;
  workOrder: { id: number; woNumber: string; taskName: string } | null;
}

export default function WorkerTimesheet({
  workerId,
  timesheets,
  workerName
}: {
  workerId: number;
  timesheets: TimesheetEntry[];
  workerName: string;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);

  const activeEntry = timesheets.find((t) => t.status === "ACTIVE");
  const isClockedIn = !!activeEntry;

  const handleClockIn = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/timesheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workerId, notes: `Clock-in ${workerName}` })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: "success", text: "Clock-in berhasil!" });
        setTimeout(() => window.location.reload(), 800);
      } else {
        setMessage({ type: "error", text: data.error || "Gagal clock-in" });
      }
    } catch {
      setMessage({ type: "error", text: "Gagal clock-in" });
    } finally {
      setLoading(false);
    }
  };

  const handleClockOut = async () => {
    if (!activeEntry) return;
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/timesheets/${activeEntry.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: `Clock-out ${workerName}` })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: "success", text: "Clock-out berhasil!" });
        setTimeout(() => window.location.reload(), 800);
      } else {
        setMessage({ type: "error", text: data.error || "Gagal clock-out" });
      }
    } catch {
      setMessage({ type: "error", text: "Gagal clock-out" });
    } finally {
      setLoading(false);
    }
  };

  const getDuration = (clockIn: string, clockOut: string | null) => {
    const start = new Date(clockIn);
    const end = clockOut ? new Date(clockOut) : new Date();
    const diffMs = end.getTime() - start.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}j ${minutes}m`;
  };

  const getStatusBadge = (status: string) => {
    if (status === "ACTIVE") {
      return <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-700 border-blue-200"><Clock className="h-3 w-3" /> AKTIF</span>;
    }
    if (status === "COMPLETED") {
      return <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-700 border-amber-200"><CheckCircle className="h-3 w-3" /> SELESAI</span>;
    }
    return <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-700 border-emerald-200"><CheckCircle className="h-3 w-3" /> DISETUJUI</span>;
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-blue-600" />
          <h2 className="text-lg font-extrabold text-slate-900">Timesheet</h2>
        </div>
        <button
          onClick={isClockedIn ? handleClockOut : handleClockIn}
          disabled={loading}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-colors disabled:opacity-50 ${
            isClockedIn
              ? "bg-rose-600 text-white hover:bg-rose-700"
              : "bg-emerald-600 text-white hover:bg-emerald-700"
          }`}
        >
          {loading ? (
            "Memproses..."
          ) : isClockedIn ? (
            <>
              <StopCircle className="h-4 w-4" /> Clock Out
            </>
          ) : (
            <>
              <Play className="h-4 w-4" /> Clock In
            </>
          )}
        </button>
      </div>

      {message && (
        <div className={`mb-3 px-3 py-2 rounded-lg text-xs font-bold ${
          message.type === "success"
            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
            : "bg-red-50 text-red-700 border border-red-200"
        }`}>
          {message.text}
        </div>
      )}

      {isClockedIn && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl">
          <p className="text-xs font-bold text-blue-800">Sedang Aktif</p>
          <p className="text-sm font-extrabold text-blue-900 mt-0.5">
            Clock-in: {new Date(activeEntry.clockIn).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
          </p>
          <p className="text-xs text-blue-600 mt-0.5">
            Durasi: {getDuration(activeEntry.clockIn, null)}
          </p>
        </div>
      )}

      {timesheets.length === 0 ? (
        <p className="text-sm text-slate-400 font-semibold py-4 text-center">
          Belum ada catatan timesheet
        </p>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {timesheets.map((t) => (
            <div key={t.id} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-xl">
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-slate-800">
                  {new Date(t.clockIn).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  {t.clockOut && ` → ${new Date(t.clockOut).toLocaleString("id-ID", { hour: "2-digit", minute: "2-digit" })}`}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {t.workOrder ? `${t.workOrder.woNumber} — ${t.workOrder.taskName}` : "Tanpa WO"}
                  {" · "}{getDuration(t.clockIn, t.clockOut)}
                </p>
              </div>
              {getStatusBadge(t.status)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
