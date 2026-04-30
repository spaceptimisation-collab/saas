import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/navbar";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BookOpen, Clock, Users, Lock, PlayCircle, FileText, Headphones, Image } from "lucide-react";
import { formatDuration, formatPrice } from "@/lib/utils";
import { EnrollButton } from "@/components/enroll-button";

async function getCourse(slug: string) {
  return prisma.course.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      lessons: {
        orderBy: { order: "asc" },
        include: { contents: { orderBy: { order: "asc" } } },
      },
      tags: { include: { tag: true } },
      _count: { select: { enrollments: true } },
    },
  });
}

const contentIcon: Record<string, React.ReactNode> = {
  VIDEO: <PlayCircle className="h-3.5 w-3.5 text-blue-500" />,
  PDF: <FileText className="h-3.5 w-3.5 text-red-500" />,
  AUDIO: <Headphones className="h-3.5 w-3.5 text-purple-500" />,
  IMAGE: <Image className="h-3.5 w-3.5 text-green-500" />,
};

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [course, session] = await Promise.all([getCourse(slug), auth()]);

  if (!course) notFound();

  const enrollment = session?.user
    ? await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
      })
    : null;

  const isEnrolled = enrollment?.status === "ACTIVE";
  const totalDuration = course.lessons.reduce((sum, l) => sum + (l.duration ?? 0), 0);

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-br from-primary/10 via-background to-background border-b">
        <div className="container py-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="capitalize">
                  {course.level.toLowerCase()}
                </Badge>
                {course.tags.slice(0, 3).map(({ tag }) => (
                  <Badge key={tag.id} variant="secondary" className="text-xs">
                    {tag.name}
                  </Badge>
                ))}
              </div>
              <h1 className="text-3xl font-bold">{course.title}</h1>
              <p className="text-muted-foreground leading-relaxed">{course.description}</p>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <BookOpen className="h-4 w-4" />
                  {course.lessons.length} lessons
                </div>
                {totalDuration > 0 && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {formatDuration(totalDuration)}
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {course._count.enrollments} students
                </div>
              </div>
            </div>

            {/* Enrollment card */}
            <div>
              <Card className="sticky top-20">
                <CardContent className="pt-6 space-y-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-primary">{formatPrice(course.price)}</p>
                  </div>

                  {isEnrolled ? (
                    <div className="space-y-2">
                      <Button className="w-full" asChild>
                        <Link href={`/courses/${slug}/${course.lessons[0]?.id ?? ""}`}>
                          Continue Learning
                        </Link>
                      </Button>
                      <p className="text-xs text-center text-green-600">You&apos;re enrolled</p>
                    </div>
                  ) : (
                    <EnrollButton courseId={course.id} isFree={course.isFree} />
                  )}

                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4" />
                      {course.lessons.length} lessons
                    </div>
                    {totalDuration > 0 && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        {formatDuration(totalDuration)} total
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Curriculum */}
      <div className="container py-10">
        <h2 className="text-xl font-bold mb-6">Course Curriculum</h2>
        <div className="space-y-2">
          {course.lessons.map((lesson) => {
            const canAccess = isEnrolled || lesson.isPreview;

            return (
              <div key={lesson.id} className="border rounded-lg overflow-hidden">
                <div className="flex items-center justify-between p-4 bg-muted/20">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground w-6 text-right">{lesson.order}.</span>
                    {canAccess ? (
                      <Link
                        href={`/courses/${slug}/${lesson.id}`}
                        className="font-medium text-sm hover:text-primary"
                      >
                        {lesson.title}
                      </Link>
                    ) : (
                      <span className="font-medium text-sm text-muted-foreground">{lesson.title}</span>
                    )}
                    {lesson.isPreview && (
                      <Badge variant="outline" className="text-xs text-blue-600 border-blue-200">
                        Preview
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {lesson.duration && <span>{lesson.duration}m</span>}
                    {!canAccess && <Lock className="h-3.5 w-3.5" />}
                  </div>
                </div>

                {lesson.contents.length > 0 && canAccess && (
                  <div className="border-t">
                    {lesson.contents.map((content) => (
                      <div
                        key={content.id}
                        className="flex items-center gap-2 px-8 py-2 text-xs text-muted-foreground border-b last:border-0"
                      >
                        {contentIcon[content.type] ?? <FileText className="h-3.5 w-3.5" />}
                        {content.title}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
