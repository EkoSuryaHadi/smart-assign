"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import { authFetch } from "@/lib/auth-client";

export function AssignWorkerButton({
  workOrderId,
  workerId,
}: {
  workOrderId: number;
  workerId: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleAssign = async () => {
    setLoading(true);
    try {
      const res = await authFetch(`/api/workorders/${workOrderId}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workerId }),
      });
      if (res.ok) {
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || "Assignment failed");
      }
    } catch {
      alert("Network error");
    }
    setLoading(false);
  };

  return (
    <button
      onClick={handleAssign}
      disabled={loading}
      className="glass-btn-primary text-xs px-3 py-1.5 font-bold flex items-center gap-1.5 disabled:opacity-50"
    >
      {loading ? (
        <span className="anim-pulse">...</span>
      ) : (
        <><UserPlus className="w-3.5 h-3.5" /> Assign</>
      )}
    </button>
  );
}
