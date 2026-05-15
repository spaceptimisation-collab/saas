// CourseHub SPA — vanilla JS, zero dependencies

// ── State ─────────────────────────────────────────────────────────────────────
const state = { user: null, route: null };

// ── API ───────────────────────────────────────────────────────────────────────
async function api(method, path, body) {
  const opts = { method, headers: {} };
  if (body instanceof FormData) {
    opts.body = body;
  } else if (body) {
    opts.headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  }
  const res = await fetch("/api" + path, opts);
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function toast(msg, type = "success") {
  let cont = document.getElementById("toast-container");
  if (!cont) { cont = el("div", { id: "toast-container", class: "toast-container" }); document.body.appendChild(cont); }
  const t = el("div", { class: `toast toast-${type}` }, msg);
  cont.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

// ── DOM helpers ───────────────────────────────────────────────────────────────
function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else if (k === "style") Object.assign(e.style, v);
    else if (k.startsWith("on")) e[k] = v;
    else e.setAttribute(k, v);
  }
  for (const c of children) {
    if (c == null) continue;
    e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  }
  return e;
}

function html(str) { const d = document.createElement("div"); d.innerHTML = str; return d; }
function $(s, ctx = document) { return ctx.querySelector(s); }
function $$(s, ctx = document) { return [...ctx.querySelectorAll(s)]; }
function formatPrice(p) { return p === 0 ? "Free" : "$" + p.toFixed(2); }
function formatDuration(m) { if (!m) return ""; return m < 60 ? `${m}m` : `${Math.floor(m/60)}h ${m%60 ? m%60+"m" : ""}`.trim(); }
function formatSize(b) { if (!b) return ""; return b < 1024 ? b+" B" : b < 1048576 ? (b/1024).toFixed(1)+" KB" : (b/1048576).toFixed(1)+" MB"; }
function icon(name, size = 20) {
  const icons = {
    book: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    home: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`,
    users: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    logout: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
    check: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20,6 9,17 4,12"/></svg>`,
    circle: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>`,
    play: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="10,8 16,12 10,16"/></svg>`,
    file: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>`,
    upload: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16,16 12,12 8,16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>`,
    plus: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    trash: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/><path d="M10,11v6"/><path d="M14,11v6"/><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1v2"/></svg>`,
    pencil: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    arrow_left: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12,19 5,12 12,5"/></svg>`,
    arrow_right: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12,5 19,12 12,19"/></svg>`,
    lock: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    eye: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
    chart: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    headphones: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
    image: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg>`,
  };
  return icons[name] ?? icons.file;
}

// ── Router ────────────────────────────────────────────────────────────────────
const routes = [];
function route(pattern, handler) {
  const keys = [];
  const rx = new RegExp("^" + pattern.replace(/:([^/]+)/g, (_, k) => { keys.push(k); return "([^/]+)"; }) + "(?:\\?.*)?$");
  routes.push({ rx, keys, handler });
}

function navigate(path, push = true) {
  if (push) history.pushState(null, "", path);
  const url = new URL(location.href);
  const pathname = url.pathname;
  for (const { rx, keys, handler } of routes) {
    const m = pathname.match(rx);
    if (m) {
      const params = {};
      keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
      handler(params, Object.fromEntries(url.searchParams));
      return;
    }
  }
  render404();
}

window.addEventListener("popstate", () => navigate(location.pathname + location.search, false));

document.addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!a) return;
  const href = a.getAttribute("href");
  if (href.startsWith("/") && !href.startsWith("//")) {
    e.preventDefault();
    navigate(href);
  }
});

// ── Render helpers ────────────────────────────────────────────────────────────
const app = () => document.getElementById("app");

function renderNavbar() {
  const { user } = state;
  const isAdmin = user?.role === "ADMIN" || user?.role === "INSTRUCTOR";
  return `
    <nav class="navbar">
      <div class="container">
        <a href="/" class="navbar-brand">${icon("book", 18)} CourseHub</a>
        <div class="navbar-nav">
          <a href="/courses">Browse Courses</a>
          ${user ? `<a href="/dashboard">My Learning</a>` : ""}
          ${isAdmin ? `<a href="/admin">Admin</a>` : ""}
        </div>
        <div class="navbar-actions">
          ${user
            ? `<span class="text-sm text-muted">${user.name}</span>
               <button class="btn btn-ghost btn-sm" onclick="handleLogout()">${icon("logout", 16)}</button>`
            : `<a href="/login" class="btn btn-outline btn-sm">Sign in</a>
               <a href="/register" class="btn btn-primary btn-sm">Get started</a>`}
        </div>
      </div>
    </nav>`;
}

async function handleLogout() {
  await api("POST", "/logout");
  state.user = null;
  navigate("/");
}
window.handleLogout = handleLogout;

// ── HOME ──────────────────────────────────────────────────────────────────────
route("/", async () => {
  const [{ data: cData }, { data: stats }] = await Promise.all([
    api("GET", "/courses?limit=6"),
    api("GET", "/admin/stats").catch(() => ({ data: { total_courses: 0, total_users: 0, total_enrollments: 0 } })),
  ]);
  const courses = cData.courses ?? [];

  app().innerHTML = renderNavbar() + `
    <section class="hero">
      <div class="container">
        <h1>Learn Without Limits on <span>CourseHub</span></h1>
        <p>Access high-quality courses in web development, design, business, and more.</p>
        <div class="hero-actions">
          <a href="/courses" class="btn btn-primary btn-lg">${icon("book", 18)} Browse Courses</a>
          ${!state.user ? `<a href="/register" class="btn btn-outline btn-lg">Start for free</a>` : ""}
        </div>
      </div>
    </section>

    <section class="stats-bar">
      <div class="container">
        <div><div class="stat-value">${stats.published_courses ?? 0}+</div><div class="stat-label">Courses</div></div>
        <div><div class="stat-value">${stats.total_users ?? 0}+</div><div class="stat-label">Students</div></div>
        <div><div class="stat-value">${stats.total_enrollments ?? 0}+</div><div class="stat-label">Enrollments</div></div>
      </div>
    </section>

    <section style="padding:3rem 0">
      <div class="container">
        <div class="flex-between mb-6">
          <div><h2 class="section-title" style="font-size:1.4rem">Featured Courses</h2></div>
          <a href="/courses" class="btn btn-outline btn-sm">View all →</a>
        </div>
        <div class="grid-3">${courses.map(renderCourseCard).join("") || `<p class="text-muted">No published courses yet.</p>`}</div>
      </div>
    </section>
    ${renderFooter()}`;
});

function renderCourseCard(c) {
  return `
    <div class="card course-card" onclick="navigate('/courses/${c.slug}')">
      <div class="course-thumb">${icon("book", 48)}</div>
      <div class="course-info">
        <div class="flex-between mb-2">
          <span class="badge badge-outline">${c.level.toLowerCase()}</span>
          <span class="course-price">${formatPrice(c.price)}</span>
        </div>
        <div class="course-title">${c.title}</div>
        <div class="course-desc">${c.description}</div>
        <div class="course-meta">
          <span>${c.lesson_count ?? 0} lessons</span>
          <span>${c.enrollment_count ?? 0} students</span>
        </div>
        ${c.tags?.length ? `<div class="course-tags">${c.tags.slice(0,3).map(t => `<span class="badge badge-secondary">${t}</span>`).join("")}</div>` : ""}
      </div>
    </div>`;
}

function renderFooter() {
  return `<footer style="border-top:1px solid var(--border);padding:2rem 0;text-align:center;color:var(--muted);font-size:.875rem">
    © ${new Date().getFullYear()} CourseHub. All rights reserved.
  </footer>`;
}

// ── COURSES LIST ──────────────────────────────────────────────────────────────
route("/courses", async (_, q) => {
  const params = new URLSearchParams(q).toString();
  const { data } = await api("GET", `/courses${params ? "?" + params : ""}`);
  const courses = data.courses ?? [];

  app().innerHTML = renderNavbar() + `
    <div class="container" style="padding-top:2.5rem;padding-bottom:3rem">
      <div class="page-header">
        <div>
          <h1 class="page-title">All Courses</h1>
          <p class="page-sub">${data.total ?? 0} courses available</p>
        </div>
      </div>
      <form class="flex gap-2 mb-6" onsubmit="submitCourseFilter(event)" style="flex-wrap:wrap">
        <input class="input" name="q" placeholder="Search courses…" value="${q.q ?? ""}" style="max-width:260px">
        <select class="select" name="level">
          <option value="">All levels</option>
          <option ${q.level === "BEGINNER" ? "selected" : ""} value="BEGINNER">Beginner</option>
          <option ${q.level === "INTERMEDIATE" ? "selected" : ""} value="INTERMEDIATE">Intermediate</option>
          <option ${q.level === "ADVANCED" ? "selected" : ""} value="ADVANCED">Advanced</option>
        </select>
        <button class="btn btn-primary" type="submit">Filter</button>
        ${q.q || q.level ? `<a href="/courses" class="btn btn-outline">Clear</a>` : ""}
      </form>
      ${courses.length
        ? `<div class="grid-3">${courses.map(renderCourseCard).join("")}</div>`
        : `<div class="empty-state">${icon("book", 48)}<p>No courses found.</p></div>`}
    </div>
    ${renderFooter()}`;
});

window.submitCourseFilter = function(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const p = new URLSearchParams();
  if (fd.get("q")) p.set("q", fd.get("q"));
  if (fd.get("level")) p.set("level", fd.get("level"));
  navigate("/courses" + (p.toString() ? "?" + p : ""));
};

// ── COURSE DETAIL ─────────────────────────────────────────────────────────────
route("/courses/:slug", async ({ slug }) => {
  const { data: course, ok } = await api("GET", `/courses/${slug}`);
  if (!ok) { render404(); return; }

  let isEnrolled = false;
  if (state.user) {
    const { data: pr } = await api("GET", `/progress?courseId=${course.id}`);
    isEnrolled = (await api("GET", `/dashboard`)).data.enrollments?.some(e => e.course_id === course.id && e.status === "ACTIVE");
  }

  const totalDur = course.lessons?.reduce((s, l) => s + (l.duration_min ?? 0), 0) ?? 0;

  app().innerHTML = renderNavbar() + `
    <div style="background:linear-gradient(135deg,var(--primary-light),var(--bg));border-bottom:1px solid var(--border);padding:2.5rem 0">
      <div class="container" style="display:grid;grid-template-columns:1fr 300px;gap:2rem;align-items:start">
        <div>
          <div class="flex gap-2 mb-3">
            <span class="badge badge-outline">${course.level.toLowerCase()}</span>
            ${(course.tags ?? []).slice(0,3).map(t => `<span class="badge badge-secondary">${t}</span>`).join("")}
          </div>
          <h1 style="font-size:2rem;font-weight:800;margin-bottom:.75rem">${course.title}</h1>
          <p style="color:var(--muted);line-height:1.7;max-width:600px">${course.description}</p>
          <div class="flex gap-4 mt-4 text-sm text-muted">
            ${icon("book", 16)} ${course.lessons?.length ?? 0} lessons
            ${totalDur ? `&nbsp;&nbsp;${icon("circle", 16)} ${formatDuration(totalDur)} total` : ""}
            &nbsp;&nbsp;${icon("users", 16)} ${course.enrollment_count ?? 0} students
          </div>
        </div>
        <div class="card" style="padding:1.5rem">
          <p style="font-size:2rem;font-weight:800;color:var(--primary);text-align:center;margin-bottom:1rem">${formatPrice(course.price)}</p>
          ${isEnrolled
            ? `<a href="/courses/${slug}/${course.lessons?.[0]?.id ?? ""}" class="btn btn-success btn-full btn-lg">${icon("play", 18)} Continue Learning</a>
               <p class="text-center text-xs mt-2" style="color:var(--success)">✓ You're enrolled</p>`
            : `<button class="btn btn-primary btn-full btn-lg" onclick="handleEnroll('${course.id}','${slug}')">
                ${course.is_free ? "Enroll for Free" : "Enroll Now"}</button>`}
          <div class="mt-4 text-sm text-muted" style="display:flex;flex-direction:column;gap:.4rem">
            <span>${icon("book", 14)} ${course.lessons?.length ?? 0} lessons</span>
            ${totalDur ? `<span>${icon("circle", 14)} ${formatDuration(totalDur)}</span>` : ""}
          </div>
        </div>
      </div>
    </div>
    <div class="container" style="padding:2.5rem 0">
      <h2 class="section-title">Course Curriculum</h2>
      <div style="display:flex;flex-direction:column;gap:.5rem">
        ${(course.lessons ?? []).map(l => {
          const canAccess = isEnrolled || l.is_preview;
          return `
            <div class="card" style="overflow:hidden">
              <div style="display:flex;align-items:center;justify-content:space-between;padding:1rem 1.25rem;background:var(--muted-bg)">
                <div class="flex gap-3 align-center">
                  <span class="text-xs text-muted" style="width:1.5rem;text-align:right">${l.lesson_order}.</span>
                  ${canAccess
                    ? `<a href="/courses/${slug}/${l.id}" style="font-weight:500;font-size:.9rem">${l.title}</a>`
                    : `<span style="font-weight:500;font-size:.9rem;color:var(--muted)">${l.title}</span>`}
                  ${l.is_preview ? `<span class="badge badge-primary" style="font-size:.65rem">Preview</span>` : ""}
                </div>
                <div class="flex gap-2 align-center text-xs text-muted">
                  ${l.duration_min ? `<span>${l.duration_min}m</span>` : ""}
                  ${!canAccess ? icon("lock", 14) : ""}
                </div>
              </div>
            </div>`;
        }).join("")}
      </div>
    </div>
    ${renderFooter()}`;
});

window.handleEnroll = async function(courseId, slug) {
  if (!state.user) { navigate("/login"); return; }
  const { ok } = await api("POST", "/enrollment", { courseId });
  if (ok) { toast("Enrolled successfully!"); navigate(`/courses/${slug}`); }
  else toast("Enrollment failed.", "error");
};

// ── LESSON VIEWER ─────────────────────────────────────────────────────────────
route("/courses/:slug/:lessonId", async ({ slug, lessonId }) => {
  if (!state.user) { navigate("/login"); return; }
  const [{ data: course, ok }, { data: progData }, { data: dash }] = await Promise.all([
    api("GET", `/courses/${slug}`),
    api("GET", `/progress?courseId=`).then(() => api("GET", `/courses/${slug}`)),
    api("GET", "/dashboard"),
  ]);
  if (!ok) { render404(); return; }

  const enrollment = dash.enrollments?.find(e => e.course_id === course.id && e.status === "ACTIVE");
  const lesson = course.lessons?.find(l => l.id === lessonId);
  if (!lesson) { render404(); return; }
  if (!enrollment && !lesson.is_preview) { navigate(`/courses/${slug}`); return; }

  const { data: progress } = await api("GET", `/progress?courseId=${course.id}`);
  const completedSet = new Set((progress ?? []).filter(p => p.completed).map(p => p.lesson_id));

  const idx = course.lessons.findIndex(l => l.id === lessonId);
  const prev = idx > 0 ? course.lessons[idx - 1] : null;
  const next = idx < course.lessons.length - 1 ? course.lessons[idx + 1] : null;
  const pct = course.lessons.length ? Math.round(completedSet.size / course.lessons.length * 100) : 0;

  app().innerHTML = `
    <div class="top-bar">
      <a href="/courses/${slug}" class="btn btn-ghost btn-sm">${icon("arrow_left", 16)} ${course.title}</a>
      <div style="flex:1;margin:0 1rem;display:flex;align-items:center;gap:.75rem">
        <div class="progress-bar-wrap" style="flex:1;max-width:240px">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>
        <span class="text-xs text-muted">${completedSet.size}/${course.lessons.length}</span>
      </div>
      <div class="flex gap-1">
        ${prev ? `<a href="/courses/${slug}/${prev.id}" class="btn btn-ghost btn-icon" title="Previous">${icon("arrow_left", 16)}</a>` : ""}
        ${next ? `<a href="/courses/${slug}/${next.id}" class="btn btn-ghost btn-icon" title="Next">${icon("arrow_right", 16)}</a>` : ""}
      </div>
    </div>
    <div class="lesson-layout">
      <aside class="lesson-sidebar">
        <div style="padding:.75rem 1rem;border-bottom:1px solid var(--border);font-size:.7rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.05em">Contents</div>
        <nav>
          ${course.lessons.map(l => `
            <a href="/courses/${slug}/${l.id}" class="lesson-nav-item ${l.id === lessonId ? "active" : ""}">
              <span class="${completedSet.has(l.id) ? "check" : ""}" style="width:18px;flex-shrink:0;color:${completedSet.has(l.id) ? "var(--success)" : "var(--muted)"}">
                ${completedSet.has(l.id) ? icon("check", 14) : `<span style="font-size:.75rem;color:var(--muted)">${l.lesson_order}</span>`}
              </span>
              <span style="line-height:1.4;font-size:.8rem">${l.title}</span>
            </a>`).join("")}
        </nav>
      </aside>
      <main class="lesson-main">
        <h1 style="font-size:1.5rem;font-weight:700;margin-bottom:.5rem">${lesson.title}</h1>
        ${lesson.description ? `<p class="text-muted text-sm mb-6">${lesson.description}</p>` : ""}

        <div style="display:flex;flex-direction:column;gap:1.5rem">
          ${lesson.contents?.length
            ? lesson.contents.map(c => renderContent(c)).join("")
            : `<div class="empty-state">${icon("book", 40)}<p>No content yet.</p></div>`}
        </div>

        <div class="flex-between mt-8" style="padding-top:1.5rem;border-top:1px solid var(--border)">
          <div>${prev ? `<a href="/courses/${slug}/${prev.id}" class="btn btn-outline">${icon("arrow_left", 16)} Previous</a>` : ""}</div>
          <button class="btn ${completedSet.has(lessonId) ? "btn-success" : "btn-outline"}" id="progress-btn"
            onclick="toggleProgress('${lessonId}', ${completedSet.has(lessonId)}, '${slug}', '${lessonId}')">
            ${completedSet.has(lessonId) ? icon("check", 16) + " Completed" : icon("circle", 16) + " Mark complete"}
          </button>
          <div>${next ? `<a href="/courses/${slug}/${next.id}" class="btn btn-primary">Next ${icon("arrow_right", 16)}</a>` : ""}</div>
        </div>
      </main>
    </div>`;
});

function renderContent(c) {
  switch (c.type) {
    case "VIDEO": return `
      <div class="card content-video">
        <video src="${c.url}" controls controlsList="nodownload" preload="metadata"></video>
        <div class="content-video-label">${icon("play", 14)} ${c.title}</div>
      </div>`;
    case "AUDIO": return `
      <div class="content-audio">
        <div class="flex gap-3 align-center mb-3">
          ${icon("headphones", 32)}
          <div><div class="font-semibold text-sm">${c.title}</div>
            ${c.file_size ? `<div class="text-xs text-muted">${formatSize(c.file_size)}</div>` : ""}
          </div>
        </div>
        <audio src="${c.url}" controls></audio>
      </div>`;
    case "PDF": return `
      <div class="card" style="overflow:hidden">
        <div class="flex-between" style="padding:.75rem 1rem;background:var(--muted-bg);border-bottom:1px solid var(--border)">
          <div class="flex gap-2 align-center">${icon("file", 16)}<span class="text-sm font-semibold">${c.title}</span></div>
          <a href="${c.url}" target="_blank" class="btn btn-outline btn-sm">Open ↗</a>
        </div>
        <iframe src="${c.url}#toolbar=0" style="width:100%;height:600px;border:none"></iframe>
      </div>`;
    case "IMAGE": return `
      <div class="card" style="overflow:hidden">
        <div style="padding:.75rem 1rem;background:var(--muted-bg);border-bottom:1px solid var(--border)" class="flex gap-2 align-center">
          ${icon("image", 16)}<span class="text-sm font-semibold">${c.title}</span>
        </div>
        <div class="content-image"><img src="${c.url}" alt="${c.title}"></div>
      </div>`;
    default: return `
      <div class="card content-file">
        <div class="flex gap-3 align-center">${icon("file", 32)}
          <div><div class="font-semibold text-sm">${c.title}</div>
            <span class="badge badge-secondary mt-1">${c.type.toLowerCase()}</span>
            ${c.file_size ? ` <span class="text-xs text-muted">${formatSize(c.file_size)}</span>` : ""}
          </div>
        </div>
        <a href="${c.url}" target="_blank" download class="btn btn-outline btn-sm">Download</a>
      </div>`;
  }
}

window.toggleProgress = async function(lessonId, wasCompleted, slug, currentLessonId) {
  const btn = document.getElementById("progress-btn");
  btn.disabled = true;
  const { ok } = await api("POST", "/progress", { lessonId, completed: !wasCompleted });
  if (ok) navigate(`/courses/${slug}/${currentLessonId}`, false);
  btn.disabled = false;
};

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
route("/dashboard", async () => {
  if (!state.user) { navigate("/login"); return; }
  const { data } = await api("GET", "/dashboard");
  const enrollments = data.enrollments ?? [];
  const active = enrollments.filter(e => e.progress < 100);
  const done = enrollments.filter(e => e.progress === 100);

  app().innerHTML = renderNavbar() + `
    <div class="container" style="padding:2.5rem 0">
      <div class="page-header">
        <div>
          <h1 class="page-title">My Learning</h1>
          <p class="page-sub">Welcome back, ${state.user.name}</p>
        </div>
      </div>

      <div class="grid-4 mb-6">
        ${[["Enrolled", enrollments.length], ["In Progress", active.length], ["Completed", done.length]].map(([l,v]) => `
          <div class="card" style="padding:1.25rem;text-align:center">
            <div style="font-size:1.75rem;font-weight:800;color:var(--primary)">${v}</div>
            <div class="text-xs text-muted">${l}</div>
          </div>`).join("")}
      </div>

      ${enrollments.length === 0 ? `
        <div class="empty-state">${icon("book", 48)}
          <p class="mb-4">No enrolled courses yet.</p>
          <a href="/courses" class="btn btn-primary">Browse Courses</a>
        </div>` : `
        ${active.length ? `
          <h2 class="section-title mb-4">In Progress</h2>
          <div class="grid-3 mb-6">
            ${active.map(e => `
              <div class="card" style="padding:1.25rem">
                <div style="font-weight:600;margin-bottom:.35rem">${e.title}</div>
                <div class="text-xs text-muted mb-3">${e.completed_lessons}/${e.total_lessons} lessons · ${e.progress}%</div>
                <div class="progress-bar-wrap mb-3"><div class="progress-bar-fill" style="width:${e.progress}%"></div></div>
                <a href="/courses/${e.slug}" class="btn btn-primary btn-full btn-sm">Continue ${icon("arrow_right", 14)}</a>
              </div>`).join("")}
          </div>` : ""}
        ${done.length ? `
          <h2 class="section-title mb-4">Completed</h2>
          <div class="grid-3">
            ${done.map(e => `
              <div class="card" style="padding:1.25rem;opacity:.85">
                <div class="flex-between mb-3">
                  <span style="font-weight:600">${e.title}</span>
                  <span style="color:var(--success)">${icon("check", 18)}</span>
                </div>
                <a href="/courses/${e.slug}" class="btn btn-outline btn-full btn-sm">Review</a>
              </div>`).join("")}
          </div>` : ""}
      `}
      <div class="mt-8 text-center">
        <a href="/courses" class="btn btn-outline">${icon("book", 16)} Browse more courses</a>
      </div>
    </div>
    ${renderFooter()}`;
});

// ── AUTH PAGES ────────────────────────────────────────────────────────────────
route("/login", () => {
  if (state.user) { navigate("/dashboard"); return; }
  app().innerHTML = `
    <div class="auth-page">
      <div class="auth-box">
        <div class="auth-logo">${icon("book", 24)} CourseHub</div>
        <div class="card">
          <div class="card-header"><div class="card-title">Welcome back</div><div class="text-sm text-muted">Sign in to your account</div></div>
          <div class="card-body">
            <form id="login-form" onsubmit="handleLogin(event)" style="display:flex;flex-direction:column;gap:1rem">
              <div class="form-group"><label class="label">Email</label><input class="input" type="email" name="email" placeholder="you@example.com" required></div>
              <div class="form-group"><label class="label">Password</label><input class="input" type="password" name="password" placeholder="••••••••" required></div>
              <div id="login-error"></div>
              <button class="btn btn-primary btn-full" type="submit">Sign in</button>
            </form>
            <p class="text-center text-sm text-muted mt-4">No account? <a href="/register">Create one</a></p>
            <div class="auth-demo"><strong>Demo accounts:</strong>Admin: admin@coursehub.com / admin123!<br>Student: student@coursehub.com / student123!</div>
          </div>
        </div>
      </div>
    </div>`;
});

window.handleLogin = async function(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const btn = e.target.querySelector("button[type=submit]");
  btn.innerHTML = `<span class="spinner"></span> Signing in…`; btn.disabled = true;
  const { ok, data } = await api("POST", "/login", { email: fd.get("email"), password: fd.get("password") });
  if (ok) {
    state.user = data.user;
    navigate("/dashboard");
  } else {
    document.getElementById("login-error").innerHTML = `<div class="alert alert-error">${data.error ?? "Invalid credentials"}</div>`;
    btn.innerHTML = "Sign in"; btn.disabled = false;
  }
};

route("/register", () => {
  if (state.user) { navigate("/dashboard"); return; }
  app().innerHTML = `
    <div class="auth-page">
      <div class="auth-box">
        <div class="auth-logo">${icon("book", 24)} CourseHub</div>
        <div class="card">
          <div class="card-header"><div class="card-title">Create account</div><div class="text-sm text-muted">Join thousands of learners</div></div>
          <div class="card-body">
            <form onsubmit="handleRegister(event)" style="display:flex;flex-direction:column;gap:1rem">
              <div class="form-group"><label class="label">Name</label><input class="input" name="name" placeholder="John Doe" required></div>
              <div class="form-group"><label class="label">Email</label><input class="input" type="email" name="email" placeholder="you@example.com" required></div>
              <div class="form-group"><label class="label">Password</label><input class="input" type="password" name="password" placeholder="Min. 6 characters" required minlength="6"></div>
              <div id="reg-error"></div>
              <button class="btn btn-primary btn-full" type="submit">Create account</button>
            </form>
            <p class="text-center text-sm text-muted mt-4">Already have an account? <a href="/login">Sign in</a></p>
          </div>
        </div>
      </div>
    </div>`;
});

window.handleRegister = async function(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const btn = e.target.querySelector("button");
  btn.innerHTML = `<span class="spinner"></span>`; btn.disabled = true;
  const { ok, data } = await api("POST", "/register", { name: fd.get("name"), email: fd.get("email"), password: fd.get("password") });
  if (ok) { toast("Account created! Please sign in."); navigate("/login"); }
  else { document.getElementById("reg-error").innerHTML = `<div class="alert alert-error">${data.error}</div>`; btn.innerHTML = "Create account"; btn.disabled = false; }
};

// ── ADMIN ─────────────────────────────────────────────────────────────────────
function renderAdminLayout(activeSection, content) {
  const links = [
    { href: "/admin", label: "Overview", ico: "chart" },
    { href: "/admin/courses", label: "Courses", ico: "book" },
    { href: "/admin/users", label: "Users", ico: "users" },
    { href: "/admin/content", label: "Content Import", ico: "upload" },
  ];
  return `
    <div class="admin-layout">
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="sidebar-title">${icon("book", 16)} CourseHub</div>
          <div class="sidebar-sub">Admin Panel</div>
        </div>
        <nav class="sidebar-nav">
          ${links.map(l => `<a href="${l.href}" class="sidebar-link ${activeSection === l.href ? "active" : ""}">${icon(l.ico, 16)} ${l.label}</a>`).join("")}
        </nav>
        <div class="sidebar-footer">
          <a href="/dashboard" class="sidebar-link text-xs">← Back to app</a>
        </div>
      </aside>
      <main class="admin-main">${content}</main>
    </div>`;
}

route("/admin", async () => {
  if (!state.user || (state.user.role !== "ADMIN" && state.user.role !== "INSTRUCTOR")) { navigate("/dashboard"); return; }
  const { data } = await api("GET", "/admin/stats");

  app().innerHTML = renderAdminLayout("/admin", `
    <div class="page-header">
      <div><h1 class="page-title">Overview</h1><p class="page-sub">Platform at a glance</p></div>
      <a href="/admin/courses/new" class="btn btn-primary">${icon("plus", 16)} New Course</a>
    </div>
    <div class="grid-4 mb-6">
      ${[["Total Courses", data.total_courses], ["Published", data.published_courses], ["Users", data.total_users], ["Enrollments", data.total_enrollments]].map(([l,v]) => `
        <div class="card" style="padding:1.25rem">
          <div class="text-xs text-muted mb-1">${l}</div>
          <div style="font-size:1.75rem;font-weight:800">${v}</div>
        </div>`).join("")}
    </div>
    <div class="card">
      <div class="card-header flex-between"><span class="card-title">Recent Courses</span><a href="/admin/courses" class="btn btn-ghost btn-sm">View all →</a></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Title</th><th>Status</th><th>Lessons</th><th>Students</th><th></th></tr></thead>
          <tbody>
            ${(data.recent_courses ?? []).map(c => `
              <tr>
                <td><div style="font-weight:500">${c.title}</div><div class="text-xs text-muted">${c.slug}</div></td>
                <td><span class="badge ${c.status === "PUBLISHED" ? "badge-success" : c.status === "DRAFT" ? "badge-warning" : "badge-secondary"}">${c.status.toLowerCase()}</span></td>
                <td>${c.lesson_count}</td>
                <td>${c.enrollment_count}</td>
                <td><a href="/admin/courses/${c.id}/edit" class="btn btn-ghost btn-sm">${icon("pencil", 14)}</a></td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>`);
});

route("/admin/courses", async () => {
  if (!state.user || (state.user.role !== "ADMIN" && state.user.role !== "INSTRUCTOR")) { navigate("/dashboard"); return; }
  const { data } = await api("GET", "/courses?status=all&limit=100");
  const courses = data.courses ?? [];

  app().innerHTML = renderAdminLayout("/admin/courses", `
    <div class="page-header">
      <div><h1 class="page-title">Courses</h1><p class="page-sub">${courses.length} total</p></div>
      <a href="/admin/courses/new" class="btn btn-primary">${icon("plus", 16)} New Course</a>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Title</th><th>Level</th><th>Status</th><th>Price</th><th>Lessons</th><th>Students</th><th>Actions</th></tr></thead>
          <tbody>
            ${courses.map(c => `
              <tr>
                <td><div style="font-weight:500">${c.title}</div><div class="text-xs text-muted">${c.slug}</div></td>
                <td><span class="badge badge-outline">${c.level.toLowerCase()}</span></td>
                <td><span class="badge ${c.status === "PUBLISHED" ? "badge-success" : c.status === "DRAFT" ? "badge-warning" : "badge-secondary"}">${c.status.toLowerCase()}</span></td>
                <td>${formatPrice(c.price)}</td>
                <td>${c.lesson_count ?? 0}</td>
                <td>${c.enrollment_count ?? 0}</td>
                <td>
                  <div class="flex gap-1">
                    <a href="/courses/${c.slug}" class="btn btn-ghost btn-icon btn-sm" title="Preview">${icon("eye", 14)}</a>
                    <a href="/admin/courses/${c.id}/edit" class="btn btn-ghost btn-icon btn-sm" title="Edit">${icon("pencil", 14)}</a>
                    <button class="btn btn-ghost btn-icon btn-sm" style="color:var(--danger)" onclick="deleteCourse('${c.id}')" title="Delete">${icon("trash", 14)}</button>
                  </div>
                </td>
              </tr>`).join("")}
            ${courses.length === 0 ? `<tr><td colspan="7" class="text-center text-muted">No courses yet. <a href="/admin/courses/new">Create one</a></td></tr>` : ""}
          </tbody>
        </table>
      </div>
    </div>`);
});

window.deleteCourse = async function(id) {
  if (!confirm("Delete this course? This cannot be undone.")) return;
  const { ok } = await api("DELETE", `/courses/${id}`);
  if (ok) { toast("Course deleted."); navigate("/admin/courses"); }
  else toast("Delete failed.", "error");
};

route("/admin/courses/new", () => {
  if (!state.user || (state.user.role !== "ADMIN" && state.user.role !== "INSTRUCTOR")) { navigate("/dashboard"); return; }
  app().innerHTML = renderAdminLayout("/admin/courses", `
    <div style="max-width:640px">
      <div class="flex gap-3 align-center mb-6">
        <a href="/admin/courses" class="btn btn-ghost btn-icon">${icon("arrow_left", 16)}</a>
        <div><h1 class="page-title">New Course</h1></div>
      </div>
      <div class="card">
        <div class="card-body">
          <form onsubmit="submitNewCourse(event)" style="display:flex;flex-direction:column;gap:1rem">
            <div class="form-group"><label class="label">Title *</label><input class="input" name="title" placeholder="e.g. Introduction to React" required></div>
            <div class="form-group"><label class="label">Description *</label><textarea class="textarea" name="description" rows="4" placeholder="What will students learn?" required></textarea></div>
            <div class="grid-2">
              <div class="form-group"><label class="label">Level</label>
                <select class="select w-full" name="level"><option value="BEGINNER">Beginner</option><option value="INTERMEDIATE">Intermediate</option><option value="ADVANCED">Advanced</option></select>
              </div>
              <div class="form-group"><label class="label">Status</label>
                <select class="select w-full" name="status"><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></select>
              </div>
            </div>
            <div class="grid-2">
              <div class="form-group"><label class="label">Price (USD)</label><input class="input" name="price" type="number" min="0" step="0.01" value="0"></div>
              <div class="form-group" style="justify-content:flex-end"><label class="checkbox-label"><input type="checkbox" name="isFree" checked> Free course</label></div>
            </div>
            <div class="form-group"><label class="label">Tags (comma-separated)</label><input class="input" name="tags" placeholder="React, JavaScript, Web Dev"></div>
            <div id="new-course-error"></div>
            <div class="flex gap-2">
              <button class="btn btn-primary" type="submit">Create Course</button>
              <a href="/admin/courses" class="btn btn-outline">Cancel</a>
            </div>
          </form>
        </div>
      </div>
    </div>`);
});

window.submitNewCourse = async function(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const btn = e.target.querySelector("button[type=submit]");
  btn.disabled = true;
  const tags = fd.get("tags").split(",").map(t => t.trim()).filter(Boolean);
  const { ok, data } = await api("POST", "/courses", {
    title: fd.get("title"), description: fd.get("description"),
    level: fd.get("level"), status: fd.get("status"),
    price: parseFloat(fd.get("price")) || 0,
    isFree: fd.get("isFree") === "on", tags,
  });
  if (ok) { toast("Course created!"); navigate(`/admin/courses/${data.id}/edit`); }
  else { document.getElementById("new-course-error").innerHTML = `<div class="alert alert-error">${data.error}</div>`; btn.disabled = false; }
};

route("/admin/courses/:id/edit", async ({ id }) => {
  if (!state.user || (state.user.role !== "ADMIN" && state.user.role !== "INSTRUCTOR")) { navigate("/dashboard"); return; }
  const { data: course, ok } = await api("GET", `/courses/${id}`);
  if (!ok) { render404(); return; }

  app().innerHTML = renderAdminLayout("/admin/courses", `
    <div style="max-width:900px">
      <div class="flex-between mb-6">
        <div class="flex gap-3 align-center">
          <a href="/admin/courses" class="btn btn-ghost btn-icon">${icon("arrow_left", 16)}</a>
          <div><h1 style="font-size:1.1rem;font-weight:700">${course.title}</h1><p class="text-xs text-muted">/courses/${course.slug}</p></div>
        </div>
        <div class="flex gap-2 align-center">
          <span class="badge ${course.status === "PUBLISHED" ? "badge-success" : "badge-warning"}">${course.status.toLowerCase()}</span>
          <a href="/courses/${course.slug}" target="_blank" class="btn btn-outline btn-sm">Preview ↗</a>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 280px;gap:1.5rem;align-items:start">
        <div style="display:flex;flex-direction:column;gap:1.5rem">
          <!-- Edit form -->
          <div class="card">
            <div class="card-header"><div class="card-title">Course Details</div></div>
            <div class="card-body">
              <form onsubmit="saveCourse(event,'${course.id}')" style="display:flex;flex-direction:column;gap:1rem">
                <div class="form-group"><label class="label">Title</label><input class="input" name="title" value="${course.title}" required></div>
                <div class="form-group"><label class="label">Description</label><textarea class="textarea" name="description" rows="3" required>${course.description}</textarea></div>
                <div class="grid-2">
                  <div class="form-group"><label class="label">Level</label>
                    <select class="select w-full" name="level">
                      ${["BEGINNER","INTERMEDIATE","ADVANCED"].map(l => `<option ${course.level===l?"selected":""} value="${l}">${l.toLowerCase()}</option>`).join("")}
                    </select>
                  </div>
                  <div class="form-group"><label class="label">Status</label>
                    <select class="select w-full" name="status">
                      ${["DRAFT","PUBLISHED","ARCHIVED"].map(s => `<option ${course.status===s?"selected":""} value="${s}">${s.toLowerCase()}</option>`).join("")}
                    </select>
                  </div>
                </div>
                <div class="grid-2">
                  <div class="form-group"><label class="label">Price</label><input class="input" type="number" name="price" value="${course.price}" min="0" step="0.01" ${course.is_free?"disabled":""}></div>
                  <div class="form-group" style="justify-content:flex-end"><label class="checkbox-label"><input type="checkbox" name="isFree" ${course.is_free?"checked":""} onchange="this.form.price.disabled=this.checked"> Free</label></div>
                </div>
                <div id="save-msg"></div>
                <div class="flex-between">
                  <button class="btn btn-primary btn-sm" type="submit">Save changes</button>
                  <button type="button" class="btn btn-danger btn-sm" onclick="deleteCourse('${course.id}')">${icon("trash", 14)} Delete</button>
                </div>
              </form>
            </div>
          </div>

          <!-- Lesson manager -->
          <div class="card" id="lesson-panel">
            <div class="card-header flex-between">
              <div class="card-title">Lessons (${course.lessons?.length ?? 0})</div>
              <button class="btn btn-outline btn-sm" onclick="openAddLesson('${course.id}')">${icon("plus", 14)} Add Lesson</button>
            </div>
            <div class="card-body" id="lessons-list">
              ${renderLessonList(course.lessons ?? [], course.slug)}
            </div>
          </div>
        </div>

        <div>
          <div class="card" style="padding:1.25rem">
            <div class="card-title mb-3">Stats</div>
            <div style="display:flex;flex-direction:column;gap:.75rem;font-size:.875rem">
              <div class="flex-between"><span class="text-muted">Lessons</span><strong>${course.lessons?.length ?? 0}</strong></div>
              <div class="flex-between"><span class="text-muted">Content items</span><strong>${course.lessons?.reduce((s,l)=>s+(l.contents?.length??0),0)??0}</strong></div>
              <div class="flex-between"><span class="text-muted">Tags</span><strong>${course.tags?.length ?? 0}</strong></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Lesson Modal -->
    <div id="lesson-modal" class="modal-overlay" style="display:none" onclick="if(event.target===this)this.style.display='none'">
      <div class="modal">
        <div class="modal-header"><span class="modal-title">New Lesson</span><button class="btn btn-ghost btn-icon" onclick="document.getElementById('lesson-modal').style.display='none'">✕</button></div>
        <div class="modal-body">
          <form id="lesson-form" onsubmit="submitLesson(event,'${course.id}')" style="display:flex;flex-direction:column;gap:1rem">
            <div class="form-group"><label class="label">Title *</label><input class="input" name="title" required></div>
            <div class="form-group"><label class="label">Description</label><textarea class="textarea" name="description" rows="2"></textarea></div>
            <div class="grid-2">
              <div class="form-group"><label class="label">Duration (min)</label><input class="input" type="number" name="duration" min="0"></div>
              <div class="form-group" style="justify-content:flex-end"><label class="checkbox-label"><input type="checkbox" name="isPreview"> Free preview</label></div>
            </div>
            <div id="lesson-error"></div>
            <button class="btn btn-primary btn-full" type="submit">Add Lesson</button>
          </form>
        </div>
      </div>
    </div>`);
});

function renderLessonList(lessons, slug) {
  if (!lessons.length) return `<p class="text-muted text-sm text-center" style="padding:1rem">No lessons yet.</p>`;
  return lessons.map(l => `
    <div class="card mb-2" style="background:var(--muted-bg)">
      <div style="padding:.75rem 1rem;display:flex;align-items:center;justify-content:space-between">
        <div class="flex gap-3 align-center">
          <span class="text-xs text-muted" style="width:1.5rem">${l.lesson_order}.</span>
          <div>
            <span style="font-weight:500;font-size:.875rem">${l.title}</span>
            ${l.is_preview ? `<span class="badge badge-primary" style="font-size:.65rem;margin-left:.4rem">Preview</span>` : ""}
            ${l.duration_min ? `<span class="text-xs text-muted"> · ${l.duration_min}m</span>` : ""}
          </div>
        </div>
        <button class="btn btn-ghost btn-icon btn-sm" style="color:var(--danger)" onclick="deleteLesson('${l.id}','${slug}')">${icon("trash", 14)}</button>
      </div>
      <div style="padding:0 1rem .75rem 3.5rem">
        ${(l.contents ?? []).map(c => `
          <div style="display:flex;align-items:center;justify-content:space-between;background:var(--bg);border-radius:6px;padding:.4rem .75rem;margin-bottom:.3rem;font-size:.8rem">
            <div class="flex gap-2 align-center">
              ${contentTypeIcon(c.type)}
              <span>${c.title}</span>
              ${c.file_size ? `<span class="text-xs text-muted">${formatSize(c.file_size)}</span>` : ""}
            </div>
            <button class="btn btn-ghost btn-icon" style="height:24px;width:24px;color:var(--danger)" onclick="deleteContent('${c.id}','${l.id}','${slug}')">${icon("trash", 12)}</button>
          </div>`).join("")}
        <label style="display:flex;align-items:center;gap:.5rem;font-size:.8rem;color:var(--muted);border:1px dashed var(--border);border-radius:6px;padding:.4rem .75rem;cursor:pointer;margin-top:.3rem">
          ${icon("upload", 14)} Upload content
          <input type="file" style="display:none" accept="video/*,audio/*,image/*,.pdf,.doc,.docx,.txt"
            onchange="uploadContent(event,'${l.id}','${slug}')">
        </label>
      </div>
    </div>`).join("");
}

function contentTypeIcon(type) {
  const map = { VIDEO: icon("play", 14), PDF: icon("file", 14), AUDIO: icon("headphones", 14), IMAGE: icon("image", 14) };
  return map[type] ?? icon("file", 14);
}

window.saveCourse = async function(e, id) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const btn = e.target.querySelector("button[type=submit]");
  btn.disabled = true;
  const { ok, data } = await api("PATCH", `/courses/${id}`, {
    title: fd.get("title"), description: fd.get("description"),
    level: fd.get("level"), status: fd.get("status"),
    price: parseFloat(fd.get("price")) || 0, is_free: fd.get("isFree") === "on" ? 1 : 0,
  });
  const msg = document.getElementById("save-msg");
  if (ok) msg.innerHTML = `<div class="alert alert-success">Saved.</div>`;
  else msg.innerHTML = `<div class="alert alert-error">${data.error}</div>`;
  btn.disabled = false;
  setTimeout(() => { msg.innerHTML = ""; }, 2500);
};

window.openAddLesson = function() { document.getElementById("lesson-modal").style.display = "flex"; };

window.submitLesson = async function(e, courseId) {
  e.preventDefault();
  const fd = new FormData(e.target);
  // compute next order from current list
  const rows = document.querySelectorAll("#lessons-list .card");
  const order = rows.length + 1;
  const { ok, data } = await api("POST", `/courses/${courseId}/lessons`, {
    title: fd.get("title"), description: fd.get("description") || undefined,
    duration: fd.get("duration") ? parseInt(fd.get("duration")) : undefined,
    order, isPreview: fd.get("isPreview") === "on",
  });
  if (ok) { document.getElementById("lesson-modal").style.display = "none"; navigate(`/admin/courses/${courseId}/edit`); }
  else document.getElementById("lesson-error").innerHTML = `<div class="alert alert-error">${data.error}</div>`;
};

window.deleteLesson = async function(lessonId, slug) {
  if (!confirm("Delete this lesson?")) return;
  await api("DELETE", `/lessons/${lessonId}`);
  navigate(location.pathname, false);
};

window.uploadContent = async function(e, lessonId, slug) {
  const file = e.target.files[0];
  if (!file) return;
  const label = e.target.parentElement;
  label.innerHTML = `${icon("upload", 14)} <span class="spinner spinner-dark"></span> Uploading…`;

  const fd = new FormData(); fd.append("file", file);
  const { ok: upOk, data: upData } = await api("POST", "/upload", fd);
  if (!upOk) { toast(upData.error ?? "Upload failed", "error"); navigate(location.pathname, false); return; }

  await api("POST", `/lessons/${lessonId}/content`, {
    type: upData.type, title: upData.originalName, url: upData.url,
    mimeType: upData.mimeType, fileSize: upData.fileSize,
  });
  toast("Content uploaded!");
  navigate(location.pathname, false);
};

window.deleteContent = async function(contentId, lessonId, slug) {
  await api("DELETE", `/content/${contentId}`);
  navigate(location.pathname, false);
};

// ── ADMIN USERS ───────────────────────────────────────────────────────────────
route("/admin/users", async () => {
  if (!state.user || (state.user.role !== "ADMIN" && state.user.role !== "INSTRUCTOR")) { navigate("/dashboard"); return; }
  const { data } = await api("GET", "/users");
  const users = data.users ?? [];

  app().innerHTML = renderAdminLayout("/admin/users", `
    <div class="page-header"><h1 class="page-title">Users</h1><p class="page-sub">${users.length} registered</p></div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>User</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
          <tbody>
            ${users.map(u => `
              <tr>
                <td><div style="font-weight:500">${u.name ?? "(No name)"}</div><div class="text-xs text-muted">${u.email}</div></td>
                <td>
                  <select class="select" style="height:28px;font-size:.75rem" onchange="changeRole('${u.id}',this.value)">
                    ${["STUDENT","INSTRUCTOR","ADMIN"].map(r => `<option ${u.role===r?"selected":""} value="${r}">${r.toLowerCase()}</option>`).join("")}
                  </select>
                </td>
                <td class="text-xs text-muted">${new Date(u.created_at).toLocaleDateString()}</td>
                <td></td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>`);
});

window.changeRole = async function(userId, role) {
  const { ok } = await api("PATCH", `/users/${userId}`, { role });
  if (ok) toast("Role updated.");
  else toast("Update failed.", "error");
};

// ── ADMIN CONTENT IMPORT ──────────────────────────────────────────────────────
route("/admin/content", () => {
  if (!state.user || (state.user.role !== "ADMIN" && state.user.role !== "INSTRUCTOR")) { navigate("/dashboard"); return; }
  app().innerHTML = renderAdminLayout("/admin/content", `
    <div style="max-width:700px">
      <div class="page-header"><h1 class="page-title">Content Import</h1><p class="page-sub">Upload files for use in lessons</p></div>
      <div class="card mb-4">
        <div class="card-header"><div class="card-title">Upload Files</div></div>
        <div class="card-body">
          <div class="dropzone" id="dropzone" onclick="document.getElementById('file-input').click()"
            ondrop="handleDrop(event)" ondragover="event.preventDefault();this.classList.add('dragover')" ondragleave="this.classList.remove('dragover')">
            ${icon("upload", 40)}
            <p style="margin:.75rem 0 .25rem;font-weight:500">Drag & drop files here</p>
            <p class="text-sm text-muted">or click to browse</p>
            <p class="text-xs text-muted mt-2">MP4, WebM, PDF, MP3, WAV, JPG, PNG, DOC — max 100MB each</p>
          </div>
          <input type="file" id="file-input" multiple style="display:none" accept="video/*,audio/*,image/*,.pdf,.doc,.docx,.txt" onchange="handleFiles(this.files)">
        </div>
      </div>
      <div id="upload-results"></div>
      <div class="card">
        <div class="card-header"><div class="card-title">Guidelines</div></div>
        <div class="card-body" style="display:flex;flex-direction:column;gap:1rem">
          ${[["play","Videos","MP4 (H.264) or WebM recommended."],["file","PDFs","Upload slides, handouts, reading materials."],["headphones","Audio","MP3 or WAV for podcast-style lessons."],["image","Images","JPEG, PNG, or WebP for diagrams and screenshots."]].map(([ico,t,d]) => `
            <div class="flex gap-3">
              <div style="flex-shrink:0;width:36px;height:36px;border-radius:8px;background:var(--primary-light);display:flex;align-items:center;justify-content:center;color:var(--primary)">${icon(ico, 18)}</div>
              <div><div class="font-semibold text-sm">${t}</div><div class="text-xs text-muted">${d}</div></div>
            </div>`).join("")}
        </div>
      </div>
    </div>`);
});

window.handleDrop = function(e) {
  e.preventDefault();
  document.getElementById("dropzone").classList.remove("dragover");
  handleFiles(e.dataTransfer.files);
};

window.handleFiles = async function(files) {
  const container = document.getElementById("upload-results");
  if (!container.querySelector(".card")) {
    container.innerHTML = `<div class="card mb-4"><div class="card-header flex-between"><span class="card-title">Uploaded Files</span><button class="btn btn-ghost btn-sm" onclick="document.getElementById('upload-results').innerHTML=''">Clear</button></div><div class="card-body" id="results-list"></div></div>`;
  }
  const list = document.getElementById("results-list");
  for (const file of files) {
    const row = document.createElement("div");
    row.style.cssText = "display:flex;align-items:center;gap:.75rem;padding:.6rem;border-radius:8px;background:var(--muted-bg);margin-bottom:.4rem;font-size:.8rem";
    row.innerHTML = `<span class="spinner spinner-dark"></span><span style="flex:1">${file.name}</span><span class="text-muted">${formatSize(file.size)}</span>`;
    list.appendChild(row);

    const fd = new FormData(); fd.append("file", file);
    const { ok, data } = await api("POST", "/upload", fd);
    row.innerHTML = ok
      ? `${contentTypeIcon(data.type)}<span style="flex:1">${file.name}</span><code class="text-xs text-muted">${data.url}</code><span style="color:var(--success)">${icon("check", 14)}</span>`
      : `${icon("file", 14)}<span style="flex:1">${file.name}</span><span style="color:var(--danger)">${data.error ?? "Failed"}</span>`;
  }
};

// ── 404 ───────────────────────────────────────────────────────────────────────
function render404() {
  app().innerHTML = `<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:1rem;text-align:center">
    <p style="font-size:5rem;font-weight:800;color:var(--border)">404</p>
    <h1>Page not found</h1>
    <p class="text-muted">The page you're looking for doesn't exist.</p>
    <a href="/" class="btn btn-primary">Go home</a>
  </div>`;
}

// ── BOOT ──────────────────────────────────────────────────────────────────────
async function boot() {
  const { ok, data } = await api("GET", "/me");
  if (ok) state.user = data.user;
  navigate(location.pathname + location.search, false);
}

boot();
