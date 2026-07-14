"use client";

import { useState } from "react";
import type { Worker } from "@/lib/types";
import { ShieldCheck, User, Users, Lock, ChevronRight, AlertCircle } from "lucide-react";

interface LoginClientProps {
  workers: Worker[];
}

export default function LoginClient({ workers }: LoginClientProps) {
  const [tab, setTab] = useState<"ADMIN" | "WORKER">("ADMIN");
  
  // Admin Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Worker Form State
  const [selectedWorkerId, setSelectedWorkerId] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick Login Helper
  async function handleQuickLogin(roleEmail: string) {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loginType: "ADMIN",
          email: roleEmail,
          password: "password123"
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal login.");
      
      window.location.href = data.redirectTo || "/supervisor";
    } catch (err: any) {
      setErrorMsg(err.message);
      setIsLoading(false);
    }
  }

  // Submit Handler
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const payload =
        tab === "WORKER"
          ? { loginType: "WORKER", workerId: selectedWorkerId }
          : { loginType: "ADMIN", email, password };

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal masuk.");

      window.location.href = data.redirectTo;
    } catch (err: any) {
      setErrorMsg(err.message);
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4 py-12 text-slate-100">
      <div className="w-full max-w-md space-y-8 rounded-3xl border border-slate-800 bg-slate-950 p-8 shadow-2xl">
        {/* Brand Header */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 overflow-hidden rounded-2xl bg-white flex items-center justify-center shadow-lg">
            <img src="/logo.jpg" alt="SkillSync Icon" className="w-[140%] max-w-none h-[140%] -translate-y-[12%] object-contain" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-white">SkillSync</h2>
          <p className="mt-2 text-sm text-slate-450">Sistem Autentikasi Kepatuhan & Penugasan K3</p>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-900 p-1">
          <button
            onClick={() => {
              setTab("ADMIN");
              setErrorMsg(null);
            }}
            className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold btn-premium ${
              tab === "ADMIN" ? "bg-slate-800 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Lock className="h-4 w-4" /> Admin Portal
          </button>
          <button
            onClick={() => {
              setTab("WORKER");
              setErrorMsg(null);
            }}
            className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold btn-premium ${
              tab === "WORKER" ? "bg-slate-800 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Users className="h-4 w-4" /> Pekerja Lapangan
          </button>
        </div>

        {/* Error Message */}
        {errorMsg && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Admin Tab View */}
        {tab === "ADMIN" && (
          <div className="space-y-6">
            {/* Quick Demo Login Grid */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Quick Demo Switcher
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  ["Supervisor", "supervisor@smartassign.com", "bg-sky-500/10 text-sky-400 border-sky-500/20"],
                  ["HSE Officer", "hse@smartassign.com", "bg-rose-500/10 text-rose-400 border-rose-500/20"],
                  ["Manager", "manager@smartassign.com", "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"],
                  ["Auditor", "auditor@smartassign.com", "bg-amber-500/10 text-amber-400 border-amber-500/20"]
                ].map(([label, emailStr, classes]) => (
                  <button
                    key={label}
                    onClick={() => handleQuickLogin(emailStr)}
                    disabled={isLoading}
                    className={`flex items-center justify-between rounded-xl border p-2.5 hover:bg-slate-900 btn-premium ${classes}`}
                  >
                    <span>{label}</span>
                    <ChevronRight className="h-3 w-3" />
                  </button>
                ))}
              </div>
            </div>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="flex-shrink mx-4 text-slate-500 text-xs font-bold">ATAU LOGIN MANUAL</span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>

            {/* Manual Admin Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400">Email Address</label>
                <div className="relative mt-2">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="nama@perusahaan.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400">Password</label>
                <div className="relative mt-2">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 rounded-xl bg-emerald-500 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 btn-premium"
              >
                {isLoading ? "Mengautentikasi..." : "Masuk ke Dashboard"}
              </button>
            </form>
          </div>
        )}

        {/* Worker Tab View */}
        {tab === "WORKER" && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400">Pilih Nama Pekerja</label>
              <p className="text-xs text-slate-500 mt-1 mb-2.5">
                Pilih pekerja dari daftar untuk mensimulasikan login di lapangan.
              </p>
              <select
                required
                value={selectedWorkerId}
                onChange={(e) => setSelectedWorkerId(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="">-- Pilih Pekerja --</option>
                {workers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.fullName} — {w.position}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={isLoading || !selectedWorkerId}
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 btn-premium"
            >
              {isLoading ? "Memuat Sesi Pekerja..." : "Masuk Sebagai Pekerja"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
