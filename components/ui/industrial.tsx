"use client";

import React from "react";
import {
  Shield, AlertTriangle, Wrench, Gauge, Activity, User, ChevronRight,
  Clock, CheckCircle2, XCircle, Lock, Terminal, Cpu, Plus, type LucideIcon,
} from "lucide-react";

// ──────────────────────────────────────────────
// Status Dot (glass)
// ──────────────────────────────────────────────
export function StatusDot({ status, size = "sm" }: { status: "green" | "amber" | "red"; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "w-2 h-2", md: "w-3 h-3", lg: "w-4 h-4" };
  return <span className={`status-dot status-dot-${status} ${sizes[size]}`} />;
}

// ──────────────────────────────────────────────
// Glass Panel
// ──────────────────────────────────────────────
export function Panel({
  title, icon, children, className = "",
}: { title?: string; icon?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`glass-panel ${className}`}>
      {title && (
        <div className="glass-panel-header">
          {icon}
          {title}
        </div>
      )}
      {children}
    </div>
  );
}

// ──────────────────────────────────────────────
// Metric Card (glass)
// ──────────────────────────────────────────────
export function MetricCard({
  label, value, sub, status, icon,
}: { label: string; value: string | number; sub?: string; status?: "green" | "amber" | "red"; icon?: React.ReactNode }) {
  return (
    <div className="glass-metric card-premium">
      <div className="flex items-start justify-between">
        <div>
          <div className="metric-value">
            {value}
          </div>
          <div className="metric-label">{label}</div>
          {sub && <div className="text-xs text-[var(--text-muted)] mt-1">{sub}</div>}
        </div>
        {icon && <div className="text-[var(--text-muted)]">{icon}</div>}
      </div>
      {status && (
        <div className="mt-3 flex items-center gap-1.5">
          <StatusDot status={status} />
          <span
            className="text-xs font-semibold"
            style={{
              color: status === "green" ? "var(--accent-success)" : status === "amber" ? "var(--accent-warning)" : "var(--accent-danger)"
            }}
          >
            {status === "green" ? "Healthy" : status === "amber" ? "Warning" : "Alert"}
          </span>
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────
// Risk Badge
// ──────────────────────────────────────────────
const riskIcons: Record<string, LucideIcon> = { CRITICAL: AlertTriangle, HIGH: AlertTriangle, MEDIUM: Shield, LOW: CheckCircle2 };
export function RiskBadge({ level }: { level: string }) {
  const Icon = riskIcons[level] || Shield;
  const cls = level === "CRITICAL" ? "risk-critical" : level === "HIGH" ? "risk-high" : level === "MEDIUM" ? "risk-medium" : "risk-low";
  return (<span className={`risk-badge ${cls}`}><Icon className="w-3 h-3" />{level}</span>);
}

// ──────────────────────────────────────────────
// Status Badge
// ──────────────────────────────────────────────
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    DRAFT: "status-draft", ACTIVE: "status-active", IN_PROGRESS: "status-active",
    COMPLETED: "status-complete", DONE: "status-complete", BLOCKED: "status-blocked", CANCELLED: "status-draft",
  };
  const d = status === "COMPLETED" || status === "DONE" ? "green" : status === "BLOCKED" ? "red" : "amber";
  return (<span className={`status-badge ${map[status] || "status-draft"}`}><StatusDot status={d} />{status}</span>);
}

// ──────────────────────────────────────────────
// Competency Gauge (radial)
// ──────────────────────────────────────────────
export function CompetencyGauge({ score, size = 48 }: { score: number; size?: number }) {
  const stroke = 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 66 ? "var(--accent-success)" : score >= 33 ? "var(--accent-warning)" : "var(--accent-danger)";
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="gauge-ring">
        <circle className="gauge-bg" cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} />
        <circle className="gauge-fill" cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} stroke={color} strokeDasharray={circumference} strokeDashoffset={offset} />
      </svg>
      <span className="absolute text-[0.625rem] font-extrabold" style={{ color }}>{score}</span>
    </div>
  );
}

// ──────────────────────────────────────────────
// Worker Status Tag
// ──────────────────────────────────────────────
export function WorkerStatusTag({ status }: { status: string }) {
  const colors: Record<string, { dot: "green" | "amber" | "red"; color: string }> = {
    HIJAU: { dot: "green", color: "var(--accent-success)" },
    KUNING: { dot: "amber", color: "var(--accent-warning)" },
    MERAH: { dot: "red", color: "var(--accent-danger)" },
  };
  const c = colors[status] || colors.HIJAU;
  return (<span className="inline-flex items-center gap-1.5 text-[0.6875rem] font-bold" style={{ color: c.color }}><StatusDot status={c.dot} />{status}</span>);
}

// ──────────────────────────────────────────────
// Button
// ──────────────────────────────────────────────
export function Button({
  children, variant = "default", icon, className = "", ...props
}: { children: React.ReactNode; variant?: "default" | "primary" | "safety"; icon?: React.ReactNode; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = variant === "primary" ? "glass-btn glass-btn-primary" : variant === "safety" ? "glass-btn glass-btn-safety" : "glass-btn";
  return (<button className={`${cls} btn-premium ${className}`} {...props}>{icon}{children}</button>);
}

// ──────────────────────────────────────────────
// Input / Select
// ──────────────────────────────────────────────
export function Input({ className = "", ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`input-glass ${className}`} {...props} />;
}
export function Select({ children, className = "", ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`select-glass ${className}`} {...props}>{children}</select>;
}

// ──────────────────────────────────────────────
// Tag
// ──────────────────────────────────────────────
export function Tag({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "mandatory" | "recommended" }) {
  const cls = variant === "mandatory" ? "tag-mandatory" : variant === "recommended" ? "tag-recommended" : "";
  return <span className={`tag ${cls}`}>{children}</span>;
}

// ──────────────────────────────────────────────
// Page Shell
// ──────────────────────────────────────────────
export function PageShell({
  title, subtitle, breadcrumb, children, actions,
}: { title: string; subtitle?: string; breadcrumb?: { label: string; href?: string }[]; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      {/* Top bar — glass */}
      <header className="sticky top-0 z-10 glass-sm border-b-0 rounded-none">
        <div className="flex items-center justify-between px-6 h-12">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-[var(--accent-primary)]" />
              <span className="text-sm font-extrabold text-[var(--text-primary)] tracking-tight">
                Smart<span className="text-[var(--accent-primary)]">Assign</span>
              </span>
            </div>
            {breadcrumb && (
              <nav className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                {breadcrumb.map((b, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <ChevronRight className="w-3 h-3" />}
                    {b.href ? <a href={b.href} className="hover:text-[var(--text-primary)] transition-colors">{b.label}</a> : <span className="text-[var(--text-primary)] font-medium">{b.label}</span>}
                  </React.Fragment>
                ))}
              </nav>
            )}
          </div>
          <div className="flex items-center gap-3">{actions}</div>
        </div>
      </header>

      {/* Page title */}
      <div className="px-6 pt-6 pb-2 page-header">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>

      <main className="px-6 pb-12">{children}</main>
    </div>
  );
}

// ──────────────────────────────────────────────
// Empty State
// ──────────────────────────────────────────────
export function EmptyState({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-[var(--glass-bg-elevated)] border border-[var(--glass-border)] flex items-center justify-center mb-4 text-[var(--text-muted)]">
        {icon}
      </div>
      <p className="text-sm font-semibold text-[var(--text-secondary)]">{title}</p>
      <p className="text-xs text-[var(--text-muted)] mt-1 max-w-xs">{description}</p>
    </div>
  );
}
