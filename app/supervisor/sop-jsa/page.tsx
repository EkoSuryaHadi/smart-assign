import prisma from "@/lib/prisma";
import Link from "next/link";
import { FileText, ArrowLeft, BookOpen, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SupervisorDocumentsPage() {
  const documents = await prisma.safetyDocument.findMany({
    where: { isActive: true },
    include: {
      signoffs: true
    },
    orderBy: { createdAt: "desc" }
  });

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
          <h1 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight flex items-center gap-3">
            <FileText className="h-8 w-8 text-[var(--accent-primary)]" />
            Dokumen SOP & JSA
          </h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">Registri dokumen instruksi kerja standar (SOP) dan analisis keselamatan tugas (JSA)</p>
        </div>
      </div>

      {/* Grid of Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {documents.map((doc) => {
          const totalSigned = doc.signoffs.filter(s => s.hasRead).length;

          return (
            <div key={doc.id} className="glass rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 p-2.5 rounded-xl text-[var(--accent-primary)]">
                      <BookOpen className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-[var(--text-primary)] text-base leading-tight">{doc.title}</h3>
                      <p className="text-xs text-[var(--text-muted)] font-bold mt-1 uppercase tracking-wide">
                        No. Revisi: {doc.revisionNo || "REV-00"}
                      </p>
                    </div>
                  </div>
                  <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                    doc.docType === "SOP"
                      ? "bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20 text-[var(--accent-primary)]"
                      : "bg-purple-500/10 border-purple-500/20 text-purple-600"
                  }`}>
                    {doc.docType}
                  </span>
                </div>

                <div className="bg-white/[0.03] border border-[var(--glass-border)] rounded-xl p-4 mb-4">
                  <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">Isi Prosedur Utama</h4>
                  <p className="text-xs text-[var(--text-secondary)] font-medium leading-relaxed whitespace-pre-line">
                    {doc.content.substring(0, 300)}...
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--glass-border)] flex items-center justify-between text-xs font-bold">
                <span className="text-[var(--text-muted)] flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  Dibuat: {new Date(doc.createdAt).toLocaleDateString("id-ID")}
                </span>
                <span className="text-[var(--accent-success)] bg-[var(--accent-success)]/10 border border-[var(--accent-success)]/20 px-2.5 py-0.5 rounded-md">
                  Signed-off: {totalSigned} Pekerja
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
