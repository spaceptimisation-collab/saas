"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Upload,
  FileText,
  Video,
  Headphones,
  ImageIcon,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";
import { formatFileSize } from "@/lib/utils";

interface UploadedFile {
  name: string;
  size: number;
  type: string;
  url: string;
  status: "success" | "error";
  error?: string;
}

const ACCEPT = "video/*,audio/*,image/*,.pdf,.doc,.docx,.txt";

const typeIcon: Record<string, React.ReactNode> = {
  VIDEO: <Video className="h-4 w-4 text-blue-500" />,
  PDF: <FileText className="h-4 w-4 text-red-500" />,
  AUDIO: <Headphones className="h-4 w-4 text-purple-500" />,
  IMAGE: <ImageIcon className="h-4 w-4 text-green-500" />,
};

export default function ContentImportPage() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function uploadFiles(fileList: FileList) {
    const toUpload = Array.from(fileList);
    setUploading(true);

    for (const file of toUpload) {
      const fd = new FormData();
      fd.append("file", file);

      try {
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        if (res.ok) {
          const data = await res.json();
          setFiles((prev) => [
            ...prev,
            { name: file.name, size: file.size, type: data.type, url: data.url, status: "success" },
          ]);
        } else {
          const data = await res.json();
          setFiles((prev) => [
            ...prev,
            { name: file.name, size: file.size, type: "", url: "", status: "error", error: data.error },
          ]);
        }
      } catch {
        setFiles((prev) => [
          ...prev,
          { name: file.name, size: file.size, type: "", url: "", status: "error", error: "Network error" },
        ]);
      }
    }

    setUploading(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) uploadFiles(e.dataTransfer.files);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Content Import</h1>
        <p className="text-muted-foreground text-sm">
          Upload videos, PDFs, audio, and images to use in lessons
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upload Files</CardTitle>
          <CardDescription>
            Supported: MP4, WebM, PDF, MP3, WAV, JPG, PNG, DOC, DOCX, TXT (max 100MB each)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors ${
              dragOver ? "border-primary bg-primary/5" : "border-border"
            }`}
          >
            {uploading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Uploading…</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <Upload className="h-10 w-10 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Drag & drop files here</p>
                  <p className="text-xs text-muted-foreground">or click to browse</p>
                </div>
                <label>
                  <Button type="button" variant="outline" size="sm" asChild>
                    <span className="cursor-pointer">Browse files</span>
                  </Button>
                  <input
                    type="file"
                    multiple
                    accept={ACCEPT}
                    className="hidden"
                    onChange={(e) => e.target.files && uploadFiles(e.target.files)}
                  />
                </label>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {files.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Uploaded Files ({files.length})</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setFiles([])}>
                Clear all
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {files.map((f, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-3 p-3 rounded-lg border ${
                    f.status === "error" ? "border-destructive/30 bg-destructive/5" : "bg-muted/40"
                  }`}
                >
                  {f.status === "success" ? (
                    typeIcon[f.type] ?? <FileText className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4 text-destructive" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{f.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(f.size)}
                      {f.status === "error" && ` · ${f.error}`}
                      {f.status === "success" && ` · ${f.url}`}
                    </p>
                  </div>
                  {f.status === "success" && (
                    <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Copy the file URLs above and paste them into your lesson content via the course editor.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Import Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div className="flex items-start gap-2">
            <Video className="h-4 w-4 mt-0.5 text-blue-500 flex-shrink-0" />
            <div>
              <p className="font-medium text-foreground">Videos</p>
              <p>MP4 (H.264) or WebM format recommended. Max resolution 1080p.</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <FileText className="h-4 w-4 mt-0.5 text-red-500 flex-shrink-0" />
            <div>
              <p className="font-medium text-foreground">PDFs</p>
              <p>Upload slides, handouts, and reading materials as PDF files.</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Headphones className="h-4 w-4 mt-0.5 text-purple-500 flex-shrink-0" />
            <div>
              <p className="font-medium text-foreground">Audio</p>
              <p>MP3 or WAV for podcast-style lessons and audio supplements.</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <ImageIcon className="h-4 w-4 mt-0.5 text-green-500 flex-shrink-0" />
            <div>
              <p className="font-medium text-foreground">Images</p>
              <p>JPEG, PNG, or WebP for diagrams, screenshots, and illustrations.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
