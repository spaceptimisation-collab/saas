// Multipart form-data parser (no busboy/formidable needed)
import { randomBytes } from "node:crypto";
import { createWriteStream, mkdirSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readBody } from "./router.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = join(__dirname, "../public/uploads");
mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_SIZE = 100 * 1024 * 1024; // 100MB

const ALLOWED_MIME = {
  "video/mp4": "VIDEO",
  "video/webm": "VIDEO",
  "video/ogg": "VIDEO",
  "application/pdf": "PDF",
  "audio/mpeg": "AUDIO",
  "audio/ogg": "AUDIO",
  "audio/wav": "AUDIO",
  "image/jpeg": "IMAGE",
  "image/png": "IMAGE",
  "image/gif": "IMAGE",
  "image/webp": "IMAGE",
  "application/msword": "DOCUMENT",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCUMENT",
  "text/plain": "TEXT",
};

export async function parseUpload(req) {
  const ct = req.headers["content-type"] ?? "";
  const boundaryMatch = ct.match(/boundary=([^\s;]+)/);
  if (!boundaryMatch) throw new Error("No boundary");

  const boundary = Buffer.from("--" + boundaryMatch[1]);
  const body = await readBody(req);

  if (body.length > MAX_SIZE) throw new Error("File too large (max 100MB)");

  // Split by boundary
  const parts = splitBuffer(body, boundary);
  for (const part of parts) {
    if (!part.length) continue;
    const headerEnd = part.indexOf("\r\n\r\n");
    if (headerEnd === -1) continue;
    const headerStr = part.slice(0, headerEnd).toString();
    const fileData = part.slice(headerEnd + 4);
    // Remove trailing \r\n
    const content = fileData.slice(0, fileData.length - 2);

    const nameMatch = headerStr.match(/name="([^"]+)"/);
    const filenameMatch = headerStr.match(/filename="([^"]+)"/);
    const mimeMatch = headerStr.match(/Content-Type:\s*([^\r\n]+)/i);

    if (nameMatch?.[1] === "file" && filenameMatch) {
      const originalName = filenameMatch[1];
      const mimeType = mimeMatch?.[1]?.trim() ?? "application/octet-stream";
      const contentType = ALLOWED_MIME[mimeType];
      if (!contentType) throw new Error(`File type not allowed: ${mimeType}`);

      const ext = extname(originalName) || ".bin";
      const safeName = randomBytes(12).toString("hex") + ext;
      const dest = join(UPLOAD_DIR, safeName);

      await new Promise((resolve, reject) => {
        const ws = createWriteStream(dest);
        ws.write(content);
        ws.end();
        ws.on("finish", resolve);
        ws.on("error", reject);
      });

      return {
        url: "/uploads/" + safeName,
        type: contentType,
        mimeType,
        fileSize: content.length,
        originalName,
      };
    }
  }
  throw new Error("No file found in upload");
}

function splitBuffer(buf, delimiter) {
  const parts = [];
  let start = 0;
  let pos = buf.indexOf(delimiter, start);
  while (pos !== -1) {
    parts.push(buf.slice(start, pos));
    start = pos + delimiter.length;
    pos = buf.indexOf(delimiter, start);
  }
  parts.push(buf.slice(start));
  return parts.filter(p => p.length > 2);
}
