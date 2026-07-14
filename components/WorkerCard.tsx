"use client";

import type { Worker } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

export function WorkerCard({
  worker,
  selected,
  onToggle
}: {
  worker: Worker;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className={`w-full rounded-2xl border bg-white p-4 text-left shadow-sm card-premium hover:border-slate-400 ${
        selected ? "ring-2 ring-slate-950" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{worker.fullName}</p>
          <p className="text-sm text-slate-500">{worker.position}</p>
        </div>
        <StatusBadge status={worker.status} />
      </div>
      <div className="mt-4 h-2 rounded-full bg-slate-100">
        <div className="h-2 rounded-full bg-slate-900" style={{ width: `${worker.competencyScore}%` }} />
      </div>
      <p className="mt-2 text-xs text-slate-500">Skor Kompetensi: {worker.competencyScore}%</p>
    </button>
  );
}
