import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, GraduationCap, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

async function getAdminStats() {
  const [totalCourses, publishedCourses, totalUsers, totalEnrollments, recentCourses] = await Promise.all([
    prisma.course.count(),
    prisma.course.count({ where: { status: "PUBLISHED" } }),
    prisma.user.count(),
    prisma.enrollment.count({ where: { status: "ACTIVE" } }),
    prisma.course.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { enrollments: true, lessons: true } } },
    }),
  ]);

  return { totalCourses, publishedCourses, totalUsers, totalEnrollments, recentCourses };
}

export default async function AdminPage() {
  const stats = await getAdminStats();

  const statCards = [
    { label: "Total Courses", value: stats.totalCourses, icon: BookOpen, sub: `${stats.publishedCourses} published` },
    { label: "Registered Users", value: stats.totalUsers, icon: Users, sub: "All roles" },
    { label: "Active Enrollments", value: stats.totalEnrollments, icon: GraduationCap, sub: "Active only" },
    { label: "Published Courses", value: stats.publishedCourses, icon: TrendingUp, sub: "Live on platform" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Admin Overview</h1>
          <p className="text-muted-foreground text-sm">Platform statistics at a glance</p>
        </div>
        <Button asChild>
          <Link href="/admin/courses/new">+ New Course</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, sub }) => (
          <Card key={label}>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-muted-foreground">{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Recent Courses</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/courses">View all →</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.recentCourses.map((course) => (
              <div key={course.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="text-sm font-medium">{course.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {course._count.lessons} lessons · {course._count.enrollments} students
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      course.status === "PUBLISHED"
                        ? "bg-green-100 text-green-700"
                        : course.status === "DRAFT"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {course.status.toLowerCase()}
                  </span>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`/admin/courses/${course.id}`}>Edit</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
