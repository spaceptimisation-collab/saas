import Link from "next/link";
import { BookOpen, Users, Award, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/navbar";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

async function getPublishedCourses() {
  return prisma.course.findMany({
    where: { status: "PUBLISHED" },
    include: {
      _count: { select: { lessons: true, enrollments: true } },
      tags: { include: { tag: true } },
    },
    take: 6,
    orderBy: { createdAt: "desc" },
  });
}

async function getStats() {
  const [courses, users, enrollments] = await Promise.all([
    prisma.course.count({ where: { status: "PUBLISHED" } }),
    prisma.user.count(),
    prisma.enrollment.count(),
  ]);
  return { courses, users, enrollments };
}

export default async function HomePage() {
  const [courses, stats] = await Promise.all([getPublishedCourses(), getStats()]);

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-background py-20 px-4">
        <div className="container max-w-4xl mx-auto text-center">
          <Badge variant="secondary" className="mb-4">
            New courses added weekly
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Learn Without Limits on{" "}
            <span className="text-primary">CourseHub</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Access high-quality courses in web development, design, business, and more.
            Start learning today with expert-curated content.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/courses">Browse Courses</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/register">Start for free</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y bg-muted/40">
        <div className="container">
          <div className="grid grid-cols-3 gap-8 text-center max-w-2xl mx-auto">
            <div>
              <p className="text-3xl font-bold text-primary">{stats.courses}+</p>
              <p className="text-sm text-muted-foreground mt-1">Courses</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary">{stats.users}+</p>
              <p className="text-sm text-muted-foreground mt-1">Students</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary">{stats.enrollments}+</p>
              <p className="text-sm text-muted-foreground mt-1">Enrollments</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured courses */}
      <section className="py-16 px-4">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold">Featured Courses</h2>
              <p className="text-muted-foreground">Handpicked courses to get you started</p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/courses">View all</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Link key={course.id} href={`/courses/${course.slug}`}>
                <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                  <div className="aspect-video bg-gradient-to-br from-primary/20 to-primary/5 rounded-t-xl flex items-center justify-center">
                    <BookOpen className="h-12 w-12 text-primary/40" />
                  </div>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="text-xs capitalize">
                        {course.level.toLowerCase()}
                      </Badge>
                      <span className="font-semibold text-primary">
                        {formatPrice(course.price)}
                      </span>
                    </div>
                    <CardTitle className="text-base leading-snug">{course.title}</CardTitle>
                    <CardDescription className="line-clamp-2 text-xs">
                      {course.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{course._count.lessons} lessons</span>
                      <span>{course._count.enrollments} students</span>
                    </div>
                    {course.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {course.tags.slice(0, 3).map(({ tag }) => (
                          <Badge key={tag.id} variant="secondary" className="text-xs">
                            {tag.name}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-muted/40">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-12">Why CourseHub?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: BookOpen,
                title: "Rich Content Library",
                desc: "Videos, PDFs, audio, and documents — all in one place.",
              },
              {
                icon: TrendingUp,
                title: "Track Your Progress",
                desc: "Know exactly where you are in every course with progress tracking.",
              },
              {
                icon: Users,
                title: "Learn at Your Pace",
                desc: "No deadlines. Revisit lessons any time, from any device.",
              },
              {
                icon: Award,
                title: "Admin Tools",
                desc: "Powerful content management for instructors and admins.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-4 p-6 rounded-xl bg-background border">
                <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4">
        <div className="container max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-4">Ready to start learning?</h2>
          <p className="text-muted-foreground mb-8">
            Join thousands of students already learning on CourseHub.
          </p>
          <Button size="lg" asChild>
            <Link href="/register">Create free account</Link>
          </Button>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} CourseHub. All rights reserved.</p>
      </footer>
    </div>
  );
}
