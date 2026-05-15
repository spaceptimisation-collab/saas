import { createServer } from "node:http";
import { initDb } from "./db.js";
import { Router, json } from "./router.js";
import { serveStatic } from "./static.js";
import * as api from "./api.js";

initDb();

const router = new Router();

// Auth
router.post("/api/register", api.postRegister);
router.post("/api/login", api.postLogin);
router.post("/api/logout", api.postLogout);
router.get("/api/me", api.getMe);

// Courses
router.get("/api/courses", api.getCourses);
router.post("/api/courses", api.postCourse);
router.get("/api/courses/:id", api.getCourse);
router.patch("/api/courses/:id", api.patchCourse);
router.delete("/api/courses/:id", api.deleteCourse);

// Lessons
router.post("/api/courses/:courseId/lessons", api.postLesson);
router.delete("/api/lessons/:id", api.deleteLesson);

// Content
router.post("/api/lessons/:lessonId/content", api.postContent);
router.delete("/api/content/:contentId", api.deleteContent);

// Upload
router.post("/api/upload", api.postUpload);

// Enrollment & Progress
router.post("/api/enrollment", api.postEnrollment);
router.post("/api/progress", api.postProgress);
router.get("/api/progress", api.getProgress);

// Users
router.get("/api/users", api.getUsers);
router.patch("/api/users/:id", api.patchUser);

// Dashboard & Admin stats
router.get("/api/dashboard", api.getDashboard);
router.get("/api/admin/stats", api.getAdminStats);

// SPA fallback — serve index.html for all non-API, non-asset routes
const SPA_ROUTES = ["/", "/login", "/register", "/courses", "/dashboard", "/admin"];

const PORT = process.env.PORT ?? 3000;

const server = createServer(async (req, res) => {
  // CORS for local dev
  res.setHeader("Access-Control-Allow-Origin", "*");

  const path = req.url.split("?")[0];

  // API routes
  if (path.startsWith("/api/")) {
    const handled = await router.handle(req, res);
    if (!handled) json(res, 404, { error: "Not found" });
    return;
  }

  // Static files (CSS, JS, uploads, images)
  if (serveStatic(req, res)) return;

  // SPA — send index.html for all UI routes
  req.url = "/index.html";
  if (!serveStatic(req, res)) {
    res.writeHead(404); res.end("Not found");
  }
});

server.listen(PORT, () => {
  console.log(`\n🚀 CourseHub running at http://localhost:${PORT}`);
  console.log("   Admin:   admin@coursehub.com / admin123!");
  console.log("   Student: student@coursehub.com / student123!\n");
});
