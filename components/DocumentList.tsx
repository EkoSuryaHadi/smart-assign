"use client";

import { useState, useEffect, useCallback } from "react";
import { FileText, Download, Trash2, Loader2, Image, AlertCircle } from "lucide-react";

interface DocumentItem {
  id: number;
  title: string;
  fileUrl: string;
  fileType: string;
  referenceType: string | null;
  referenceId: number | null;
  fileSize: number | null;
  uploadedBy: string | null;
  createdAt: string;
}

interface DocumentListProps {
  referenceType: string;
  referenceId?: number;
  onDelete?: (id: number) => void;
}

const FILE_TYPE_ICONS: Record<string, { icon: typeof FileText; color: string }> = {
  PHOTO: { icon: Image, color: "text-blue-500" },
  CERTIFICATE: { icon: FileText, color: "text-emerald-500" },
  PERMIT: { icon: FileText, color: "text-purple-500" },
  CONTRACT: { icon: FileText, color: "text-orange-500" },
  OTHER: { icon: FileText, color: "text-slate-500" },
};

const FILE_TYPE_LABELS: Record<string, string> = {
  CERTIFICATE: "Sertifikat",
  PHOTO: "Foto",
  PERMIT: "Izin Kerja",
  CONTRACT: "Kontrak",
  OTHER: "Lainnya",
};

export default function DocumentList({
  referenceType,
  referenceId,
  onDelete,
}: DocumentListProps) {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.append("referenceType", referenceType);
      if (referenceId) params.append("referenceId", referenceId.toString());

      const res = await fetch(`/api/documents?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch documents");
      const data = await res.json();
      setDocuments(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load documents");
    } finally {
      setLoading(false);
    }
  }, [referenceType, referenceId]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleDelete = async (id: number) => {
    if (deleteId === id) {
      // Confirm deletion
      setDeleting(true);
      try {
        const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete");
        setDocuments((prev) => prev.filter((d) => d.id !== id));
        setDeleteId(null);
        onDelete?.(id);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Delete failed");
      } finally {
        setDeleting(false);
      }
    } else {
      setDeleteId(id);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatSize = (bytes: number | null) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-5 w-5 text-slate-400 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
        <AlertCircle className="h-4 w-4 flex-shrink-0" />
        <span className="font-semibold">{error}</span>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="text-center py-8">
        <FileText className="h-8 w-8 text-slate-300 mx-auto mb-2" />
        <p className="text-sm font-semibold text-slate-400">
          Belum ada dokumen
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {documents.map((doc) => {
        const typeConfig = FILE_TYPE_ICONS[doc.fileType] || FILE_TYPE_ICONS.OTHER;
        const Icon = typeConfig.icon;

        return (
          <div
            key={doc.id}
            className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition-colors group"
          >
            {/* Icon */}
            <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center bg-slate-100 rounded-lg">
              <Icon className={`h-5 w-5 ${typeConfig.color}`} />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-800 truncate">
                {doc.title}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-semibold text-slate-400">
                  {FILE_TYPE_LABELS[doc.fileType] || doc.fileType}
                </span>
                {doc.fileSize && (
                  <>
                    <span className="text-slate-300 text-xs">·</span>
                    <span className="text-xs text-slate-400">
                      {formatSize(doc.fileSize)}
                    </span>
                  </>
                )}
                <span className="text-slate-300 text-xs">·</span>
                <span className="text-xs text-slate-400">
                  {formatDate(doc.createdAt)}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <a
                href={doc.fileUrl}
                download
                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Unduh"
              >
                <Download className="h-4 w-4" />
              </a>
              <button
                onClick={() => handleDelete(doc.id)}
                disabled={deleting}
                className={`p-2 rounded-lg transition-colors ${
                  deleteId === doc.id
                    ? "bg-red-100 text-red-600"
                    : "text-slate-400 hover:text-red-600 hover:bg-red-50"
                }`}
                title={deleteId === doc.id ? "Klik lagi untuk konfirmasi" : "Hapus"}
              >
                {deleting && deleteId === doc.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
