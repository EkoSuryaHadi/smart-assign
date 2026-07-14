"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function SupervisorError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Supervisor page error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-2xl p-8 max-w-md">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto mb-4" />
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100 mb-2">
          Terjadi Kesalahan
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
          {error.message || "Gagal memuat halaman. Silakan coba lagi."}
        </p>
        <div className="flex flex-col gap-3">
          <button
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Coba Lagi
          </button>
          <Link
            href="/supervisor"
            className="text-sm font-semibold text-slate-500 hover:text-slate-700"
          >
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
