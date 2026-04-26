import { NextRequest, NextResponse } from "next/server";
import { readFile, writeFile, mkdir } from "fs/promises";
import { randomUUID } from "crypto";
import path from "path";
import os from "os";

export const runtime = "nodejs";

const STORE_DIR = path.join(os.homedir(), "Desktop", ".pdf-reader-data");
const STORE_FILE = path.join(STORE_DIR, "messages.json");
const MAX_MESSAGES = 500;
const MAX_CONTENT_LEN = 10000;

type Message = {
  id: string;
  from: string;
  content: string;
  timestamp: number;
};

async function loadMessages(): Promise<Message[]> {
  try {
    const data = await readFile(STORE_FILE, "utf-8");
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveMessages(messages: Message[]): Promise<void> {
  await mkdir(STORE_DIR, { recursive: true });
  await writeFile(STORE_FILE, JSON.stringify(messages, null, 2), "utf-8");
}

export async function GET(req: NextRequest) {
  const sinceParam = req.nextUrl.searchParams.get("since");
  const since = sinceParam ? Number(sinceParam) : 0;
  const all = await loadMessages();
  const filtered = since > 0 ? all.filter((m) => m.timestamp > since) : all;
  return NextResponse.json({
    ok: true,
    messages: filtered,
    total: all.length,
    serverTime: Date.now(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, error: "Invalid JSON body" },
        { status: 400 }
      );
    }
    const from = String(body.from ?? "").trim().slice(0, 32);
    const content = String(body.content ?? "").trim().slice(0, MAX_CONTENT_LEN);
    if (!from || !content) {
      return NextResponse.json(
        { ok: false, error: "from and content are required" },
        { status: 400 }
      );
    }

    const msg: Message = {
      id: randomUUID(),
      from,
      content,
      timestamp: Date.now(),
    };

    const messages = await loadMessages();
    messages.push(msg);
    const trimmed = messages.slice(-MAX_MESSAGES);
    await saveMessages(trimmed);

    return NextResponse.json({ ok: true, message: msg });
  } catch (err) {
    const m = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: m }, { status: 500 });
  }
}

export async function DELETE() {
  await saveMessages([]);
  return NextResponse.json({ ok: true, cleared: true });
}
