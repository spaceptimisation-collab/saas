import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { PlusCircle, Pencil, Eye } from "lucide-react";

async function getCourses() {
  return prisma.course.findMany({
    include: {
      _count: { select: { lessons: true, enrollments: true } },
      tags: { include: { tag: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

const statusColor: Record<string, string> = {
  PUBLISHED: "success",
  DRAFT: "warning",
  ARCHIVED: "secondary",
};

export default async function AdminCoursesPage() {
  const courses = await getCourses();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Courses</h1>
          <p className="text-muted-foreground text-sm">{courses.length} total courses</p>
        </div>
        <Button asChild>
          <Link href="/admin/courses/new">
            <PlusCircle className="h-4 w-4" />
            New Course
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="text-left p-4 font-medium text-muted-foreground">Title</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Level</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Price</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Lessons</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Students</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course) => (
                  <tr key={course.id} className="border-b hover:bg-muted/20 transition-colors">
                    <td className="p-4">
                      <p className="font-medium">{course.title}</p>
                      <p className="text-xs text-muted-foreground">{course.slug}</p>
                    </td>
                    <td className="p-4">
                      <Badge variant="outline" className="text-xs capitalize">
                        {course.level.toLowerCase()}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <Badge
                        variant={(statusColor[course.status] as "success" | "warning" | "secondary") ?? "secondary"}
                        className="text-xs"
                      >
                        {course.status.toLowerCase()}
                      </Badge>
                    </td>
                    <td className="p-4">{formatPrice(course.price)}</td>
                    <td className="p-4">{course._count.lessons}</td>
                    <td className="p-4">{course._count.enrollments}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/courses/${course.slug}`} title="Preview">
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/admin/courses/${course.id}`} title="Edit">
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {courses.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted-foreground">
                      No courses yet.{" "}
                      <Link href="/admin/courses/new" className="text-primary hover:underline">
                        Create your first course
                      </Link>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
