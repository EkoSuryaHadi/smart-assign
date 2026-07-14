import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";

export function PairingPanel({
  isValid,
  severity,
  message
}: {
  isValid: boolean;
  severity: "neutral" | "blocked" | "warning" | "safe";
  message: string;
}) {
  const config = {
    neutral: { icon: ShieldAlert, className: "border-slate-200 bg-white text-slate-700" },
    blocked: { icon: AlertTriangle, className: "border-red-200 bg-red-50 text-red-800" },
    warning: { icon: AlertTriangle, className: "border-amber-200 bg-amber-50 text-amber-800" },
    safe: { icon: CheckCircle2, className: "border-emerald-200 bg-emerald-50 text-emerald-800" }
  }[severity];
  const Icon = config.icon;

  return (
    <div className={`rounded-2xl border p-4 ${config.className}`}>
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-5 w-5" />
        <div>
          <p className="font-semibold">Smart Pairing Engine</p>
          <p className="mt-1 text-sm">{message}</p>
          <p className="mt-2 text-xs">Status kirim WO: {isValid ? "TERBUKA" : "TERKUNCI"}</p>
        </div>
      </div>
    </div>
  );
}
