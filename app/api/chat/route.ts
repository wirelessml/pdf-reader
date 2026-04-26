import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

export const runtime = "nodejs";
export const maxDuration = 300;

type Msg = { role: "user" | "assistant"; content: string };

export async function POST(req: NextRequest) {
  try {
    const { pdfBase64, pdfName, messages, question } = (await req.json()) as {
      pdfBase64?: string;
      pdfName?: string;
      messages: Msg[];
      question: string;
    };

    const userContent: Anthropic.Messages.ContentBlockParam[] = [];

    if (pdfBase64) {
      userContent.push({
        type: "document",
        source: {
          type: "base64",
          media_type: "application/pdf",
          data: pdfBase64,
        },
        cache_control: { type: "ephemeral" },
      });
    }

    userContent.push({ type: "text", text: question });

    const apiMessages: Anthropic.Messages.MessageParam[] = [
      ...messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      { role: "user", content: userContent },
    ];

    const response = await client.messages.create({
      model: "claude-opus-4-7",
      max_tokens: 4096,
      system:
        "あなたは日本語で応答する、丁寧で的確なPDF読解アシスタントです。ユーザーがアップロードしたPDFの内容を根拠にして質問に答えてください。該当箇所があればページ番号や引用を添えてください。PDFに書かれていないことは推測せず「書かれていません」と明記してください。",
      messages: apiMessages,
    });

    const text = response.content
      .filter((b): b is Anthropic.Messages.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    return NextResponse.json({
      ok: true,
      text,
      pdfName,
      usage: response.usage,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
