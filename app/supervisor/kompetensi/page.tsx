import prisma from "@/lib/prisma";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, Shield, AlertTriangle, ShieldAlert, Award } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SupervisorCompetencyPage() {
  const workers = await prisma.worker.findMany({
    where: { isActive: true }
  });

  const greenCount = workers.filter(w => w.status === "HIJAU").length;
  const yellowCount = workers.filter(w => w.status === "KUNING").length;
  const redCount = workers.filter(w => w.status === "MERAH").length;
  const total = workers.length;

  const greenPct = total > 0 ? Math.round((greenCount / total) * 100) : 0;
  const yellowPct = total > 0 ? Math.round((yellowCount / total) * 100) : 0;
  const redPct = total > 0 ? Math.round((redCount / total) * 100) : 0;

  // Group by position and compute average scores
  const positionGroups: Record<string, { totalScore: number; count: number; name: string }> = {};
  workers.forEach(w => {
    if (!positionGroups[w.position]) {
      positionGroups[w.position] = { totalScore: 0, count: 0, name: w.position };
    }
    positionGroups[w.position].totalScore += w.competencyScore;
    positionGroups[w.position].count += 1;
  });

  const positionStats = Object.values(positionGroups).map(g => ({
    position: g.name,
    avgScore: Math.round(g.totalScore / g.count),
    count: g.count
  })).sort((a, b) => b.avgScore - a.avgScore);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <Link href="/supervisor" className="hover:text-blue-600 transition-colors flex items-center gap-1 text-sm font-semibold">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Dashboard
            </Link>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-blue-700" />
            Matriks Kompetensi & Kepatuhan K3
          </h1>
          <p className="text-slate-500 font-medium mt-1">Metrik distribusi status kualifikasi pekerja dan standar pendampingan</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60 flex items-start gap-4">
          <div className="bg-emerald-100/50 p-3 rounded-full text-emerald-600">
            <Shield className="h-7 w-7" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-slate-600">Sertifikasi Hijau (Mentor)</p>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-0.5">{greenCount} <span className="text-sm font-bold text-slate-400">Pekerja</span></h3>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${greenPct}%` }}></div>
            </div>
            <p className="text-[11px] font-bold text-emerald-600 mt-1.5">{greenPct}% dari total kru</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60 flex items-start gap-4">
          <div className="bg-amber-100/50 p-3 rounded-full text-amber-600">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-slate-600">Kualifikasi Kuning (Mandiri)</p>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-0.5">{yellowCount} <span className="text-sm font-bold text-slate-400">Pekerja</span></h3>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${yellowPct}%` }}></div>
            </div>
            <p className="text-[11px] font-bold text-amber-600 mt-1.5">{yellowPct}% dari total kru</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60 flex items-start gap-4">
          <div className="bg-rose-100/50 p-3 rounded-full text-rose-500">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-slate-600">Pengawasan Merah (Junior)</p>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-0.5">{redCount} <span className="text-sm font-bold text-slate-400">Pekerja</span></h3>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-rose-500 rounded-full" style={{ width: `${redPct}%` }}></div>
            </div>
            <p className="text-[11px] font-bold text-rose-600 mt-1.5">{redPct}% dari total kru wajib dampingan</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rata-rata Skor per Jabatan */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60">
          <h2 className="text-[17px] font-extrabold text-slate-900 mb-5 flex items-center gap-2">
            <Award className="h-5 w-5 text-blue-700" />
            Statistik Kompetensi per Jabatan
          </h2>
          <div className="space-y-4">
            {positionStats.map((item, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">{item.position}</h4>
                    <span className="text-[10px] font-bold text-slate-400">Jumlah pekerja: {item.count}</span>
                  </div>
                  <span className="text-base font-extrabold text-slate-800">{item.avgScore}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-[#1e40af] rounded-full" style={{ width: `${item.avgScore}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Aturan Smart Pairing */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60 flex flex-col justify-between">
          <div>
            <h2 className="text-[17px] font-extrabold text-slate-900 mb-5 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-blue-700" />
              Regulasi Smart Pairing K3
            </h2>
            <div className="space-y-4">
              <div className="border border-slate-100 rounded-xl p-4 bg-emerald-50/50">
                <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-1">Status Hijau (Skor &gt;= 80)</h4>
                <p className="text-xs text-emerald-700/90 leading-relaxed font-semibold">
                  Diperbolehkan untuk memimpin tim, bertugas sebagai Mentor, dan ditugaskan pada pekerjaan berskala kritis atau risiko tinggi tanpa pendampingan tambahan.
                </p>
              </div>
              <div className="border border-slate-100 rounded-xl p-4 bg-amber-50/50">
                <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-1">Status Kuning (Skor 50 - 79)</h4>
                <p className="text-xs text-amber-700/90 leading-relaxed font-semibold">
                  Diperbolehkan melakukan pekerjaan umum secara mandiri, namun direkomendasikan berada di bawah pengawasan terstruktur untuk pekerjaan dengan tingkat risiko tinggi.
                </p>
              </div>
              <div className="border border-slate-100 rounded-xl p-4 bg-rose-50/50">
                <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider mb-1">Status Merah (Skor &lt; 50)</h4>
                <p className="text-xs text-rose-700/90 leading-relaxed font-semibold">
                  Dilarang melakukan pekerjaan mandiri. Sistem secara otomatis memblokir pembuatan Work Order jika pekerja berstatus Merah ditugaskan tanpa didampingi minimal 1 pekerja status Hijau (Mentor).
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
