"use client";

import { useMemo, useState } from "react";
import type { SafetyDocument } from "@/lib/types";
import { CheckCircle2, Lock, ArrowDown } from "lucide-react";

interface DocumentInterlockProps {
  documents: SafetyDocument[];
  allocationId: number;
  initialReadIds?: number[];
  initiallySigned?: boolean;
}

export function DocumentInterlock({
  documents,
  allocationId,
  initialReadIds = [],
  initiallySigned = false
}: DocumentInterlockProps) {
  const [readIds, setReadIds] = useState<number[]>(initialReadIds);
  const [scrolledDocIds, setScrolledDocIds] = useState<number[]>(initialReadIds);
  const [signed, setSigned] = useState(initiallySigned);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const allRead = useMemo(
    () => documents.every((doc) => readIds.includes(doc.id)),
    [documents, readIds]
  );

  function markRead(id: number) {
    setReadIds((current) => Array.from(new Set([...current, id])));
  }

  function handleScroll(id: number, e: React.UIEvent<HTMLDivElement>) {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    // 10px buffer to handle fractional pixel zoom levels on mobile browsers
    if (scrollHeight - scrollTop - clientHeight < 10) {
      setScrolledDocIds((current) => Array.from(new Set([...current, id])));
    }
  }

  async function handleHandshake() {
    if (!allRead || signed || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      // POST sign-off for each document in parallel
      const requests = documents.map((doc) =>
        fetch("/api/signoff", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            allocationId,
            documentId: doc.id
          })
        })
      );

      const responses = await Promise.all(requests);
      
      // Verify all requests succeeded
      for (const res of responses) {
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || "Gagal memproses Digital Handshake.");
        }
      }

      setSigned(true);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Gagal menyimpan sign-off. Periksa koneksi jaringan Anda.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {errorMsg}
        </div>
      )}

      {documents.map((doc) => {
        const isRead = readIds.includes(doc.id);
        const isScrolled = scrolledDocIds.includes(doc.id);
        
        return (
          <section key={doc.id} className="rounded-2xl border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">{doc.type}</p>
                <h2 className="font-semibold text-slate-900">{doc.title}</h2>
              </div>
              {isRead ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <Lock className="h-5 w-5 text-slate-400" />
              )}
            </div>
            
            {/* Scrollable Container with Scroll Event & Auto-scrollbar Detector */}
            <div
              ref={(el) => {
                if (el && el.scrollHeight <= el.clientHeight) {
                  if (!scrolledDocIds.includes(doc.id)) {
                    setScrolledDocIds((current) => Array.from(new Set([...current, doc.id])));
                  }
                }
              }}
              onScroll={(e) => handleScroll(doc.id, e)}
              className="mt-4 max-h-36 overflow-y-auto rounded-xl bg-slate-50 p-3 text-sm text-slate-700 border border-slate-200"
            >
              <p>{doc.content}</p>
              <p className="mt-3 text-xs text-slate-400 italic leading-relaxed">
                Prosedur K3 ini wajib dipahami. Pastikan Anda mengidentifikasi potensi bahaya di area kerja Anda sebelum bertanda tangan.
              </p>
            </div>
            
            {/* Dynamic scroll verification button */}
            <button
              onClick={() => markRead(doc.id)}
              disabled={isRead || !isScrolled || signed}
              className={`mt-4 w-full rounded-xl border px-4 py-2 text-sm font-semibold btn-premium flex items-center justify-center gap-2 ${
                isRead
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 cursor-not-allowed"
                  : !isScrolled
                  ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                  : "bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-950 border-slate-300 shadow-sm"
              }`}
            >
              {isRead ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Sudah dibaca sampai akhir</span>
                </>
              ) : !isScrolled ? (
                <>
                  <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
                  <span>Scroll ke bawah untuk membaca</span>
                </>
              ) : (
                <span>Tandai sudah dibaca</span>
              )}
            </button>
          </section>
        );
      })}

      <button
        disabled={!allRead || signed || isSubmitting}
        onClick={handleHandshake}
        className="w-full rounded-2xl bg-slate-950 px-5 py-4 font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300 btn-premium"
      >
        {signed
          ? "Digital Handshake Tersimpan"
          : isSubmitting
          ? "Menyimpan..."
          : allRead
          ? "Konfirmasi Handshake"
          : "Digital Handshake Terkunci"}
      </button>

      {signed && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          Sign-off berhasil disimpan. Kepatuhan K3 Anda telah terdaftar dalam sistem audit log SmartAssign.
        </div>
      )}
    </div>
  );
}
