"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ClipboardCheck,
  FileSearch,
  ArrowRight,
  Terminal,
  Database,
  Cpu,
  Layers,
  Sparkles,
  Users,
  CheckCircle,
  AlertTriangle,
  Zap,
  Lock,
  ChevronRight,
  RefreshCw
} from "lucide-react";

export default function HomePage() {
  const [loadingRole, setLoadingRole] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleInstantLogin(roleKey: string, payload: any) {
    setLoadingRole(roleKey);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal masuk.");
      }

      // Redirect immediately to the dashboard
      window.location.href = data.redirectTo;
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat masuk ke sistem.");
      setLoadingRole(null);
    }
  }

  const demoRoles = [
    {
      id: "supervisor",
      title: "Supervisor Lapangan",
      name: "Dian Supervisor",
      email: "supervisor@smartassign.com",
      colorClass: "from-sky-500/20 to-blue-600/10 text-sky-600 dark:text-sky-400 border-sky-500/20 hover:border-sky-500/50",
      icon: Users,
      badge: "Create & Assign WO",
      scenario: "Membuat Work Order, menguji Smart Pairing Engine, menugaskan kru, dan memvalidasi kecocokan kompetensi.",
      payload: { loginType: "ADMIN", email: "supervisor@smartassign.com", password: "password123" }
    },
    {
      id: "worker-mentor",
      title: "Pekerja Lapangan (Mentor)",
      name: "Andi Pratama",
      email: "Worker ID: 1 (Sr. Mechanic)",
      colorClass: "from-indigo-500/20 to-violet-600/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20 hover:border-indigo-500/50",
      icon: ClipboardCheck,
      badge: "SOP & JSA Handshake",
      scenario: "Simulasi mobile document interlock. Membaca JSA/SOP K3, dan menandatangani digital sign-off.",
      payload: { loginType: "WORKER", workerId: 1 }
    },
    {
      id: "worker-unqualified",
      title: "Pekerja Lapangan (Risiko Tinggi)",
      name: "Budi Santoso",
      email: "Worker ID: 2 (Status Merah)",
      colorClass: "from-rose-500/20 to-red-600/10 text-rose-600 dark:text-rose-400 border-rose-500/20 hover:border-rose-500/50",
      icon: AlertTriangle,
      badge: "Failed Pairing Match",
      scenario: "Simulasi alur proteksi. Menguji sistem pencegahan penugasan akibat kompetensi di bawah rata-rata (44%).",
      payload: { loginType: "WORKER", workerId: 2 }
    },
    {
      id: "hse",
      title: "HSE Compliance Officer",
      name: "Rian HSE Officer",
      email: "hse@smartassign.com",
      colorClass: "from-emerald-500/20 to-teal-600/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:border-emerald-500/50",
      icon: ShieldCheck,
      badge: "Incident & Evidence Room",
      scenario: "Menginvestigasi near-miss, melihat snapshot penugasan anti-tamper, dan merumuskan Root Cause (RCA).",
      payload: { loginType: "ADMIN", email: "hse@smartassign.com", password: "password123" }
    },
    {
      id: "auditor",
      title: "Auditor K3 & Manager",
      name: "Santi Auditor / Hendra",
      email: "auditor@smartassign.com",
      colorClass: "from-amber-500/20 to-orange-600/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:border-amber-500/50",
      icon: FileSearch,
      badge: "Compliance Audit Trail",
      scenario: "Mengecek log audit digital, visualisasi statistik kepatuhan, tren insiden, komposisi risiko pekerja, dan progres tindakan korektif lewat dashboard manajemen bersidebar.",
      payload: { loginType: "ADMIN", email: "auditor@smartassign.com", password: "password123" }
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-300 relative overflow-hidden font-sans">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-gradient-to-tr from-emerald-500/10 to-indigo-500/5 blur-[120px] rounded-full -z-10" />
      <div className="absolute bottom-[20%] right-[-10%] w-[45%] h-[45%] bg-gradient-to-br from-indigo-500/10 to-purple-500/5 blur-[120px] rounded-full -z-10" />
      <div className="absolute top-[40%] left-[30%] w-[30%] h-[30%] bg-emerald-500/5 blur-[100px] rounded-full -z-10" />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-16 md:py-24 space-y-24 relative z-10">
        
        {/* HERO SECTION */}
        <section className="text-center space-y-8 max-w-4xl mx-auto pt-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold tracking-wider uppercase">
            <Sparkles className="h-3.5 w-3.5 animate-pulse text-emerald-400" />
            <span>K3 Compliance Engine & Smart Assignment</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Alokasi Pekerja Lapangan Berbasis Kepatuhan{" "}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent">
              Zero Accident
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Kurangi risiko kecelakaan kerja di industri berisiko tinggi (Oil & Gas, EPC, Konstruksi) dengan alokasi pekerja berbasis kecocokan kompetensi otomatis, digital document interlock, dan audit trail bukti fisik yang anti-tamper.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <a
              href="#demo-roles"
              className="px-8 py-3.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm hover:bg-emerald-400 shadow-lg shadow-emerald-500/15 transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              <span>Uji Coba Portal Demo</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/login"
              className="px-8 py-3.5 rounded-xl border border-slate-800 bg-slate-900/60 backdrop-blur text-slate-300 font-extrabold text-sm hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-2"
            >
              <Lock className="h-4 w-4 text-slate-400" />
              <span>Login Manual</span>
            </Link>
          </div>
        </section>

        {/* PILLARS & FEATURES SECTION */}
        <section className="space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Tiga Pilar Keandalan SkillSync
            </h2>
            <p className="text-sm text-slate-400 max-w-lg mx-auto">
              Bagaimana SkillSync memproteksi keselamatan pekerja dan integritas dokumen K3.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Pillar 1 */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur p-6 hover:border-emerald-500/30 transition-all group hover:-translate-y-1">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 mb-6 group-hover:scale-110 transition-transform">
                <Cpu className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-3">1. Smart Pairing Engine</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Mengevaluasi secara real-time sertifikat kompetensi pekerja, status safety saat ini (Merah/Kuning/Hijau), serta memetakan peran Supervisor vs Pelaksana secara otomatis saat Work Order dibuat.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-bold text-emerald-400">
                <span>Mencegah Human Error</span>
                <CheckCircle className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* Pillar 2 */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur p-6 hover:border-indigo-500/30 transition-all group hover:-translate-y-1">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
                <ClipboardCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-3">2. JSA & SOP Document Interlock</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Pekerja tidak bisa melakukan penandatanganan kerja (handshake) sebelum membaca JSA/SOP K3 di mobile app. Memastikan transfer pengetahuan keselamatan benar-benar terjadi sebelum masuk area berisiko.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-bold text-indigo-400">
                <span>Handshake Digital Valid</span>
                <CheckCircle className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* Pillar 3 */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur p-6 hover:border-amber-500/30 transition-all group hover:-translate-y-1">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 mb-6 group-hover:scale-110 transition-transform">
                <FileSearch className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-3">3. Anti-Tamper Audit Trail</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Menyimpan snapshot alokasi tim, status kompetensi awal, durasi membaca dokumen, alamat IP, dan fingerprint perangkat pekerja. Menghadirkan transparansi penuh saat audit K3 maupun investigasi insiden.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-bold text-amber-400">
                <span>Integritas Data 100%</span>
                <CheckCircle className="h-3.5 w-3.5" />
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE DEMO ROLE ACCESS */}
        <section id="demo-roles" className="space-y-12 scroll-mt-24">
          <div className="text-center space-y-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2">
              <Zap className="h-6 w-6 text-amber-400 fill-amber-400/20" />
              <span>Simulasi Uji Coba Multi-Peran</span>
            </h2>
            <p className="text-sm text-slate-400 max-w-xl mx-auto">
              Pilih peran di bawah ini untuk mensimulasikan login secara langsung ke dasbor masing-masing tanpa memasukkan kredensial.
            </p>
          </div>

          {errorMsg && (
            <div className="max-w-md mx-auto flex items-center gap-2.5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <p>{errorMsg}</p>
            </div>
          )}

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {demoRoles.map((role) => {
              const IconComp = role.icon;
              const isCurrentLoading = loadingRole === role.id;
              const anyLoading = loadingRole !== null;

              return (
                <div
                  key={role.id}
                  className={`rounded-2xl border bg-gradient-to-b p-6 flex flex-col justify-between transition-all duration-300 group hover:-translate-y-1 shadow-lg ${role.colorClass}`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded bg-white/5 border border-white/10">
                        {role.badge}
                      </span>
                      <IconComp className="h-5 w-5 opacity-70 group-hover:opacity-100 transition-opacity" />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-white">{role.title}</h3>
                      <p className="text-xs font-semibold text-slate-400 mt-0.5">{role.name}</p>
                      <p className="text-[11px] font-mono text-slate-500 mt-1">{role.email}</p>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed border-t border-slate-800/80 pt-3">
                      <strong className="text-white block text-[10px] uppercase tracking-wider mb-1">Skenario Tes:</strong>
                      {role.scenario}
                    </p>
                  </div>

                  <div className="mt-6 pt-2">
                    <button
                      onClick={() => handleInstantLogin(role.id, role.payload)}
                      disabled={anyLoading}
                      className="w-full py-2.5 rounded-xl bg-white text-slate-950 font-bold text-xs hover:bg-slate-100 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 shadow"
                    >
                      {isCurrentLoading ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          <span>Masuk...</span>
                        </>
                      ) : (
                        <>
                          <span>Masuk Portal Instan</span>
                          <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* TECHNICAL STACK DIAGRAM SECTION */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900/20 backdrop-blur p-8 md:p-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-2xl rounded-full" />
          
          <div className="grid gap-8 lg:grid-cols-2 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-400 uppercase font-mono">
                <Terminal className="h-3 w-3 text-emerald-400" />
                <span>Security & Architecture</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                Keamanan Data & Integritas Penugasan Lapangan
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                SkillSync MVP mengintegrasikan teknologi modern untuk memastikan kepatuhan K3 dapat diaudit secara sah:
              </p>
              
              <ul className="space-y-3.5 text-xs text-slate-300">
                <li className="flex items-start gap-2.5">
                  <div className="rounded-full p-1 bg-emerald-500/10 text-emerald-400 mt-0.5 shrink-0">
                    <CheckCircle className="h-3 w-3" />
                  </div>
                  <span><strong>HTTP-Only Cookie Sessions:</strong> Pengelolaan sesi aman berbasis Role-Based Access Control (RBAC) terenkripsi.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <div className="rounded-full p-1 bg-emerald-500/10 text-emerald-400 mt-0.5 shrink-0">
                    <CheckCircle className="h-3 w-3" />
                  </div>
                  <span><strong>JSON Snapshot capture:</strong> Menyimpan kondisi keandalan sertifikasi tim sewaktu alokasi dibuat untuk menghindari pemalsuan riwayat kepatuhan di kemudian hari.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <div className="rounded-full p-1 bg-emerald-500/10 text-emerald-400 mt-0.5 shrink-0">
                    <CheckCircle className="h-3 w-3" />
                  </div>
                  <span><strong>Device Footprinting:</strong> Menangkap alamat IP, durasi waktu baca SOP/JSA, dan spesifikasi browser pekerja untuk jaminan otentisitas penandatanganan K3.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-800/80 bg-slate-950 p-6 font-mono text-xs text-slate-400 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-red-500" />
                  <div className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
                  <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
                </div>
                <span className="text-[10px] text-slate-600 font-bold uppercase tracking-wider">compliance-schema.prisma</span>
              </div>
              
              <div className="space-y-1.5 overflow-x-auto text-[11px] leading-relaxed">
                <p className="text-indigo-400">model <span className="text-emerald-400">AssignmentSnapshot</span> &#123;</p>
                <p className="pl-4">id              <span className="text-sky-400">Int</span>      @id @default(autoincrement())</p>
                <p className="pl-4">workOrderId     <span className="text-sky-400">Int</span></p>
                <p className="pl-4">capturedAt      <span className="text-sky-400">DateTime</span> @default(now())</p>
                <p className="pl-4 text-slate-500">// Menyimpan snapshot statis tim saat ditugaskan</p>
                <p className="pl-4">teamSnapshot    <span className="text-sky-400">String</span>   <span className="text-slate-500">{"// JSON representation"}</span></p>
                <p className="pl-4">documentSnapshot <span className="text-sky-400">String</span>  <span className="text-slate-500">{"// JSA & SOP versions"}</span></p>
                <p className="pl-4">pairingResult    <span className="text-sky-400">String</span>   <span className="text-slate-500">{"// PASS / BYPASS / WARNING"}</span></p>
                <p className="text-indigo-400">&#125;</p>
              </div>

              <div className="flex items-center gap-4 text-[10px] border-t border-slate-800 pt-3 text-slate-500">
                <span className="flex items-center gap-1"><Database className="h-3 w-3" /> SQLite DB</span>
                <span className="flex items-center gap-1"><Layers className="h-3 w-3" /> Prisma ORM</span>
                <span className="flex items-center gap-1"><Cpu className="h-3 w-3" /> Next.js 15</span>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950/60 py-8 text-center text-xs text-slate-500 relative z-10">
        <div className="max-w-7xl mx-auto px-6 space-y-3">
          <div className="flex items-center justify-center gap-2">
            <div className="h-4 w-4 overflow-hidden rounded-full bg-white flex items-center justify-center shadow">
              <img src="/logo.jpg" alt="SkillSync Icon" className="w-[140%] max-w-none h-[140%] -translate-y-[12%] object-contain" />
            </div>
            <span className="font-bold text-slate-400 text-sm">SkillSync compliance engine</span>
          </div>
          <p>
            Mendukung Kepatuhan Standar Keselamatan Kerja ISO 45001 & Regulasi SMK3 Kemenaker RI.
          </p>
          <p className="text-[10px] text-slate-600">
            &copy; 2026 SkillSync MVP. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

