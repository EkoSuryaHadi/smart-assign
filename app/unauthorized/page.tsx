import Link from "next/link";
import { AlertOctagon, ArrowLeft, ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-slate-100">
      <div className="w-full max-w-md text-center rounded-3xl border border-red-500/10 bg-slate-900/40 p-8 shadow-2xl backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
          <AlertOctagon className="h-10 w-10 animate-pulse" />
        </div>
        <h1 className="mt-6 text-2xl font-black tracking-tight text-white">Akses Ditolak!</h1>
        <p className="mt-3 text-sm text-slate-400 leading-relaxed">
          Akun atau role Anda tidak memiliki wewenang untuk membuka halaman ini. 
          Beberapa modul HSE sensitif hanya didelegasikan untuk investigator atau manajemen.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-500 transition-colors shadow-lg shadow-red-600/10"
          >
            <ShieldAlert className="h-4 w-4" /> Ganti Role / Akun Demo
          </Link>
          
          <Link
            href="/login" // Fallback to login which will auto-redirect them if they have a role
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Portal Saya
          </Link>
        </div>
      </div>
    </main>
  );
}
