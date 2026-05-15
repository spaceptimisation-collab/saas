// All API route handlers
import { randomUUID } from "node:crypto";
import { db } from "./db.js";
import { hashPassword, verifyPassword, createSession, deleteSession, getSessionFromReq } from "./auth.js";
import { json, redirect, readJson } from "./router.js";
import { parseUpload } from "./upload.js";

function slugify(text) {
  return text.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
}

function requireAuth(req, res) {
  const user = getSessionFromReq(req);
  if (!user) { json(res, 401, { error: "Unauthorized" }); return null; }
  return user;
}

function requireAdmin(req, res) {
  const user = requireAuth(req, res);
  if (!user) return null;
  if (user.role !== "ADMIN" && user.role !== "INSTRUCTOR") {
    json(res, 403, { error: "Forbidden" }); return null;
  }
  return user;
}

// ── AUTH ─────────────────────────────────────────────────────────────────────

export async function postRegister(req, res) {
  const { name, email, password } = await readJson(req);
  if (!email || !password || password.length < 6) {
    return json(res, 400, { error: "Invalid input" });
  }
  const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (exists) return json(res, 409, { error: "Email already in use" });
  const id = randomUUID();
  db.prepare("INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)")
    .run(id, name ?? email.split("@")[0], email, hashPassword(password));
  json(res, 201, { success: true });
}

export async function postLogin(req, res) {
  const { email, password } = await readJson(req);
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return json(res, 401, { error: "Invalid credentials" });
  }
  const token = createSession(user.id);
  res.setHeader("Set-Cookie", `session=${token}; HttpOnly; Path=/; Max-Age=604800; SameSite=Lax`);
  json(res, 200, { user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}

export async function postLogout(req, res) {
  const { parseCookies } = await import("./auth.js");
  const cookies = parseCookies(req.headers.cookie);
  if (cookies.session) deleteSession(cookies.session);
  res.setHeader("Set-Cookie", "session=; HttpOnly; Path=/; Max-Age=0");
  json(res, 200, { success: true });
}

export function getMe(req, res) {
  const user = getSessionFromReq(req);
  if (!user) return json(res, 401, { error: "Unauthorized" });
  json(res, 200, { user });
}

// ── COURSES ──────────────────────────────────────────────────────────────────

export function getCourses(req, res) {
  const user = getSessionFromReq(req);
  const { status, level, q, page = "1", limit = "12" } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  let where = "WHERE 1=1";
  const params = [];

  if (!user || (user.role !== "ADMIN" && user.role !== "INSTRUCTOR")) {
    where += " AND c.status = 'PUBLISHED'";
  } else if (status) {
    where += " AND c.status = ?"; params.push(status);
  }
  if (level) { where += " AND c.level = ?"; params.push(level.toUpperCase()); }
  if (q) { where += " AND c.title LIKE ?"; params.push(`%${q}%`); }

  const courses = db.prepare(`
    SELECT c.*,
      (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS lesson_count,
      (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id AND e.status='ACTIVE') AS enrollment_count,
      GROUP_CONCAT(t.name, ',') AS tag_names
    FROM courses c
    LEFT JOIN course_tags ct ON ct.course_id = c.id
    LEFT JOIN tags t ON t.id = ct.tag_id
    ${where}
    GROUP BY c.id
    ORDER BY c.created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, parseInt(limit), skip);

  const total = db.prepare(`SELECT COUNT(DISTINCT c.id) AS n FROM courses c ${where}`).get(...params).n;

  const mapped = courses.map(c => ({
    ...c,
    is_free: !!c.is_free,
    tags: c.tag_names ? c.tag_names.split(",") : [],
  }));

  json(res, 200, { courses: mapped, total });
}

export function getCourse(req, res) {
  const { id } = req.params;
  const c = db.prepare(`
    SELECT c.*,
      GROUP_CONCAT(DISTINCT t.name) AS tag_names,
      (SELECT COUNT(*) FROM enrollments e WHERE e.course_id=c.id AND e.status='ACTIVE') AS enrollment_count
    FROM courses c
    LEFT JOIN course_tags ct ON ct.course_id=c.id
    LEFT JOIN tags t ON t.id=ct.tag_id
    WHERE c.id=? OR c.slug=?
    GROUP BY c.id
  `).get(id, id);
  if (!c) return json(res, 404, { error: "Not found" });

  const lessons = db.prepare(`
    SELECT l.*, (SELECT COUNT(*) FROM contents cnt WHERE cnt.lesson_id=l.id) AS content_count
    FROM lessons l WHERE l.course_id=? ORDER BY l.lesson_order
  `).all(c.id);

  for (const l of lessons) {
    l.contents = db.prepare("SELECT * FROM contents WHERE lesson_id=? ORDER BY content_order").all(l.id);
    l.is_preview = !!l.is_preview;
  }

  json(res, 200, { ...c, is_free: !!c.is_free, tags: c.tag_names ? c.tag_names.split(",") : [], lessons });
}

export async function postCourse(req, res) {
  const user = requireAdmin(req, res);
  if (!user) return;
  const body = await readJson(req);
  const { title, description, level = "BEGINNER", status = "DRAFT", price = 0, isFree = true, tags = [] } = body;
  if (!title || !description) return json(res, 400, { error: "title and description required" });

  const id = randomUUID();
  let slug = slugify(title);
  if (db.prepare("SELECT id FROM courses WHERE slug=?").get(slug)) slug += "-" + Date.now();

  db.prepare("INSERT INTO courses (id,title,slug,description,level,status,price,is_free) VALUES (?,?,?,?,?,?,?,?)")
    .run(id, title, slug, description, level, status, price, isFree ? 1 : 0);

  for (const name of tags) {
    let tag = db.prepare("SELECT id FROM tags WHERE name=?").get(name);
    if (!tag) { const tid = randomUUID(); db.prepare("INSERT INTO tags(id,name) VALUES(?,?)").run(tid, name); tag = { id: tid }; }
    db.prepare("INSERT OR IGNORE INTO course_tags(course_id,tag_id) VALUES(?,?)").run(id, tag.id);
  }

  json(res, 201, db.prepare("SELECT * FROM courses WHERE id=?").get(id));
}

export async function patchCourse(req, res) {
  const user = requireAdmin(req, res);
  if (!user) return;
  const { id } = req.params;
  const body = await readJson(req);
  const allowed = ["title", "description", "level", "status", "price", "is_free", "thumbnail"];
  const updates = [];
  const vals = [];
  for (const k of allowed) {
    if (body[k] !== undefined) {
      updates.push(`${k === "is_free" ? "is_free" : k} = ?`);
      vals.push(k === "isFree" ? (body[k] ? 1 : 0) : body[k]);
    }
    if (k === "is_free" && body.isFree !== undefined) {
      updates.push("is_free = ?"); vals.push(body.isFree ? 1 : 0);
    }
  }
  if (!updates.length) return json(res, 400, { error: "Nothing to update" });
  db.prepare(`UPDATE courses SET ${updates.join(",")} WHERE id=?`).run(...vals, id);
  json(res, 200, db.prepare("SELECT * FROM courses WHERE id=?").get(id));
}

export function deleteCourse(req, res) {
  const user = getSessionFromReq(req);
  if (!user || user.role !== "ADMIN") return json(res, 403, { error: "Forbidden" });
  db.prepare("DELETE FROM courses WHERE id=?").run(req.params.id);
  json(res, 200, { success: true });
}

// ── LESSONS ──────────────────────────────────────────────────────────────────

export async function postLesson(req, res) {
  const user = requireAdmin(req, res);
  if (!user) return;
  const { courseId } = req.params;
  const { title, description, order, duration, isPreview = false } = await readJson(req);
  if (!title || !order) return json(res, 400, { error: "title and order required" });
  const id = randomUUID();
  try {
    db.prepare("INSERT INTO lessons(id,course_id,title,description,lesson_order,duration_min,is_preview) VALUES(?,?,?,?,?,?,?)")
      .run(id, courseId, title, description ?? null, order, duration ?? null, isPreview ? 1 : 0);
    json(res, 201, db.prepare("SELECT * FROM lessons WHERE id=?").get(id));
  } catch { json(res, 409, { error: "Order conflict" }); }
}

export async function deleteLesson(req, res) {
  const user = requireAdmin(req, res);
  if (!user) return;
  db.prepare("DELETE FROM lessons WHERE id=?").run(req.params.id);
  json(res, 200, { success: true });
}

// ── CONTENT ──────────────────────────────────────────────────────────────────

export async function postContent(req, res) {
  const user = requireAdmin(req, res);
  if (!user) return;
  const { lessonId } = req.params;
  const { type, title, url, mimeType, fileSize, order = 0 } = await readJson(req);
  const id = randomUUID();
  db.prepare("INSERT INTO contents(id,lesson_id,type,title,url,mime_type,file_size,content_order) VALUES(?,?,?,?,?,?,?,?)")
    .run(id, lessonId, type, title, url, mimeType ?? null, fileSize ?? null, order);
  json(res, 201, db.prepare("SELECT * FROM contents WHERE id=?").get(id));
}

export function deleteContent(req, res) {
  const user = requireAdmin(req, res);
  if (!user) return;
  db.prepare("DELETE FROM contents WHERE id=?").run(req.params.contentId);
  json(res, 200, { success: true });
}

// ── UPLOAD ───────────────────────────────────────────────────────────────────

export async function postUpload(req, res) {
  const user = requireAdmin(req, res);
  if (!user) return;
  try {
    const result = await parseUpload(req);
    json(res, 200, result);
  } catch (err) {
    json(res, 400, { error: err.message });
  }
}

// ── ENROLLMENT ───────────────────────────────────────────────────────────────

export async function postEnrollment(req, res) {
  const user = requireAuth(req, res);
  if (!user) return;
  const { courseId } = await readJson(req);
  const course = db.prepare("SELECT id FROM courses WHERE id=? AND status='PUBLISHED'").get(courseId);
  if (!course) return json(res, 404, { error: "Course not found" });
  const existing = db.prepare("SELECT id FROM enrollments WHERE user_id=? AND course_id=?").get(user.id, courseId);
  if (existing) {
    db.prepare("UPDATE enrollments SET status='ACTIVE' WHERE id=?").run(existing.id);
  } else {
    db.prepare("INSERT INTO enrollments(id,user_id,course_id) VALUES(?,?,?)").run(randomUUID(), user.id, courseId);
  }
  json(res, 200, { success: true });
}

// ── PROGRESS ─────────────────────────────────────────────────────────────────

export async function postProgress(req, res) {
  const user = requireAuth(req, res);
  if (!user) return;
  const { lessonId, completed } = await readJson(req);
  const existing = db.prepare("SELECT id FROM progress WHERE user_id=? AND lesson_id=?").get(user.id, lessonId);
  if (existing) {
    db.prepare("UPDATE progress SET completed=?, completed_at=? WHERE id=?")
      .run(completed ? 1 : 0, completed ? new Date().toISOString() : null, existing.id);
  } else {
    db.prepare("INSERT INTO progress(id,user_id,lesson_id,completed,completed_at) VALUES(?,?,?,?,?)")
      .run(randomUUID(), user.id, lessonId, completed ? 1 : 0, completed ? new Date().toISOString() : null);
  }
  json(res, 200, { success: true });
}

export function getProgress(req, res) {
  const user = requireAuth(req, res);
  if (!user) return;
  const { courseId } = req.query;
  if (!courseId) return json(res, 400, { error: "courseId required" });
  const lessons = db.prepare("SELECT id FROM lessons WHERE course_id=?").all(courseId);
  const ids = lessons.map(l => `'${l.id}'`).join(",");
  if (!ids) return json(res, 200, []);
  const rows = db.prepare(`SELECT * FROM progress WHERE user_id=? AND lesson_id IN (${ids})`).all(user.id);
  json(res, 200, rows);
}

// ── USERS ─────────────────────────────────────────────────────────────────────

export function getUsers(req, res) {
  const user = requireAdmin(req, res);
  if (!user) return;
  const { q } = req.query;
  let rows;
  if (q) {
    rows = db.prepare("SELECT id,name,email,role,created_at FROM users WHERE name LIKE ? OR email LIKE ? ORDER BY created_at DESC").all(`%${q}%`, `%${q}%`);
  } else {
    rows = db.prepare("SELECT id,name,email,role,created_at FROM users ORDER BY created_at DESC").all();
  }
  json(res, 200, { users: rows });
}

export async function patchUser(req, res) {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const { id } = req.params;
  if (currentUser.id !== id && currentUser.role !== "ADMIN") return json(res, 403, { error: "Forbidden" });
  const { name, role } = await readJson(req);
  if (role && currentUser.role !== "ADMIN") return json(res, 403, { error: "Cannot change role" });
  if (name) db.prepare("UPDATE users SET name=? WHERE id=?").run(name, id);
  if (role) db.prepare("UPDATE users SET role=? WHERE id=?").run(role, id);
  json(res, 200, db.prepare("SELECT id,name,email,role FROM users WHERE id=?").get(id));
}

// ── DASHBOARD DATA ────────────────────────────────────────────────────────────

export function getDashboard(req, res) {
  const user = requireAuth(req, res);
  if (!user) return;
  const enrollments = db.prepare(`
    SELECT e.*, c.title, c.slug, c.level,
      (SELECT COUNT(*) FROM lessons l WHERE l.course_id=c.id) AS total_lessons
    FROM enrollments e JOIN courses c ON c.id=e.course_id
    WHERE e.user_id=? AND e.status='ACTIVE'
    ORDER BY e.enrolled_at DESC
  `).all(user.id);

  for (const e of enrollments) {
    const lessons = db.prepare("SELECT id FROM lessons WHERE course_id=?").all(e.course_id);
    const ids = lessons.map(l => `'${l.id}'`).join(",");
    e.completed_lessons = ids
      ? db.prepare(`SELECT COUNT(*) AS n FROM progress WHERE user_id=? AND lesson_id IN (${ids}) AND completed=1`).get(user.id).n
      : 0;
    e.progress = e.total_lessons > 0 ? Math.round((e.completed_lessons / e.total_lessons) * 100) : 0;
  }

  json(res, 200, { enrollments });
}

export function getAdminStats(req, res) {
  const user = requireAdmin(req, res);
  if (!user) return;
  const stats = {
    total_courses: db.prepare("SELECT COUNT(*) AS n FROM courses").get().n,
    published_courses: db.prepare("SELECT COUNT(*) AS n FROM courses WHERE status='PUBLISHED'").get().n,
    total_users: db.prepare("SELECT COUNT(*) AS n FROM users").get().n,
    total_enrollments: db.prepare("SELECT COUNT(*) AS n FROM enrollments WHERE status='ACTIVE'").get().n,
    recent_courses: db.prepare(`
      SELECT c.*, (SELECT COUNT(*) FROM lessons l WHERE l.course_id=c.id) AS lesson_count,
        (SELECT COUNT(*) FROM enrollments e WHERE e.course_id=c.id) AS enrollment_count
      FROM courses c ORDER BY c.created_at DESC LIMIT 5
    `).all(),
  };
  json(res, 200, stats);
}
