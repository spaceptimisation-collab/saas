import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/navbar";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/utils";

async function getCourses(level?: string, q?: string) {
  const where: Record<string, unknown> = { status: "PUBLISHED" };
  if (level && level !== "all") where.level = level.toUpperCase();
  if (q) where.title = { contains: q };

  return prisma.course.findMany({
    where,
    include: {
      _count: { select: { lessons: true, enrollments: true } },
      tags: { include: { tag: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ level?: string; q?: string }>;
}) {
  const params = await searchParams;
  const courses = await getCourses(params.level, params.q);

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="container py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-1">All Courses</h1>
          <p className="text-muted-foreground">{courses.length} courses available</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <form className="flex gap-3 flex-1">
            <Input
              name="q"
              placeholder="Search courses…"
              defaultValue={params.q}
              className="max-w-sm"
            />
            <select
              name="level"
              defaultValue={params.level ?? "all"}
              className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
            >
              <option value="all">All levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <button
              type="submit"
              className="h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
            >
              Filter
            </button>
          </form>
        </div>

        {courses.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No courses found. Try adjusting your filters.</p>
          </div>
        ) : (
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
                      <span className="font-semibold text-primary text-sm">
                        {formatPrice(course.price)}
                      </span>
                    </div>
                    <CardTitle className="text-base leading-snug">{course.title}</CardTitle>
                    <CardDescription className="line-clamp-2 text-xs">
                      {course.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                      <span>{course._count.lessons} lessons</span>
                      <span>{course._count.enrollments} students</span>
                    </div>
                    {course.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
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
        )}
      </div>
    </div>
  );
}
