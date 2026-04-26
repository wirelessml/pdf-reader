import { NextRequest } from "next/server";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import { Readable } from "stream";
import path from "path";
import os from "os";

export const runtime = "nodejs";
export const maxDuration = 600;

const DESKTOP_DIR = path.join(os.homedir(), "Desktop");

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/download/[name]">
) {
  const { name } = await ctx.params;
  const decoded = decodeURIComponent(name);

  // Path traversal protection
  if (
    decoded.includes("..") ||
    decoded.includes("/") ||
    decoded.includes("\\") ||
    decoded.startsWith(".")
  ) {
    return new Response("Invalid filename", { status: 400 });
  }

  const fullPath = path.join(DESKTOP_DIR, decoded);

  // Defensive: ensure resolved path stays within DESKTOP_DIR
  const resolved = path.resolve(fullPath);
  if (!resolved.startsWith(path.resolve(DESKTOP_DIR) + path.sep)) {
    return new Response("Invalid filename", { status: 400 });
  }

  let s;
  try {
    s = await stat(resolved);
  } catch {
    return new Response("File not found", { status: 404 });
  }
  if (!s.isFile()) {
    return new Response("Not a file", { status: 404 });
  }

  const nodeStream = createReadStream(resolved);
  const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;

  // RFC 5987 encoding for non-ASCII filenames
  const asciiFallback = decoded.replace(/[^\x20-\x7E]/g, "_");
  const utf8Encoded = encodeURIComponent(decoded);

  return new Response(webStream, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": s.size.toString(),
      "Content-Disposition": `attachment; filename="${asciiFallback}"; filename*=UTF-8''${utf8Encoded}`,
      "Cache-Control": "no-store",
    },
  });
}
