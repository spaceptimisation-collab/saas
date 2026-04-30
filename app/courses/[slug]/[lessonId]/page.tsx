import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, BookOpen, CheckCircle2 } from "lucide-react";
import { ContentViewer } from "@/components/content-viewer";
import { ProgressButton } from "@/components/progress-button";

async function getLessonData(slug: string, lessonId: string) {
  const course = await prisma.course.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      lessons: {
        orderBy: { order: "asc" },
        include: { contents: { orderBy: { order: "asc" } } },
      },
    },
  });

  if (!course) return null;

  const lesson = course.lessons.find((l) => l.id === lessonId);
  if (!lesson) return null;

  return { course, lesson };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
}) {
  const { slug, lessonId } = await params;
  const session = await auth();

  if (!session) redirect(`/login?callbackUrl=/courses/${slug}/${lessonId}`);

  const data = await getLessonData(slug, lessonId);
  if (!data) notFound();

  const { course, lesson } = data;

  // Check enrollment (or preview)
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
  });

  if (!enrollment && !lesson.isPreview) {
    redirect(`/courses/${slug}`);
  }

  // Get progress
  const progressRecords = await prisma.progress.findMany({
    where: {
      userId: session.user.id,
      lessonId: { in: course.lessons.map((l) => l.id) },
    },
  });

  const completedIds = new Set(progressRecords.filter((p) => p.completed).map((p) => p.lessonId));
  const completedCount = completedIds.size;
  const progressPct = Math.round((completedCount / course.lessons.length) * 100);

  const currentIndex = course.lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIndex > 0 ? course.lessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < course.lessons.length - 1 ? course.lessons[currentIndex + 1] : null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 h-14">
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/courses/${slug}`}>
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">{course.title}</span>
            </Link>
          </Button>

          <div className="flex-1 mx-4">
            <div className="flex items-center gap-2 max-w-sm">
              <Progress value={progressPct} className="h-1.5 flex-1" />
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {completedCount}/{course.lessons.length}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {prevLesson && (
              <Button variant="ghost" size="icon" asChild>
                <Link href={`/courses/${slug}/${prevLesson.id}`}>
                  <ChevronLeft className="h-4 w-4" />
                </Link>
              </Button>
            )}
            {nextLesson && (
              <Button variant="ghost" size="icon" asChild>
                <Link href={`/courses/${slug}/${nextLesson.id}`}>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col w-72 border-r overflow-y-auto max-h-[calc(100vh-3.5rem)] sticky top-14">
          <div className="p-4 border-b">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Course Contents
            </p>
          </div>
          <nav className="flex-1 overflow-y-auto p-2">
            {course.lessons.map((l) => {
              const isActive = l.id === lesson.id;
              const isDone = completedIds.has(l.id);

              return (
                <Link
                  key={l.id}
                  href={`/courses/${slug}/${l.id}`}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors mb-0.5 ${
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />
                  ) : (
                    <span className="w-3.5 text-center text-xs">{l.order}</span>
                  )}
                  <span className="line-clamp-2">{l.title}</span>
                  {l.isPreview && !enrollment && (
                    <Badge variant="outline" className="text-xs ml-auto flex-shrink-0">
                      Free
                    </Badge>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-6 max-w-4xl mx-auto w-full">
          <div className="mb-6">
            <h1 className="text-2xl font-bold mb-1">{lesson.title}</h1>
            {lesson.description && (
              <p className="text-muted-foreground text-sm">{lesson.description}</p>
            )}
          </div>

          {/* Content items */}
          <div className="space-y-6">
            {lesson.contents.length === 0 ? (
              <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
                <BookOpen className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm">No content has been added to this lesson yet.</p>
              </div>
            ) : (
              lesson.contents.map((content) => (
                <ContentViewer key={content.id} content={content} />
              ))
            )}
          </div>

          {/* Navigation + progress */}
          <div className="flex items-center justify-between mt-10 pt-6 border-t">
            <div>
              {prevLesson && (
                <Button variant="outline" asChild>
                  <Link href={`/courses/${slug}/${prevLesson.id}`}>
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Link>
                </Button>
              )}
            </div>
            <ProgressButton lessonId={lesson.id} isCompleted={completedIds.has(lesson.id)} />
            <div>
              {nextLesson && (
                <Button asChild>
                  <Link href={`/courses/${slug}/${nextLesson.id}`}>
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
