// Static file server
import { createReadStream, statSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC = join(__dirname, "../public");

const MIME = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
};

export function serveStatic(req, res) {
  let filePath = join(PUBLIC, req.url.split("?")[0]);
  if (!filePath.startsWith(PUBLIC)) {
    res.writeHead(403); res.end("Forbidden"); return true;
  }
  if (!existsSync(filePath)) return false;

  const stat = statSync(filePath);
  if (stat.isDirectory()) {
    filePath = join(filePath, "index.html");
    if (!existsSync(filePath)) return false;
  }

  const ext = extname(filePath);
  const mime = MIME[ext] ?? "application/octet-stream";
  const fstat = statSync(filePath);

  res.writeHead(200, {
    "Content-Type": mime,
    "Content-Length": fstat.size,
    "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=3600",
  });
  createReadStream(filePath).pipe(res);
  return true;
}
