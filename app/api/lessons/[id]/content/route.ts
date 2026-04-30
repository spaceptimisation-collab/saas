import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const contentSchema = z.object({
  type: z.enum(["VIDEO", "PDF", "AUDIO", "IMAGE", "TEXT", "DOCUMENT"]),
  title: z.string().min(1).max(200),
  url: z.string(),
  fileSize: z.number().int().optional(),
  mimeType: z.string().optional(),
  order: z.number().int().default(0),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "INSTRUCTOR")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: lessonId } = await params;

  try {
    const body = await req.json();
    const parsed = contentSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const content = await prisma.content.create({ data: { ...parsed.data, lessonId } });
    return NextResponse.json(content, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "INSTRUCTOR")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: lessonId } = await params;
  const { searchParams } = new URL(req.url);
  const contentId = searchParams.get("contentId");

  if (!contentId) return NextResponse.json({ error: "contentId required" }, { status: 400 });

  try {
    await prisma.content.delete({ where: { id: contentId, lessonId } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
