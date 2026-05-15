// Minimal router – matches method + path patterns with :param support
export class Router {
  constructor() {
    this.routes = [];
  }

  add(method, pattern, handler) {
    const keys = [];
    const rx = new RegExp(
      "^" +
        pattern.replace(/:([^/]+)/g, (_, k) => { keys.push(k); return "([^/]+)"; }) +
        "(?:\\?.*)?$"
    );
    this.routes.push({ method, rx, keys, handler });
  }

  get(p, h) { this.add("GET", p, h); }
  post(p, h) { this.add("POST", p, h); }
  patch(p, h) { this.add("PATCH", p, h); }
  delete(p, h) { this.add("DELETE", p, h); }

  async handle(req, res) {
    const url = new URL(req.url, `http://localhost`);
    const path = url.pathname;

    for (const { method, rx, keys, handler } of this.routes) {
      if (req.method !== method && !(method === "GET" && req.method === "HEAD")) continue;
      const m = path.match(rx);
      if (!m) continue;
      req.params = {};
      req.query = Object.fromEntries(url.searchParams);
      keys.forEach((k, i) => { req.params[k] = decodeURIComponent(m[i + 1]); });
      try {
        await handler(req, res);
      } catch (err) {
        console.error(err);
        json(res, 500, { error: "Internal server error" });
      }
      return true;
    }
    return false;
  }
}

// Response helpers
export function json(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) });
  res.end(body);
}

export function redirect(res, location) {
  res.writeHead(302, { Location: location });
  res.end();
}

export async function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", c => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

export async function readJson(req) {
  const buf = await readBody(req);
  try { return JSON.parse(buf.toString()); } catch { return {}; }
}
