import prisma from "@/lib/prisma";
import Link from "next/link";
import { ClipboardSignature, ArrowLeft, CheckCircle2, Clock, User, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SupervisorAssignmentsPage() {
  const activeWorkOrders = await prisma.workOrder.findMany({
    where: {
      status: "ACTIVE"
    },
    include: {
      allocations: {
        include: {
          worker: true,
          signoffs: {
            include: {
              document: true
            }
          }
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const getAvatarBgClass = (status: string) => {
    if (status === "HIJAU") return "bg-emerald-100 text-emerald-700 border-emerald-200";
    if (status === "KUNING") return "bg-amber-100 text-amber-700 border-amber-200";
    return "bg-rose-100 text-rose-700 border-rose-200";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[var(--text-muted)] mb-1">
            <Link href="/supervisor" className="hover:text-[var(--accent-primary)] transition-colors flex items-center gap-1 text-sm font-semibold">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Dashboard
            </Link>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <ClipboardSignature className="h-8 w-8 text-blue-700" />
            Pemantauan Penugasan & Sign-off K3
          </h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">Status briefing mandiri, pembacaan SOP/JSA, dan penandatanganan dokumen K3 per pekerja</p>
        </div>
      </div>

      {/* Main List */}
      <div className="space-y-6">
        {activeWorkOrders.map((wo) => (
          <div key={wo.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60">
            {/* WO Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-5">
              <div>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-md">
                  {wo.woNumber}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-2">{wo.taskName}</h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Lokasi: {wo.assetLocation}</p>
              </div>
              <div className="text-right">
                <span className="inline-flex rounded-full border border-blue-200 bg-blue-100/60 px-3 py-0.5 text-xs font-bold text-blue-800">
                  {wo.status}
                </span>
              </div>
            </div>

            {/* Crew Allocations */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {wo.allocations.map((alloc) => {
                const totalSignoffs = alloc.signoffs.length;
                const completedSignoffs = alloc.signoffs.filter(s => s.hasRead).length;
                const isAllSigned = totalSignoffs > 0 && totalSignoffs === completedSignoffs;

                return (
                  <div key={alloc.id} className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2.5">
                          <div className={`h-8 w-8 rounded-full border flex items-center justify-center text-xs font-bold ${getAvatarBgClass(alloc.worker.status)}`}>
                            {getInitials(alloc.worker.fullName)}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-slate-900 leading-tight">{alloc.worker.fullName}</h4>
                            <p className="text-[10px] text-slate-400 font-bold mt-0.5 uppercase tracking-wide">{alloc.worker.position}</p>
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          alloc.teamRole === "MENTOR"
                            ? "bg-purple-100 text-purple-700 border border-purple-200"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}>
                          {alloc.teamRole}
                        </span>
                      </div>

                      {/* Documents Signoff Status */}
                      <div className="space-y-2 mt-4">
                        <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Kepatuhan Dokumen</h5>
                        {alloc.signoffs.map((s) => (
                          <div key={s.id} className="flex items-center justify-between bg-white border border-slate-100 rounded-lg p-2">
                            <span className="text-xs font-bold text-slate-700 truncate max-w-[150px]" title={s.document.title}>
                              {s.document.title}
                            </span>
                            <div className="flex items-center gap-1 shrink-0 ml-2">
                              {s.hasRead ? (
                                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-0.5">
                                  <CheckCircle2 className="h-3 w-3" /> Signed
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded flex items-center gap-0.5">
                                  <Clock className="h-3 w-3 animate-pulse" /> Pending
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                        {totalSignoffs === 0 && (
                          <p className="text-xs text-slate-400 italic">Tidak ada dokumen K3 dilampirkan.</p>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-semibold">
                        Progress: {completedSignoffs}/{totalSignoffs} Dokumen
                      </span>
                      {isAllSigned ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 rounded flex items-center gap-1">
                          <ShieldCheck className="h-3.5 w-3.5" /> Siap Bekerja
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-100 border border-amber-200 px-2.5 py-0.5 rounded">
                          Butuh Sign-off
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {activeWorkOrders.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/60 shadow-sm">
            <ClipboardSignature className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-700">Tidak ada Work Order Aktif</h3>
            <p className="text-sm text-slate-400 mt-1">Gunakan tombol "+ Buat Work Order" di Dashboard untuk menugaskan tim.</p>
          </div>
        )}
      </div>
    </div>
  );
}
