import type { WorkerStatus } from "@/lib/types";

const styles: Record<WorkerStatus, string> = {
  HIJAU: "bg-emerald-100 text-emerald-800 border-emerald-200",
  KUNING: "bg-amber-100 text-amber-800 border-amber-200",
  MERAH: "bg-red-100 text-red-800 border-red-200"
};

export function StatusBadge({ status }: { status: WorkerStatus }) {
  return <span className={`rounded-full border px-3 py-1 text-xs font-bold ${styles[status]}`}>{status}</span>;
}
