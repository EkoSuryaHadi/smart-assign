"use client";

import { useState, useEffect } from "react";
import { Upload, FileText, ChevronDown, ChevronUp } from "lucide-react";
import DocumentUploader from "./DocumentUploader";
import DocumentList from "./DocumentList";

interface WorkOrderDocumentSectionProps {
  workOrders: { id: number; woNumber: string; taskName: string }[];
}

export default function WorkOrderDocumentSection({ workOrders }: WorkOrderDocumentSectionProps) {
  const [selectedWO, setSelectedWO] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);

  const selected = workOrders.find((wo) => wo.id === selectedWO);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-5 flex items-center justify-between hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-600" />
          <h3 className="font-extrabold text-slate-800 text-base">
            Unggah Dokumen Work Order
          </h3>
        </div>
        {expanded ? (
          <ChevronUp className="h-5 w-5 text-slate-400" />
        ) : (
          <ChevronDown className="h-5 w-5 text-slate-400" />
        )}
      </button>

      {expanded && (
        <div className="p-5 border-t border-slate-100 bg-slate-50/50">
          <div className="mb-4">
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Pilih Work Order
            </label>
            <select
              value={selectedWO ?? ""}
              onChange={(e) => setSelectedWO(e.target.value ? parseInt(e.target.value) : null)}
              className="w-full max-w-md px-4 py-2 border border-slate-300 rounded-xl text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Pilih Work Order --</option>
              {workOrders.map((wo) => (
                <option key={wo.id} value={wo.id}>
                  {wo.woNumber} - {wo.taskName}
                </option>
              ))}
            </select>
          </div>

          {selectedWO && (
            <>
              <p className="text-xs font-semibold text-slate-500 mb-4">
                Unggah sertifikat, foto, atau dokumen izin untuk {" "}
                <span className="text-slate-700">{selected?.woNumber}</span>
              </p>

              <DocumentUploader
                referenceType="WORKORDER"
                referenceId={selectedWO}
              />

              <div className="mt-6">
                <h4 className="text-sm font-bold text-slate-700 mb-3">
                  Dokumen Tersimpan
                </h4>
                <DocumentList
                  referenceType="WORKORDER"
                  referenceId={selectedWO}
                />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
