import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, PlusCircle } from "lucide-react";
import { CourseEditForm } from "@/components/admin/course-edit-form";
import { LessonManager } from "@/components/admin/lesson-manager";

async function getCourse(id: string) {
  return prisma.course.findUnique({
    where: { id },
    include: {
      lessons: {
        orderBy: { order: "asc" },
        include: { contents: { orderBy: { order: "asc" } } },
      },
      tags: { include: { tag: true } },
    },
  });
}

export default async function AdminCourseEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const course = await getCourse(id);

  if (!course) notFound();

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/courses">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-bold">{course.title}</h1>
            <p className="text-muted-foreground text-xs">/courses/{course.slug}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={course.status === "PUBLISHED" ? "success" : course.status === "DRAFT" ? "warning" : "secondary"}
          >
            {course.status.toLowerCase()}
          </Badge>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/courses/${course.slug}`} target="_blank">
              Preview →
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <CourseEditForm course={course} />
          <LessonManager courseId={course.id} lessons={course.lessons} />
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Course Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Lessons</span>
                <span className="font-medium">{course.lessons.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Content items</span>
                <span className="font-medium">
                  {course.lessons.reduce((sum, l) => sum + l.contents.length, 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tags</span>
                <span className="font-medium">{course.tags.length}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
