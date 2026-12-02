import { createReadStream, statSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";

const WORKSPACE_ROOT = path.resolve(process.cwd(), "..");

const CONTENT_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".gif": "image/gif",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

const BLOCKED_SEGMENTS = new Set(["node_modules", ".git"]);

function notFound() {
  return new Response("Not found", { status: 404 });
}

/*
 * Dev-only: serves generated media that lives outside web/ (os/, media/,
 * .github/) to the explore gallery. Whitelisted by extension and confined to
 * the workspace root; 404 everywhere else.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  if (process.env.NODE_ENV !== "development") return notFound();

  const { path: segments } = await params;
  if (
    segments.some(
      (segment) =>
        segment === ".." ||
        segment === "." ||
        segment.includes("\\") ||
        segment.includes("\0") ||
        BLOCKED_SEGMENTS.has(segment),
    )
  ) {
    return notFound();
  }

  const resolved = path.resolve(WORKSPACE_ROOT, ...segments);
  if (!resolved.startsWith(WORKSPACE_ROOT + path.sep)) return notFound();

  const contentType = CONTENT_TYPES[path.extname(resolved).toLowerCase()];
  if (!contentType) return notFound();

  let size: number;
  try {
    const stats = statSync(resolved);
    if (!stats.isFile()) return notFound();
    size = stats.size;
  } catch {
    return notFound();
  }

  const headers: Record<string, string> = {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
    "Accept-Ranges": "bytes",
  };

  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(size - Number(range[2]), 0);
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end || start >= size) {
      return new Response(null, {
        status: 416,
        headers: { ...headers, "Content-Range": `bytes */${size}` },
      });
    }
    const body = Readable.toWeb(createReadStream(resolved, { start, end })) as ReadableStream;
    return new Response(body, {
      status: 206,
      headers: {
        ...headers,
        "Content-Range": `bytes ${start}-${end}/${size}`,
        "Content-Length": String(end - start + 1),
      },
    });
  }

  const body = Readable.toWeb(createReadStream(resolved)) as ReadableStream;
  return new Response(body, {
    headers: { ...headers, "Content-Length": String(size) },
  });
}
