"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Shield, Lock, User, Smartphone, LogIn } from "lucide-react";
import { StatusDot } from "@/components/ui/industrial";

type TabMode = "supervisor" | "worker";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<TabMode>("supervisor");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const body = mode === "supervisor" ? { email, password } : { phone, pin };
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Akses ditolak"); setLoading(false); return; }
      if (data.token) {
        localStorage.setItem("sa_token", data.token);
        localStorage.setItem("sa_user", JSON.stringify(data.user));
      }
      router.push(data.redirect || "/supervisor");
    } catch {
      setError("Koneksi gagal — periksa jaringan");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "var(--glass-bg-deep)" }}>
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse at 50% 0%, var(--accent-primary-glow), transparent 60%), radial-gradient(ellipse at 80% 100%, var(--accent-safety-glow), transparent 50%)"
      }} />

      {/* Glass card */}
      <div className="glass-lg w-full max-w-md p-8 relative z-10 animate-in">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[var(--accent-primary)] text-white mb-4 shadow-lg shadow-[var(--accent-primary-glow)]">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">
            Smart<span className="text-[var(--accent-primary)]">Assign</span>
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Competency-Based Work Authorization
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex glass-sm rounded-xl p-0.5 mb-6">
          <button
            type="button"
            onClick={() => { setMode("supervisor"); setError(""); }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              mode === "supervisor"
                ? "bg-[var(--accent-primary)] text-white shadow-md"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <User className="w-4 h-4" /> Supervisor
          </button>
          <button
            type="button"
            onClick={() => { setMode("worker"); setError(""); }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              mode === "worker"
                ? "bg-[var(--accent-primary)] text-white shadow-md"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Smartphone className="w-4 h-4" /> Worker
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "supervisor" ? (
            <>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">Email</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@smartassign.id" className="input-glass" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">Password</label>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" className="input-glass" />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">No. HP</label>
                <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812-3456-7890" className="input-glass" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">PIN / NIK</label>
                <input type="password" required value={pin} onChange={(e) => setPin(e.target.value)}
                  placeholder="••••" className="input-glass" />
              </div>
            </>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-[var(--accent-danger)]/10 border border-[var(--accent-danger)]/20 text-sm text-[var(--accent-danger)] font-medium">
              <Lock className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="glass-btn-primary w-full py-3 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50">
            {loading ? (
              <span className="anim-pulse">Authenticating...</span>
            ) : (
              <><LogIn className="w-4 h-4" /> Sign In</>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--text-muted)] mt-6">
          SmartAssign v2 · Build 2026.07.16
        </p>
      </div>
    </div>
  );
}
