import { NextRequest, NextResponse } from "next/server";
import { stat } from "fs/promises";
import { createWriteStream } from "fs";
import { Readable } from "stream";
import { pipeline } from "stream/promises";
import path from "path";
import os from "os";

export const runtime = "nodejs";
export const maxDuration = 600;

const DESKTOP_DIR = path.join(os.homedir(), "Desktop");

async function uniquePath(dir: string, name: string): Promise<string> {
  const ext = path.extname(name);
  const base = path.basename(name, ext);
  let candidate = path.join(dir, name);
  let n = 1;
  while (true) {
    try {
      await stat(candidate);
      candidate = path.join(dir, `${base} (${n})${ext}`);
      n++;
    } catch {
      return candidate;
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "ファイルが送信されていません" },
        { status: 400 }
      );
    }

    const target = await uniquePath(DESKTOP_DIR, file.name);
    const webStream = file.stream();
    const nodeReadable = Readable.fromWeb(webStream as never);
    await pipeline(nodeReadable, createWriteStream(target));

    return NextResponse.json({
      ok: true,
      savedPath: target,
      sizeBytes: file.size,
      originalName: file.name,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
