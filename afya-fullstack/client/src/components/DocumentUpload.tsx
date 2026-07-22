import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, Upload, X } from "lucide-react";
import { trpc } from "@/lib/trpc";

const SUPPORTED_TYPES = ["PDF", "JPG", "PNG"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

interface DocumentUploadProps {
  providerId: number;
  onUploadSuccess?: () => void;
}

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  progress: number;
  status: "pending" | "uploading" | "success" | "error";
  error?: string;
  compressionRatio?: number;
}

export function DocumentUpload({ providerId, onUploadSuccess }: DocumentUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const uploadMutation = trpc.documents.upload.useMutation();

  const handleFileSelect = async (selectedFiles: FileList | null) => {
    if (!selectedFiles) return;

    const newFiles: UploadedFile[] = [];

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];

      // Validate file type
      const extension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
      if (![".pdf", ".jpg", ".jpeg", ".png"].includes(extension)) {
        newFiles.push({
          id: `${Date.now()}-${i}`,
          name: file.name,
          size: file.size,
          type: file.type,
          progress: 0,
          status: "error",
          error: `Invalid file type. Supported: ${SUPPORTED_TYPES.join(", ")}`,
        });
        continue;
      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        newFiles.push({
          id: `${Date.now()}-${i}`,
          name: file.name,
          size: file.size,
          type: file.type,
          progress: 0,
          status: "error",
          error: "File size exceeds 10MB limit",
        });
        continue;
      }

      newFiles.push({
        id: `${Date.now()}-${i}`,
        name: file.name,
        size: file.size,
        type: file.type,
        progress: 0,
        status: "pending",
      });
    }

    setFiles((prev) => [...prev, ...newFiles]);

    // Upload files
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const uploadFile = newFiles[i];
      if (uploadFile && uploadFile.status === "pending") {
        await uploadFileToServer(uploadFile, file);
      }
    }
  };

  const uploadFileToServer = async (uploadFile: UploadedFile, file: File) => {
    try {
      // Update status to uploading
      setFiles((prev) =>
        prev.map((f) => (f.id === uploadFile.id ? { ...f, status: "uploading", progress: 10 } : f))
      );

      // Read file as buffer
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      // Upload to server
      const result = await uploadMutation.mutateAsync({
        providerId,
        fileName: file.name,
        mimeType: file.type,
        fileBuffer: uint8Array as any,
      });

      // Update success status
      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadFile.id
            ? {
                ...f,
                status: "success",
                progress: 100,
                compressionRatio: result.compressionRatio,
              }
            : f
        )
      );

      onUploadSuccess?.();
    } catch (error) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadFile.id
            ? {
                ...f,
                status: "error",
                error: error instanceof Error ? error.message : "Upload failed",
              }
            : f
        )
      );
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? "border-emerald-500 bg-emerald-50"
            : "border-gray-300 bg-gray-50 hover:border-emerald-400"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
        />

        <Upload className="mx-auto h-12 w-12 text-gray-400 mb-2" />
        <p className="text-sm font-medium text-gray-700">
          Drag and drop your documents here, or{" "}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="text-emerald-600 hover:text-emerald-700 font-semibold"
          >
            click to browse
          </button>
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Supported: PDF, JPG, PNG (Max 10MB per file)
        </p>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-gray-700">Uploaded Files</h3>
          {files.map((file) => (
            <Card key={file.id} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    {file.status === "success" && (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                    )}
                    {file.status === "error" && (
                      <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                    )}
                    {file.status === "uploading" && (
                      <div className="h-5 w-5 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin flex-shrink-0" />
                    )}
                    {file.status === "pending" && (
                      <div className="h-5 w-5 rounded-full border-2 border-gray-300 flex-shrink-0" />
                    )}
                    <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{formatFileSize(file.size)}</span>
                    {file.compressionRatio !== undefined && (
                      <span className="text-emerald-600">
                        Compressed: {file.compressionRatio}%
                      </span>
                    )}
                  </div>

                  {file.error && (
                    <p className="text-xs text-red-600 mt-1">{file.error}</p>
                  )}

                  {file.status === "uploading" && (
                    <div className="mt-2 h-1 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>
                  )}

                  {file.status === "success" && (
                    <p className="text-xs text-emerald-600 mt-1">
                      ✓ Document uploaded successfully
                    </p>
                  )}
                </div>

                {file.status !== "uploading" && (
                  <button
                    onClick={() => removeFile(file.id)}
                    className="text-gray-400 hover:text-gray-600 flex-shrink-0"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-900">
          <strong>Note:</strong> Images will be automatically compressed to reduce file size while
          maintaining quality. PDFs are not compressed.
        </p>
      </div>
    </div>
  );
}
