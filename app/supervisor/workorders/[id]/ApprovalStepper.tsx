"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  Circle,
  Send,
  Clock,
  AlertTriangle
} from "lucide-react";

interface ApprovalData {
  id: number;
  stage: string;
  status: string;
  approvedBy: string | null;
  rejectedBy: string | null;
  reason: string | null;
  createdAt: string;
  respondedAt: string | null;
}

interface ApprovalStepperProps {
  approvals: ApprovalData[];
  woStatus: string;
  woId: number;
  userRole: string;
}

const STAGES = ["SUPERVISOR", "HSE", "MANAGER"] as const;

const stageLabels: Record<string, string> = {
  SUPERVISOR: "Supervisor",
  HSE: "HSE Officer",
  MANAGER: "Manager Operasi"
};

export default function ApprovalStepper({
  approvals,
  woStatus,
  woId,
  userRole
}: ApprovalStepperProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectingStage, setRejectingStage] = useState<string | null>(null);

  const approvalMap = new Map(approvals.map((a) => [a.stage, a]));
  const hasAnyRejected = approvals.some((a) => a.status === "REJECTED");
  const allApproved = STAGES.every(
    (s) => approvalMap.get(s)?.status === "APPROVED"
  );
  const hasApprovals = approvals.length > 0;

  // Check if current user can approve a stage
  const canApproveStage = (stage: string) => {
    if (userRole === "SUPERVISOR" && stage === "SUPERVISOR") return true;
    if (userRole === "HSE_OFFICER" && stage === "HSE") return true;
    if (userRole === "MANAGER" && stage === "MANAGER") return true;
    return false;
  };

  // Submit for Approval (create approval chain)
  const handleSubmitForApproval = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workOrderId: woId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirimkan untuk approval.");
      router.refresh();
    } catch (err: any) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Approve or Reject a stage
  const handleApprove = async (approvalId: number) => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch(`/api/approvals/${approvalId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "APPROVED" })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyetujui.");
      router.refresh();
    } catch (err: any) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (approvalId: number) => {
    if (!rejectReason.trim()) {
      setSubmitError("Alasan penolakan wajib diisi.");
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch(`/api/approvals/${approvalId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "REJECTED", reason: rejectReason })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menolak.");
      setRejectingStage(null);
      setRejectReason("");
      router.refresh();
    } catch (err: any) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // If no approvals yet and WO is DRAFT, show "Submit for Approval"
  if (!hasApprovals && woStatus === "DRAFT") {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
        <h2 className="text-lg font-extrabold text-slate-900 mb-3 flex items-center gap-2">
          <Send className="h-5 w-5 text-blue-600" />
          Approval Workflow
        </h2>
        <p className="text-sm text-slate-500 mb-4">
          Work Order ini masih berstatus <strong>DRAFT</strong>. Kirim untuk memulai proses approval 
          tiga tahap: Supervisor → HSE Officer → Manager Operasi.
        </p>
        {submitError && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 mb-4 text-rose-700 text-sm font-medium flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {submitError}
          </div>
        )}
        <button
          onClick={handleSubmitForApproval}
          disabled={submitting}
          className="flex items-center gap-2 bg-[#1e40af] text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md hover:bg-blue-800 transition-colors disabled:opacity-50"
        >
          {submitting ? (
            <>
              <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Memproses...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Submit for Approval
            </>
          )}
        </button>
      </div>
    );
  }

  // Show stepper
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
      <h2 className="text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
        <Clock className="h-5 w-5 text-blue-600" />
        Approval Status
      </h2>

      {/* Horizontal Stepper */}
      <div className="flex items-center justify-between mb-6">
        {STAGES.map((stage, idx) => {
          const approval = approvalMap.get(stage);
          const isApproved = approval?.status === "APPROVED";
          const isRejected = approval?.status === "REJECTED";
          const isPending = approval?.status === "PENDING";
          const isCurrent = isPending && canApproveStage(stage);

          return (
            <div key={stage} className="flex items-center flex-1">
              {/* Stage Node */}
              <div className="flex flex-col items-center relative">
                <div
                  className={`h-10 w-10 rounded-full flex items-center justify-center border-2 ${
                    isApproved
                      ? "bg-emerald-100 border-emerald-300 text-emerald-600"
                      : isRejected
                      ? "bg-rose-100 border-rose-300 text-rose-600"
                      : isCurrent
                      ? "bg-amber-100 border-amber-300 text-amber-600 animate-pulse"
                      : "bg-slate-100 border-slate-300 text-slate-400"
                  }`}
                >
                  {isApproved ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : isRejected ? (
                    <XCircle className="h-5 w-5" />
                  ) : (
                    <Circle className="h-5 w-5" />
                  )}
                </div>
                <span
                  className={`text-xs font-bold mt-2 text-center ${
                    isApproved
                      ? "text-emerald-700"
                      : isRejected
                      ? "text-rose-700"
                      : isCurrent
                      ? "text-amber-700"
                      : "text-slate-500"
                  }`}
                >
                  {stageLabels[stage]}
                </span>
                {approval?.respondedAt && (
                  <span className="text-[10px] text-slate-400 mt-0.5">
                    {new Date(approval.respondedAt).toLocaleDateString("id-ID", {
                      day: "numeric", month: "short"
                    })}
                  </span>
                )}
              </div>

              {/* Connector Line */}
              {idx < STAGES.length - 1 && (
                <div className="flex-1 h-0.5 mx-2 mt-[-16px]">
                  <div
                    className={`h-full rounded-full ${
                      isApproved ? "bg-emerald-400" : "bg-slate-200"
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Detailed Status */}
      <div className="space-y-3">
        {STAGES.map((stage) => {
          const approval = approvalMap.get(stage);
          if (!approval) return null;

          return (
            <div
              key={stage}
              className={`rounded-xl border p-4 ${
                approval.status === "APPROVED"
                  ? "bg-emerald-50/50 border-emerald-200"
                  : approval.status === "REJECTED"
                  ? "bg-rose-50/50 border-rose-200"
                  : "bg-slate-50/50 border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {approval.status === "APPROVED" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : approval.status === "REJECTED" ? (
                    <XCircle className="h-4 w-4 text-rose-600" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-400" />
                  )}
                  <span className="text-sm font-bold text-slate-800">
                    {stageLabels[stage]}
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                      approval.status === "APPROVED"
                        ? "bg-emerald-100 border-emerald-200 text-emerald-700"
                        : approval.status === "REJECTED"
                        ? "bg-rose-100 border-rose-200 text-rose-700"
                        : "bg-amber-100 border-amber-200 text-amber-700"
                    }`}
                  >
                    {approval.status === "APPROVED"
                      ? "DISETUJUI"
                      : approval.status === "REJECTED"
                      ? "DITOLAK"
                      : "MENUNGGU"}
                  </span>
                </div>

                {/* Action Buttons */}
                {approval.status === "PENDING" && canApproveStage(stage) && (
                  <div className="flex items-center gap-2">
                    {rejectingStage === stage ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Alasan penolakan..."
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          className="text-xs border border-slate-300 rounded-lg px-2 py-1 w-40"
                          autoFocus
                        />
                        <button
                          onClick={() => {
                            if (approval) handleReject(approval.id);
                          }}
                          disabled={submitting}
                          className="text-xs font-bold bg-rose-600 text-white px-3 py-1 rounded-lg hover:bg-rose-700 disabled:opacity-50"
                        >
                          Tolak
                        </button>
                        <button
                          onClick={() => {
                            setRejectingStage(null);
                            setRejectReason("");
                          }}
                          className="text-xs text-slate-500 hover:text-slate-700"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => setRejectingStage(stage)}
                          disabled={submitting}
                          className="text-xs font-bold border border-rose-300 text-rose-600 px-3 py-1 rounded-lg hover:bg-rose-50 transition-colors disabled:opacity-50"
                        >
                          Tolak
                        </button>
                        <button
                          onClick={() => handleApprove(approval.id)}
                          disabled={submitting}
                          className="text-xs font-bold bg-emerald-600 text-white px-3 py-1 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center gap-1"
                        >
                          {submitting ? (
                            <div className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3 w-3" />
                          )}
                          Setujui
                        </button>
                      </>
                    )}
                  </div>
                )}

                {approval.approvedBy && (
                  <span className="text-xs text-slate-500">
                    oleh: {approval.approvedBy}
                  </span>
                )}
              </div>

              {/* Rejection Reason */}
              {approval.status === "REJECTED" && approval.reason && (
                <div className="mt-2 text-xs text-rose-700 bg-rose-100/50 rounded-lg p-2 flex items-start gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{approval.reason}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Error Banner */}
      {submitError && (
        <div className="mt-4 bg-rose-50 border border-rose-200 rounded-xl p-3 text-rose-700 text-sm font-medium flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {submitError}
        </div>
      )}

      {/* Resubmit after rejection */}
      {hasAnyRejected && woStatus === "DRAFT" && (
        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <p className="text-sm font-bold text-amber-800 mb-2">
            Approval ditolak. Perbaiki dan kirim ulang.
          </p>
          <button
            onClick={handleSubmitForApproval}
            disabled={submitting}
            className="text-xs font-bold bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 disabled:opacity-50 flex items-center gap-1"
          >
            <Send className="h-3.5 w-3.5" />
            Kirim Ulang Approval
          </button>
        </div>
      )}

      {/* All approved message */}
      {allApproved && (
        <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span className="text-sm font-bold text-emerald-800">
            Semua tahap approval telah disetujui. WO telah aktif.
          </span>
        </div>
      )}
    </div>
  );
}
