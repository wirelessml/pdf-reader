import { NextResponse } from "next/server";
import { readdir, stat } from "fs/promises";
import path from "path";
import os from "os";

export const runtime = "nodejs";

const DESKTOP_DIR = path.join(os.homedir(), "Desktop");

export async function GET() {
  try {
    const entries = await readdir(DESKTOP_DIR, { withFileTypes: true });
    const files = await Promise.all(
      entries
        .filter((e) => e.isFile() && !e.name.startsWith("."))
        .map(async (e) => {
          const full = path.join(DESKTOP_DIR, e.name);
          const s = await stat(full);
          return {
            name: e.name,
            size: s.size,
            mtime: s.mtimeMs,
          };
        })
    );
    files.sort((a, b) => b.mtime - a.mtime);

    return NextResponse.json({ ok: true, files });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
