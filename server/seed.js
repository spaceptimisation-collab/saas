import { db, initDb } from "./db.js";
import { hashPassword } from "./auth.js";
import { randomUUID } from "node:crypto";

initDb();

function upsertUser(email, name, password, role) {
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) return existing.id;
  const id = randomUUID();
  db.prepare("INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)")
    .run(id, name, email, hashPassword(password), role);
  return id;
}

function upsertTag(name) {
  const existing = db.prepare("SELECT id FROM tags WHERE name = ?").get(name);
  if (existing) return existing.id;
  const id = randomUUID();
  db.prepare("INSERT INTO tags (id, name) VALUES (?, ?)").run(id, name);
  return id;
}

function upsertCourse({ slug, title, description, level, status, isFree, price }) {
  const existing = db.prepare("SELECT id FROM courses WHERE slug = ?").get(slug);
  if (existing) return existing.id;
  const id = randomUUID();
  db.prepare(
    "INSERT INTO courses (id, title, slug, description, level, status, is_free, price) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(id, title, slug, description, level, status, isFree ? 1 : 0, price ?? 0);
  return id;
}

// Seed data
const adminId = upsertUser("admin@coursehub.com", "Admin User", "admin123!", "ADMIN");
const instructorId = upsertUser("instructor@coursehub.com", "Jane Instructor", "admin123!", "INSTRUCTOR");
const studentId = upsertUser("student@coursehub.com", "John Student", "student123!", "STUDENT");

const tagWeb = upsertTag("Web Dev");
const tagJS = upsertTag("JavaScript");
const tagReact = upsertTag("React");
const tagTS = upsertTag("TypeScript");

// Course 1
const c1Id = upsertCourse({
  slug: "intro-to-react",
  title: "Introduction to React",
  description: "Learn the fundamentals of React: components, state, props, hooks, and more. Perfect for JavaScript developers stepping into the React ecosystem.",
  level: "BEGINNER",
  status: "PUBLISHED",
  isFree: true,
});
for (const tagId of [tagWeb, tagJS, tagReact]) {
  const exists = db.prepare("SELECT 1 FROM course_tags WHERE course_id=? AND tag_id=?").get(c1Id, tagId);
  if (!exists) db.prepare("INSERT INTO course_tags (course_id, tag_id) VALUES (?, ?)").run(c1Id, tagId);
}

function addLesson(courseId, { title, description, order, duration, isPreview }) {
  const existing = db.prepare("SELECT id FROM lessons WHERE course_id=? AND lesson_order=?").get(courseId, order);
  if (existing) return existing.id;
  const id = randomUUID();
  db.prepare(
    "INSERT INTO lessons (id, course_id, title, description, lesson_order, duration_min, is_preview) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, courseId, title, description ?? null, order, duration ?? null, isPreview ? 1 : 0);
  return id;
}

function addContent(lessonId, { type, title, url, order }) {
  const id = randomUUID();
  db.prepare(
    "INSERT OR IGNORE INTO contents (id, lesson_id, type, title, url, content_order) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, lessonId, type, title, url, order ?? 0);
}

const l1 = addLesson(c1Id, { title: "Getting Started", description: "Set up your environment and create your first React app.", order: 1, duration: 15, isPreview: true });
const l2 = addLesson(c1Id, { title: "React Components", description: "Understand functional components and JSX.", order: 2, duration: 20 });
const l3 = addLesson(c1Id, { title: "State & Props", description: "Manage data flow with useState and props.", order: 3, duration: 25 });

// Course 2
const c2Id = upsertCourse({
  slug: "advanced-typescript",
  title: "Advanced TypeScript",
  description: "Master TypeScript with advanced types, generics, decorators, and real-world patterns for large-scale applications.",
  level: "ADVANCED",
  status: "PUBLISHED",
  isFree: false,
  price: 49.99,
});
for (const tagId of [tagWeb, tagJS, tagTS]) {
  const exists = db.prepare("SELECT 1 FROM course_tags WHERE course_id=? AND tag_id=?").get(c2Id, tagId);
  if (!exists) db.prepare("INSERT INTO course_tags (course_id, tag_id) VALUES (?, ?)").run(c2Id, tagId);
}
addLesson(c2Id, { title: "Advanced Types", description: "Conditional, mapped, and template literal types.", order: 1, duration: 40, isPreview: true });
addLesson(c2Id, { title: "Generics Deep Dive", description: "Write flexible, reusable typed code.", order: 2, duration: 35 });

// Enroll student in course 1
const existingEnrollment = db.prepare("SELECT id FROM enrollments WHERE user_id=? AND course_id=?").get(studentId, c1Id);
if (!existingEnrollment) {
  db.prepare("INSERT INTO enrollments (id, user_id, course_id) VALUES (?, ?, ?)").run(randomUUID(), studentId, c1Id);
}

console.log("✓ Database seeded");
console.log("  Admin:      admin@coursehub.com / admin123!");
console.log("  Instructor: instructor@coursehub.com / admin123!");
console.log("  Student:    student@coursehub.com / student123!");
