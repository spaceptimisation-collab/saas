import { PrismaClient, Role, Level, CourseStatus, ContentType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin123!", 12);
  const studentPassword = await bcrypt.hash("student123!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@courseplatform.com" },
    update: {},
    create: {
      email: "admin@courseplatform.com",
      name: "Admin User",
      password: adminPassword,
      role: Role.ADMIN,
    },
  });

  const instructor = await prisma.user.upsert({
    where: { email: "instructor@courseplatform.com" },
    update: {},
    create: {
      email: "instructor@courseplatform.com",
      name: "Jane Instructor",
      password: adminPassword,
      role: Role.INSTRUCTOR,
    },
  });

  const student = await prisma.user.upsert({
    where: { email: "student@courseplatform.com" },
    update: {},
    create: {
      email: "student@courseplatform.com",
      name: "John Student",
      password: studentPassword,
      role: Role.STUDENT,
    },
  });

  const webTag = await prisma.tag.upsert({
    where: { name: "Web Development" },
    update: {},
    create: { name: "Web Development" },
  });

  const jsTag = await prisma.tag.upsert({
    where: { name: "JavaScript" },
    update: {},
    create: { name: "JavaScript" },
  });

  const reactTag = await prisma.tag.upsert({
    where: { name: "React" },
    update: {},
    create: { name: "React" },
  });

  const course1 = await prisma.course.upsert({
    where: { slug: "intro-to-react" },
    update: {},
    create: {
      title: "Introduction to React",
      slug: "intro-to-react",
      description:
        "Learn the fundamentals of React, the popular JavaScript library for building user interfaces. This course covers components, state, props, hooks, and more.",
      level: Level.BEGINNER,
      status: CourseStatus.PUBLISHED,
      isFree: true,
      tags: {
        create: [
          { tag: { connect: { id: webTag.id } } },
          { tag: { connect: { id: jsTag.id } } },
          { tag: { connect: { id: reactTag.id } } },
        ],
      },
    },
  });

  const lesson1 = await prisma.lesson.create({
    data: {
      courseId: course1.id,
      title: "Getting Started with React",
      description: "Set up your development environment and create your first React app.",
      order: 1,
      duration: 15,
      isPreview: true,
    },
  });

  await prisma.content.create({
    data: {
      lessonId: lesson1.id,
      type: ContentType.VIDEO,
      title: "Introduction Video",
      url: "/uploads/sample-video.mp4",
      order: 1,
    },
  });

  await prisma.content.create({
    data: {
      lessonId: lesson1.id,
      type: ContentType.PDF,
      title: "Getting Started Guide",
      url: "/uploads/sample-guide.pdf",
      order: 2,
    },
  });

  const lesson2 = await prisma.lesson.create({
    data: {
      courseId: course1.id,
      title: "React Components",
      description: "Understand functional and class components.",
      order: 2,
      duration: 25,
    },
  });

  await prisma.content.create({
    data: {
      lessonId: lesson2.id,
      type: ContentType.VIDEO,
      title: "Components Deep Dive",
      url: "/uploads/components-video.mp4",
      order: 1,
    },
  });

  const lesson3 = await prisma.lesson.create({
    data: {
      courseId: course1.id,
      title: "State and Props",
      description: "Learn how to manage data flow in React applications.",
      order: 3,
      duration: 30,
    },
  });

  await prisma.content.create({
    data: {
      lessonId: lesson3.id,
      type: ContentType.PDF,
      title: "State & Props Cheatsheet",
      url: "/uploads/state-props-cheatsheet.pdf",
      order: 1,
    },
  });

  const course2 = await prisma.course.upsert({
    where: { slug: "advanced-typescript" },
    update: {},
    create: {
      title: "Advanced TypeScript",
      slug: "advanced-typescript",
      description:
        "Master TypeScript with advanced types, generics, decorators, and real-world patterns for large-scale applications.",
      level: Level.ADVANCED,
      status: CourseStatus.PUBLISHED,
      isFree: false,
      price: 49.99,
      tags: {
        create: [
          { tag: { connect: { id: webTag.id } } },
          { tag: { connect: { id: jsTag.id } } },
        ],
      },
    },
  });

  await prisma.lesson.create({
    data: {
      courseId: course2.id,
      title: "Advanced Types",
      description: "Conditional types, mapped types, and template literal types.",
      order: 1,
      duration: 40,
      isPreview: true,
    },
  });

  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: student.id, courseId: course1.id } },
    update: {},
    create: {
      userId: student.id,
      courseId: course1.id,
    },
  });

  console.log("Seed completed:", { admin: admin.email, instructor: instructor.email, student: student.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
