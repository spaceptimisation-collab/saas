"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, PlusCircle, Trash2, Upload, FileText, Video, Headphones, ImageIcon } from "lucide-react";
import { formatFileSize } from "@/lib/utils";

interface Content {
  id: string;
  type: string;
  title: string;
  url: string;
  fileSize: number | null;
}

interface Lesson {
  id: string;
  title: string;
  order: number;
  duration: number | null;
  isPreview: boolean;
  contents: Content[];
}

const contentIcon: Record<string, React.ReactNode> = {
  VIDEO: <Video className="h-4 w-4 text-blue-500" />,
  PDF: <FileText className="h-4 w-4 text-red-500" />,
  AUDIO: <Headphones className="h-4 w-4 text-purple-500" />,
  IMAGE: <ImageIcon className="h-4 w-4 text-green-500" />,
};

export function LessonManager({ courseId, lessons }: { courseId: string; lessons: Lesson[] }) {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);
  const [addingLesson, setAddingLesson] = useState(false);
  const [lessonForm, setLessonForm] = useState({ title: "", description: "", duration: "" });
  const [uploadingFor, setUploadingFor] = useState<string | null>(null);

  async function handleAddLesson(e: React.FormEvent) {
    e.preventDefault();
    setAddingLesson(true);

    const nextOrder = lessons.length > 0 ? Math.max(...lessons.map((l) => l.order)) + 1 : 1;

    const res = await fetch(`/api/courses/${courseId}/lessons`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: lessonForm.title,
        description: lessonForm.description || undefined,
        order: nextOrder,
        duration: lessonForm.duration ? parseInt(lessonForm.duration) : undefined,
        isPreview: false,
      }),
    });

    if (res.ok) {
      setLessonForm({ title: "", description: "", duration: "" });
      setAddOpen(false);
      router.refresh();
    }
    setAddingLesson(false);
  }

  async function handleDeleteLesson(lessonId: string) {
    if (!confirm("Delete this lesson and all its content?")) return;
    await fetch(`/api/lessons/${lessonId}`, { method: "DELETE" });
    router.refresh();
  }

  async function handleUpload(lessonId: string, file: File) {
    setUploadingFor(lessonId);

    const fd = new FormData();
    fd.append("file", file);

    const uploadRes = await fetch("/api/upload", { method: "POST", body: fd });
    if (!uploadRes.ok) {
      alert("Upload failed.");
      setUploadingFor(null);
      return;
    }

    const { url, type, mimeType, fileSize, originalName } = await uploadRes.json();

    await fetch(`/api/lessons/${lessonId}/content`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, title: originalName, url, mimeType, fileSize }),
    });

    setUploadingFor(null);
    router.refresh();
  }

  async function handleDeleteContent(lessonId: string, contentId: string) {
    await fetch(`/api/lessons/${lessonId}/content?contentId=${contentId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <Card>
      <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">Lessons ({lessons.length})</CardTitle>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline">
              <PlusCircle className="h-3 w-3" />
              Add Lesson
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Lesson</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddLesson} className="space-y-4 pt-2">
              <div className="space-y-1">
                <Label>Title *</Label>
                <Input
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm((f) => ({ ...f, title: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Description</Label>
                <Textarea
                  rows={2}
                  value={lessonForm.description}
                  onChange={(e) => setLessonForm((f) => ({ ...f, description: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label>Duration (minutes)</Label>
                <Input
                  type="number"
                  min="0"
                  value={lessonForm.duration}
                  onChange={(e) => setLessonForm((f) => ({ ...f, duration: e.target.value }))}
                />
              </div>
              <Button type="submit" className="w-full" disabled={addingLesson}>
                {addingLesson && <Loader2 className="h-4 w-4 animate-spin" />}
                Add Lesson
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>

      <CardContent className="space-y-3">
        {lessons.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No lessons yet. Add your first lesson above.
          </p>
        )}

        {lessons.map((lesson) => (
          <div key={lesson.id} className="border rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground font-mono w-6">{lesson.order}.</span>
                  <span className="font-medium text-sm">{lesson.title}</span>
                  {lesson.isPreview && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">Preview</span>
                  )}
                </div>
                {lesson.duration && (
                  <p className="text-xs text-muted-foreground ml-8">{lesson.duration} min</p>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                onClick={() => handleDeleteLesson(lesson.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Content items */}
            <div className="ml-8 space-y-1.5">
              {lesson.contents.map((content) => (
                <div key={content.id} className="flex items-center justify-between bg-muted/40 rounded px-3 py-1.5">
                  <div className="flex items-center gap-2">
                    {contentIcon[content.type] ?? <FileText className="h-4 w-4" />}
                    <span className="text-xs">{content.title}</span>
                    {content.fileSize && (
                      <span className="text-xs text-muted-foreground">({formatFileSize(content.fileSize)})</span>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDeleteContent(lesson.id, content.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}

              {/* Upload button */}
              <label className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer border border-dashed rounded px-3 py-1.5 hover:border-primary transition-colors">
                {uploadingFor === lesson.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                {uploadingFor === lesson.id ? "Uploading..." : "Upload content"}
                <input
                  type="file"
                  className="hidden"
                  disabled={uploadingFor === lesson.id}
                  accept="video/*,audio/*,image/*,.pdf,.doc,.docx,.txt"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload(lesson.id, file);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
