"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Building2, ArrowLeft, Check, MapPin, Briefcase } from "lucide-react";

export const dynamic = "force-dynamic";

export default function TambahProjectPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [client, setClient] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Nama proyek wajib diisi.");
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            client: client.trim(),
            location: location.trim()
          })
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Gagal membuat proyek.");
        }

        router.push("/supervisor/projects");
        router.refresh();
      } catch (err: any) {
        setError(err.message || "Terjadi kesalahan.");
      }
    });
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-[var(--text-muted)] mb-1">
          <Link href="/supervisor/projects" className="hover:text-[var(--accent-primary)] transition-colors flex items-center gap-1 text-sm font-semibold">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar Proyek
          </Link>
        </div>
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight flex items-center gap-3">
          <Building2 className="h-8 w-8 text-[var(--accent-primary)]" />
          Tambah Proyek Baru
        </h1>
        <p className="text-[var(--text-muted)] font-medium mt-1">Daftarkan unit operasi atau lokasi proyek baru</p>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="glass rounded-2xl border border-[var(--glass-border)] p-6 space-y-5">
        {error && (
          <div className="bg-[var(--accent-danger)]/10 border border-[var(--accent-danger)]/20 rounded-xl p-3 flex items-start gap-2.5 text-[var(--accent-danger)] text-sm font-medium">
            <span>{error}</span>
          </div>
        )}

        {/* Project Name */}
        <div>
          <label className="block text-sm font-bold text-[var(--text-secondary)] mb-1.5">
            Nama Proyek <span className="text-[var(--accent-danger)]">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: RU III - Balongan"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="glass-input w-full rounded-xl px-4 py-2.5 text-sm font-semibold placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
          />
        </div>

        {/* Client */}
        <div>
          <label className="block text-sm font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1.5">
            <Briefcase className="h-4 w-4 text-[var(--text-muted)]" />
            Klien
          </label>
          <input
            type="text"
            placeholder="Contoh: PT Pertamina (Persero)"
            value={client}
            onChange={(e) => setClient(e.target.value)}
            className="glass-input w-full rounded-xl px-4 py-2.5 text-sm font-semibold placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
          />
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[var(--text-muted)]" />
            Lokasi
          </label>
          <input
            type="text"
            placeholder="Contoh: Indramayu, Jawa Barat"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="glass-input w-full rounded-xl px-4 py-2.5 text-sm font-semibold placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--glass-border)]">
          <Link
            href="/supervisor/projects"
            className="px-5 py-2.5 rounded-xl border border-[var(--glass-border)] text-[var(--text-secondary)] font-bold text-sm hover:bg-white/[0.04] transition-colors"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="glass-btn glass-btn-primary font-bold text-sm px-6 py-2.5 rounded-xl shadow-md transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {isPending ? (
              <>
                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Menyimpan...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Simpan Proyek
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
