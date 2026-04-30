"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export function EnrollButton({ courseId, isFree }: { courseId: string; isFree: boolean }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (!session) {
    return (
      <Button className="w-full" asChild>
        <Link href="/login">Sign in to enroll</Link>
      </Button>
    );
  }

  async function handleEnroll() {
    setLoading(true);
    const res = await fetch("/api/enrollment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId }),
    });

    if (res.ok) {
      router.refresh();
    } else {
      alert("Enrollment failed. Please try again.");
    }
    setLoading(false);
  }

  return (
    <Button className="w-full" onClick={handleEnroll} disabled={loading}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {isFree ? "Enroll for Free" : "Enroll Now"}
    </Button>
  );
}
