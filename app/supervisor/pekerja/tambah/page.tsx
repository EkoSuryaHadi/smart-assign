"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, User, Save, Loader2
} from "lucide-react";
import type { Project } from "@/lib/types";

export const dynamic = "force-dynamic";

const POSITIONS = [
  "Sr. Mechanic",
  "Jr. Mechanic",
  "Technician",
  "Welder",
  "Helper",
  "Electrician",
  "Operator",
  "Rigger"
];

const STATUSES = ["HIJAU", "KUNING", "MERAH"] as const;

export default function TambahPekerjaPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    fullName: "",
    nik: "",
    position: "Technician",
    phone: "",
    site: "",
    competencyScore: 50,
    status: "MERAH" as string,
    joinDate: "",
    projectId: ""
  });

  useEffect(() => {
    fetch("/api/projects", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setProjects(data.data || []))
      .catch(() => {});
  }, []);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.fullName.trim()) errs.fullName = "Nama lengkap wajib diisi";
    if (!form.position) errs.position = "Posisi wajib dipilih";
    if (form.competencyScore < 0 || form.competencyScore > 100) {
      errs.competencyScore = "Skor harus antara 0-100";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/workers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          position: form.position,
          competencyScore: Number(form.competencyScore),
          status: form.status,
          nik: form.nik.trim() || null,
          phone: form.phone.trim() || null,
          site: form.site.trim() || null,
          joinDate: form.joinDate || null,
          projectId: form.projectId ? Number(form.projectId) : null
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Gagal menyimpan pekerja");
      }

      router.push("/supervisor/pekerja");
      router.refresh();
    } catch (err: any) {
      setErrors({ submit: err.message || "Gagal menyimpan pekerja" });
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = (field: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2 text-[var(--text-muted)] mb-1">
        <Link
          href="/supervisor/pekerja"
          className="hover:text-[var(--accent-primary)] transition-colors flex items-center gap-1 text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Pekerja
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight flex items-center gap-3">
          <User className="h-8 w-8 text-[var(--accent-primary)]" />
          Tambah Pekerja Baru
        </h1>
        <p className="text-[var(--text-muted)] font-medium mt-1">
          Daftarkan pekerja baru ke dalam sistem
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="glass-sm rounded-2xl p-6 space-y-5"
      >
        {errors.submit && (
          <div className="bg-[var(--accent-danger)]/10 border border-[var(--accent-danger)]/20 rounded-xl p-3 text-sm font-semibold text-[var(--accent-danger)]">
            {errors.submit}
          </div>
        )}

        {/* Full Name */}
        <div>
          <label className="block text-sm font-extrabold text-[var(--text-secondary)] mb-1.5">
            Nama Lengkap <span className="text-[var(--accent-danger)]">*</span>
          </label>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            placeholder="Masukkan nama lengkap"
            className={`w-full px-4 py-2.5 rounded-xl border text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/30 focus:border-[var(--accent-primary)]/60 transition-all ${
              errors.fullName ? "border-[var(--accent-danger)]/30 bg-[var(--accent-danger)]/5" : "glass-input"
            }`}
          />
          {errors.fullName && (
            <p className="text-xs font-semibold text-[var(--accent-danger)] mt-1">{errors.fullName}</p>
          )}
        </div>

        {/* NIK + Position */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-extrabold text-[var(--text-secondary)] mb-1.5">
              NIK
            </label>
            <input
              type="text"
              value={form.nik}
              onChange={(e) => updateField("nik", e.target.value)}
              placeholder="Nomor Induk Karyawan"
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/30 focus:border-[var(--accent-primary)]/60 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold text-[var(--text-secondary)] mb-1.5">
              Posisi <span className="text-[var(--accent-danger)]">*</span>
            </label>
            <select
              value={form.position}
              onChange={(e) => updateField("position", e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/30 focus:border-[var(--accent-primary)]/60 transition-all"
            >
              {POSITIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Phone + Join Date */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-extrabold text-[var(--text-secondary)] mb-1.5">
              Telepon
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="Nomor telepon"
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/30 focus:border-[var(--accent-primary)]/60 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold text-[var(--text-secondary)] mb-1.5">
              Tanggal Bergabung
            </label>
            <input
              type="date"
              value={form.joinDate}
              onChange={(e) => updateField("joinDate", e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/30 focus:border-[var(--accent-primary)]/60 transition-all"
            />
          </div>
        </div>

        {/* Site + Project */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-extrabold text-[var(--text-secondary)] mb-1.5">
              Site
            </label>
            <input
              type="text"
              value={form.site}
              onChange={(e) => updateField("site", e.target.value)}
              placeholder="Nama site/lokasi"
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/30 focus:border-[var(--accent-primary)]/60 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold text-[var(--text-secondary)] mb-1.5">
              Project
            </label>
            <select
              value={form.projectId}
              onChange={(e) => updateField("projectId", e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/30 focus:border-[var(--accent-primary)]/60 transition-all"
            >
              <option value="">-- Pilih Project --</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Competency Score + Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-extrabold text-[var(--text-secondary)] mb-1.5">
              Skor Kompetensi (0-100)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={form.competencyScore}
                onChange={(e) => updateField("competencyScore", Number(e.target.value))}
                className="flex-1 accent-[var(--accent-primary)]"
              />
              <span className="text-sm font-extrabold text-[var(--text-primary)] w-10 text-right">
                {form.competencyScore}%
              </span>
            </div>
            {errors.competencyScore && (
              <p className="text-xs font-semibold text-[var(--accent-danger)] mt-1">{errors.competencyScore}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-extrabold text-[var(--text-secondary)] mb-1.5">
              Status <span className="text-[var(--accent-danger)]">*</span>
            </label>
            <div className="flex gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => updateField("status", s)}
                  className={`flex-1 px-3 py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${
                    form.status === s
                      ? s === "HIJAU"
                        ? "border-[var(--accent-success)] bg-[var(--accent-success)]/10 text-[var(--accent-success)]"
                        : s === "KUNING"
                        ? "border-[var(--accent-warning)] bg-[var(--accent-warning)]/10 text-[var(--accent-warning)]"
                        : "border-[var(--accent-danger)] bg-[var(--accent-danger)]/10 text-[var(--accent-danger)]"
                      : "border-[var(--glass-border)] bg-white/[0.02] text-[var(--text-muted)] hover:border-[var(--text-muted)]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--glass-border)]">
          <Link
            href="/supervisor/pekerja"
            className="px-5 py-2.5 rounded-xl border border-[var(--glass-border)] text-sm font-bold text-[var(--text-muted)] hover:bg-white/[0.04] transition-colors"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="glass-btn glass-btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {submitting ? "Menyimpan..." : "Simpan Pekerja"}
          </button>
        </div>
      </form>
    </div>
  );
}
