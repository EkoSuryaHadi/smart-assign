import prisma from "@/lib/prisma";
import { DocumentInterlock } from "@/components/DocumentInterlock";
import {
  MapPin,
  ShieldAlert,
  UserRound,
  AlertTriangle,
  ClipboardList,
  Users,
  FileText,
  Clock,
  Hash,
  Star,
  CheckCircle2,
  Circle,
  BadgeCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

function RiskBadge({ level }: { level: string }) {
  const config: Record<string, { color: string; label: string; dot: string }> = {
    LOW:      { color: "bg-emerald-100 text-emerald-800 border-emerald-200",  label: "Risiko Rendah",   dot: "bg-emerald-500" },
    MEDIUM:   { color: "bg-amber-100 text-amber-800 border-amber-200",        label: "Risiko Sedang",   dot: "bg-amber-500"   },
    HIGH:     { color: "bg-orange-100 text-orange-800 border-orange-200",     label: "Risiko Tinggi",   dot: "bg-orange-500"  },
    CRITICAL: { color: "bg-red-100 text-red-800 border-red-200",              label: "Risiko Kritis",   dot: "bg-red-500"     },
  };
  const c = config[level] ?? config.HIGH;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${c.color}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { color: string; label: string }> = {
    DRAFT:     { color: "bg-slate-100 text-slate-600 border-slate-200",       label: "Draft"      },
    ACTIVE:    { color: "bg-blue-100 text-blue-700 border-blue-200",          label: "Aktif"      },
    COMPLETED: { color: "bg-emerald-100 text-emerald-700 border-emerald-200", label: "Selesai"    },
    CANCELLED: { color: "bg-red-100 text-red-700 border-red-200",             label: "Dibatalkan" },
  };
  const c = config[status] ?? config.ACTIVE;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${c.color}`}>
      {c.label}
    </span>
  );
}

function WorkerStatusDot({ status }: { status: string }) {
  const config: Record<string, { color: string; label: string }> = {
    HIJAU: { color: "bg-emerald-500", label: "Fit" },
    KUNING: { color: "bg-amber-400",  label: "Perhatian" },
    MERAH:  { color: "bg-red-500",    label: "Tidak Fit" },
  };
  const c = config[status] ?? config.HIJAU;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
      <span className={`h-2 w-2 rounded-full ${c.color}`} />
      {c.label}
    </span>
  );
}

function ScoreBar({ score }: { score: number }) {
  const pct = Math.min(100, Math.max(0, score));
  const color = pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-amber-400" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 rounded-full bg-slate-200">
        <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-bold text-slate-600">{score}</span>
    </div>
  );
}

export default async function WorkerTaskPage({
  params,
}: {
  params: Promise<{ allocationId: string }>;
}) {
  const resolvedParams = await params;
  const id = Number(resolvedParams.allocationId);

  if (isNaN(id)) {
    return (
      <main className="mx-auto min-h-screen max-w-md bg-slate-50 px-4 py-12 text-center">
        <div className="rounded-3xl bg-white border p-6 shadow-sm">
          <AlertTriangle className="h-10 w-10 text-red-500 mx-auto" />
          <h1 className="mt-4 text-lg font-bold">ID Penugasan Tidak Valid</h1>
          <p className="mt-2 text-sm text-slate-500">
            ID yang diberikan harus berupa angka.
          </p>
        </div>
      </main>
    );
  }

  // Fetch TaskAllocation with full relations
  let allocation = await prisma.taskAllocation.findUnique({
    where: { id },
    include: {
      worker: true,
      workOrder: {
        include: {
          documents: { include: { document: true } },
          allocations: { include: { worker: true, signoffs: true } },
        },
      },
    },
  });

  // Fallback: check if id is Worker ID
  if (!allocation) {
    allocation = await prisma.taskAllocation.findFirst({
      where: { workerId: id },
      include: {
        worker: true,
        workOrder: {
          include: {
            documents: { include: { document: true } },
            allocations: { include: { worker: true, signoffs: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  if (!allocation) {
    return (
      <main className="mx-auto min-h-screen max-w-md bg-slate-50 px-4 py-12 text-center">
        <div className="rounded-3xl bg-white border p-6 shadow-sm">
          <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto" />
          <h1 className="mt-4 text-lg font-bold">Tidak Ada Penugasan</h1>
          <p className="mt-2 text-sm text-slate-500">
            Pekerja tidak memiliki penugasan Work Order aktif saat ini.
          </p>
        </div>
      </main>
    );
  }

  const { worker, workOrder } = allocation;
  const docs = workOrder.documents.map((d) => ({
    id: d.document.id,
    type: d.document.docType as "SOP" | "JSA",
    title: d.document.title,
    revisionNo: d.document.revisionNo || "N/A",
    content: d.document.content,
  }));

  // Fetch sign-offs for this allocation
  const signoffs = await prisma.workerSignoff.findMany({
    where: { allocationId: allocation.id },
  });

  const initialReadIds = signoffs.filter((s) => s.hasRead).map((s) => s.documentId);
  const initiallySigned = signoffs.length > 0 && signoffs.every((s) => s.signedAt !== null);

  // Compute team progress
  const allTeam = workOrder.allocations;
  const totalDocs = docs.length;

  // Team members excluding self
  const teammates = allTeam.filter((a) => a.workerId !== worker.id);

  // Signoff progress per teammate
  const teammateProgress = teammates.map((a) => {
    const signed = a.signoffs.filter((s) => s.signedAt !== null).length;
    return { ...a, signedCount: signed, total: totalDocs };
  });

  // Overall team completion
  const teamFullySigned = allTeam.every(
    (a) => a.signoffs.length > 0 && a.signoffs.every((s) => s.signedAt !== null)
  );

  // Personal progress
  const mySignedCount = signoffs.filter((s) => s.signedAt !== null).length;

  // Created / sent timestamps
  const createdAt = new Date(workOrder.createdAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const sentAt = workOrder.sentAt
    ? new Date(workOrder.sentAt).toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <main className="mx-auto min-h-screen max-w-md bg-slate-50 pb-12">

      {/* ── Hero Header ── */}
      <div className="bg-slate-950 px-5 pt-8 pb-6 text-white">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
          SkillSync · Work Order
        </p>
        <h1 className="mt-2 text-2xl font-extrabold leading-tight">
          {workOrder.taskName}
        </h1>

        {/* Badges */}
        <div className="mt-3 flex flex-wrap gap-2">
          <RiskBadge level={workOrder.riskLevel} />
          <StatusBadge status={workOrder.status} />
        </div>

        {/* Key Info Grid */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="flex items-start gap-2 text-sm text-slate-300">
            <Hash className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
            <div>
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Nomor WO</p>
              <p className="font-semibold text-white">{workOrder.woNumber}</p>
            </div>
          </div>
          <div className="flex items-start gap-2 text-sm text-slate-300">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
            <div>
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Lokasi</p>
              <p className="font-semibold text-white">{workOrder.assetLocation}</p>
            </div>
          </div>
          <div className="flex items-start gap-2 text-sm text-slate-300">
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
            <div>
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Dibuat</p>
              <p className="font-semibold text-white">{createdAt}</p>
            </div>
          </div>
          <div className="flex items-start gap-2 text-sm text-slate-300">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
            <div>
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Dikirim</p>
              <p className="font-semibold text-white">{sentAt ?? "Belum dikirim"}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 px-4 pt-4">

        {/* ── Identitas Pekerja ── */}
        <section className="rounded-2xl border bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <UserRound className="h-4 w-4 text-slate-400" />
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Identitas Pekerja</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-lg font-extrabold text-slate-700">
              {worker.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-900 truncate">{worker.fullName}</p>
              <p className="text-sm text-slate-500 truncate">{worker.position}</p>
              <div className="mt-1">
                <WorkerStatusDot status={worker.status} />
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[10px] uppercase text-slate-400">Role</p>
              <span className="text-xs font-bold text-slate-700 uppercase">{allocation.teamRole}</span>
            </div>
          </div>

          {/* Competency Score */}
          <div className="mt-4 border-t pt-3">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Star className="h-3 w-3" />
                <span>Skor Kompetensi</span>
              </div>
              <span className="text-xs text-slate-400">dari 100</span>
            </div>
            <ScoreBar score={worker.competencyScore} />
          </div>
        </section>

        {/* ── Progress Sign-off Pribadi ── */}
        <section className="rounded-2xl border bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <BadgeCheck className="h-4 w-4 text-slate-400" />
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Progress Kepatuhan Saya</p>
          </div>

          {/* Progress bar */}
          <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
            <span>{initiallySigned ? "Semua dokumen ditandatangani" : `${initialReadIds.length} dari ${totalDocs} dokumen dibaca`}</span>
            <span className="font-bold text-slate-700">
              {initiallySigned ? `${totalDocs}/${totalDocs}` : `${initialReadIds.length}/${totalDocs}`}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100">
            <div
              className="h-2 rounded-full bg-emerald-500 transition-all"
              style={{ width: `${totalDocs > 0 ? (initiallySigned ? 100 : (initialReadIds.length / totalDocs) * 100) : 0}%` }}
            />
          </div>

          {/* Steps */}
          <div className="mt-4 space-y-2">
            {docs.map((doc, i) => {
              const isRead = initialReadIds.includes(doc.id);
              return (
                <div key={doc.id} className="flex items-center gap-3">
                  {isRead ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm truncate ${isRead ? "text-slate-700" : "text-slate-400"}`}>
                      {doc.title}
                    </p>
                    <p className="text-[10px] text-slate-400">{doc.type} · Rev. {doc.revisionNo}</p>
                  </div>
                  {isRead && (
                    <span className="text-[10px] font-semibold text-emerald-600">Sudah dibaca</span>
                  )}
                </div>
              );
            })}
            <div className="flex items-center gap-3">
              {initiallySigned ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-slate-300" />
              )}
              <p className={`text-sm ${initiallySigned ? "text-slate-700" : "text-slate-400"}`}>
                Digital Handshake
              </p>
              {initiallySigned && (
                <span className="ml-auto text-[10px] font-semibold text-emerald-600">Tersimpan</span>
              )}
            </div>
          </div>
        </section>

        {/* ── Tim Kerja ── */}
        {allTeam.length > 0 && (
          <section className="rounded-2xl border bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Users className="h-4 w-4 text-slate-400" />
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Tim Kerja ({allTeam.length} orang)
              </p>
              {teamFullySigned && (
                <span className="ml-auto text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                  Tim Siap
                </span>
              )}
            </div>
            <div className="space-y-3">
              {allTeam.map((a) => {
                const isSelf = a.workerId === worker.id;
                const signed = a.signoffs.filter((s) => s.signedAt !== null).length;
                const pct = totalDocs > 0 ? (signed / totalDocs) * 100 : 0;
                return (
                  <div
                    key={a.id}
                    className={`rounded-xl p-3 ${isSelf ? "bg-slate-50 border border-slate-200" : "bg-white border border-slate-100"}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-extrabold text-slate-600">
                        {a.worker.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold text-slate-800 truncate">{a.worker.fullName}</p>
                          {isSelf && (
                            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-100 rounded-full px-1.5">
                              Saya
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className="text-[10px] text-slate-400 truncate">{a.worker.position}</p>
                          <span className="text-[10px] font-semibold uppercase text-slate-500">· {a.teamRole}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-slate-700">{signed}/{totalDocs}</p>
                        <p className="text-[10px] text-slate-400">sign-off</p>
                      </div>
                    </div>
                    {/* Progress mini bar */}
                    <div className="mt-2 h-1 w-full rounded-full bg-slate-200">
                      <div
                        className="h-1 rounded-full bg-emerald-400 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <WorkerStatusDot status={a.worker.status} />
                      <span className="text-[10px] text-slate-400">Kompetensi: {a.worker.competencyScore}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Dokumen K3 ── */}
        <section className="rounded-2xl border bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <FileText className="h-4 w-4 text-slate-400" />
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Dokumen K3 Terlampir</p>
          </div>
          <p className="text-xs text-slate-400 mb-3">
            {docs.length} dokumen wajib dibaca dan dikonfirmasi sebelum Digital Handshake.
          </p>
          <div className="space-y-2">
            {docs.map((doc) => (
              <div key={doc.id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                <span className={`text-[10px] font-extrabold rounded px-1.5 py-0.5 ${doc.type === "SOP" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}`}>
                  {doc.type}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{doc.title}</p>
                  <p className="text-[10px] text-slate-400">Rev. {doc.revisionNo}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Instruksi ── */}
        <section className="rounded-2xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-800 shadow-sm">
          <div className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold text-amber-900">Instruksi Wajib K3</p>
              <p className="mt-1 text-xs leading-relaxed">
                Sebelum mulai bekerja, baca dan pahami seluruh SOP serta JSA yang dilampirkan. 
                Scroll hingga akhir setiap dokumen, konfirmasi pembacaan, lalu lakukan 
                <strong> Digital Handshake</strong> sebagai bukti kepatuhan K3 Anda. 
                Tanda tangan digital ini tercatat dalam sistem audit log SkillSync.
              </p>
            </div>
          </div>
        </section>

        {/* ── Document Interlock ── */}
        <div>
          <div className="flex items-center gap-2 mb-3 px-1">
            <ClipboardList className="h-4 w-4 text-slate-400" />
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Baca & Tanda Tangan Dokumen</p>
          </div>
          <DocumentInterlock
            documents={docs}
            allocationId={allocation.id}
            initialReadIds={initialReadIds}
            initiallySigned={initiallySigned}
          />
        </div>

      </div>
    </main>
  );
}
