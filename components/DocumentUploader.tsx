"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, X, FileText, Image, Loader2 } from "lucide-react";

interface DocumentUploaderProps {
  referenceType: string;
  referenceId?: number;
  onUploadComplete?: (doc: { id: number; title: string; fileUrl: string }) => void;
}

const ALLOWED_EXTENSIONS = [
  ".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg",
  ".pdf", ".doc", ".docx", ".xls", ".xlsx",
];

const FILE_TYPE_LABELS: Record<string, string> = {
  CERTIFICATE: "Sertifikat",
  PHOTO: "Foto",
  PERMIT: "Izin Kerja",
  CONTRACT: "Kontrak",
  OTHER: "Lainnya",
};

export default function DocumentUploader({
  referenceType,
  referenceId,
  onUploadComplete,
}: DocumentUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [fileType, setFileType] = useState("OTHER");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isImage = file?.type.startsWith("image/");

  const handleFileSelect = useCallback((selectedFile: File) => {
    const ext = "." + selectedFile.name.split(".").pop()?.toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setError(`Tipe file tidak diizinkan. Gunakan: ${ALLOWED_EXTENSIONS.join(", ")}`);
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File terlalu besar. Maksimum 10MB.");
      return;
    }

    setError(null);
    setFile(selectedFile);
    setSuccess(false);

    // Auto-set title from filename
    const nameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, "");
    setTitle(nameWithoutExt);

    // Generate preview for images
    if (selectedFile.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }

    // Guess fileType from extension
    const lower = selectedFile.name.toLowerCase();
    if (lower.match(/\.(jpg|jpeg|png|gif|webp|svg)$/)) setFileType("PHOTO");
    else if (lower.match(/\.pdf$/)) setFileType("CERTIFICATE");
    else if (lower.match(/\.(doc|docx)$/)) setFileType("CONTRACT");
    else if (lower.match(/\.(xls|xlsx)$/)) setFileType("PERMIT");
    else setFileType("OTHER");
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) handleFileSelect(droppedFile);
    },
    [handleFileSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile) handleFileSelect(selectedFile);
    },
    [handleFileSelect]
  );

  const clearFile = useCallback(() => {
    setFile(null);
    setPreview(null);
    setTitle("");
    setFileType("OTHER");
    setError(null);
    setSuccess(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      // Step 1: Upload file
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        const err = await uploadRes.json();
        throw new Error(err.error || "Upload failed");
      }

      const uploadData = await uploadRes.json();

      // Step 2: Create document record
      const docRes = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          fileUrl: uploadData.url,
          fileType,
          referenceType,
          referenceId: referenceId || null,
          fileSize: uploadData.size,
        }),
      });

      if (!docRes.ok) {
        const err = await docRes.json();
        throw new Error(err.error || "Failed to save document record");
      }

      const docData = await docRes.json();

      setSuccess(true);
      onUploadComplete?.(docData.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 font-semibold">
          {error}
        </div>
      )}

      {success && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 font-semibold">
          Dokumen berhasil diunggah!
        </div>
      )}

      {!file ? (
        <div
          className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
            isDragging
              ? "border-blue-400 bg-blue-50"
              : "border-slate-300 hover:border-slate-400 bg-slate-50/50"
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_EXTENSIONS.join(",")}
            className="hidden"
            onChange={handleFileInputChange}
          />
          <Upload className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600">
            Seret & lepas file di sini
          </p>
          <p className="text-xs text-slate-400 mt-1">
            atau klik untuk memilih file
          </p>
          <p className="text-xs text-slate-400 mt-2">
            PDF, DOC, XLS, JPG, PNG (maks 10MB)
          </p>
        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="flex items-start gap-4">
            {/* Preview */}
            <div className="flex-shrink-0">
              {isImage && preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="h-20 w-20 object-cover rounded-lg border border-slate-200"
                />
              ) : (
                <div className="h-20 w-20 flex items-center justify-center bg-slate-200 rounded-lg border border-slate-300">
                  <FileText className="h-8 w-8 text-slate-400" />
                </div>
              )}
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <button
                  onClick={clearFile}
                  className="flex-shrink-0 p-1 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                  title="Hapus"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Judul dokumen"
                className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />

              <div className="flex items-center gap-2">
                <select
                  value={fileType}
                  onChange={(e) => setFileType(e.target.value)}
                  className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  {Object.entries(FILE_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>

                <button
                  onClick={handleUpload}
                  disabled={uploading || !title.trim()}
                  className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Mengunggah...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      Unggah
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
