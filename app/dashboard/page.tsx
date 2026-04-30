import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/navbar";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock, CheckCircle2, ArrowRight } from "lucide-react";

async function getDashboardData(userId: string) {
  const enrollments = await prisma.enrollment.findMany({
    where: { userId, status: "ACTIVE" },
    include: {
      course: {
        include: {
          lessons: { select: { id: true } },
        },
      },
    },
    orderBy: { enrolledAt: "desc" },
  });

  const courseIds = enrollments.map((e) => e.courseId);
  const lessonIds = enrollments.flatMap((e) => e.course.lessons.map((l) => l.id));

  const progressRecords = await prisma.progress.findMany({
    where: { userId, lessonId: { in: lessonIds }, completed: true },
    select: { lessonId: true },
  });

  const completedSet = new Set(progressRecords.map((p) => p.lessonId));

  const coursesWithProgress = enrollments.map((e) => {
    const total = e.course.lessons.length;
    const done = e.course.lessons.filter((l) => completedSet.has(l.id)).length;
    return {
      ...e,
      totalLessons: total,
      completedLessons: done,
      progress: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  });

  return { coursesWithProgress };
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const { coursesWithProgress } = await getDashboardData(session.user.id);

  const active = coursesWithProgress.filter((c) => c.progress < 100);
  const completed = coursesWithProgress.filter((c) => c.progress === 100);

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="container py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">My Learning</h1>
          <p className="text-muted-foreground">Welcome back, {session.user.name ?? "learner"}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="pt-4 pb-4 text-center">
              <p className="text-2xl font-bold">{coursesWithProgress.length}</p>
              <p className="text-xs text-muted-foreground">Enrolled</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-4 text-center">
              <p className="text-2xl font-bold">{active.length}</p>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-4 text-center">
              <p className="text-2xl font-bold">{completed.length}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </CardContent>
          </Card>
        </div>

        {coursesWithProgress.length === 0 ? (
          <Card className="text-center py-16">
            <CardContent>
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">You haven&apos;t enrolled in any courses yet.</p>
              <Button asChild>
                <Link href="/courses">Browse Courses</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {active.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold mb-4">In Progress</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {active.map((enrollment) => (
                    <Card key={enrollment.id} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">{enrollment.course.title}</CardTitle>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{enrollment.completedLessons}/{enrollment.totalLessons} lessons</span>
                          <span>·</span>
                          <span>{enrollment.progress}%</span>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <Progress value={enrollment.progress} className="mb-3" />
                        <Button size="sm" className="w-full" asChild>
                          <Link href={`/courses/${enrollment.course.slug}`}>
                            Continue
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {completed.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold mb-4">Completed</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {completed.map((enrollment) => (
                    <Card key={enrollment.id} className="opacity-80">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <CardTitle className="text-base">{enrollment.course.title}</CardTitle>
                          <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                        </div>
                      </CardHeader>
                      <CardContent>
                        <Button size="sm" variant="outline" className="w-full" asChild>
                          <Link href={`/courses/${enrollment.course.slug}`}>Review</Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        <div className="mt-8 text-center">
          <Button variant="outline" asChild>
            <Link href="/courses">
              <BookOpen className="h-4 w-4" />
              Browse more courses
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
