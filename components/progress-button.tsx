"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";

export function ProgressButton({
  lessonId,
  isCompleted,
}: {
  lessonId: string;
  isCompleted: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(isCompleted);

  async function toggle() {
    setLoading(true);
    const newVal = !completed;

    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId, completed: newVal }),
    });

    if (res.ok) {
      setCompleted(newVal);
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <Button
      variant={completed ? "default" : "outline"}
      size="sm"
      onClick={toggle}
      disabled={loading}
      className={completed ? "bg-green-600 hover:bg-green-700" : ""}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : completed ? (
        <CheckCircle2 className="h-4 w-4" />
      ) : (
        <Circle className="h-4 w-4" />
      )}
      {completed ? "Completed" : "Mark complete"}
    </Button>
  );
}
