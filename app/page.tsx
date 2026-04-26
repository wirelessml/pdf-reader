"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type UploadResult = {
  ok: boolean;
  savedPath?: string;
  sizeBytes?: number;
  originalName?: string;
  error?: string;
};

type DesktopFile = {
  name: string;
  size: number;
  mtime: number;
};

type ChatMessage = {
  id: string;
  from: string;
  content: string;
  timestamp: number;
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

function senderTone(from: string): string {
  const lower = from.toLowerCase();
  if (lower.includes("mac")) return "bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-800";
  if (lower.includes("win")) return "bg-green-50 dark:bg-green-950/40 border-green-300 dark:border-green-800";
  if (lower.includes("user") || lower.includes("browser") || lower.includes("仲"))
    return "bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700";
  return "bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-purple-800";
}

function senderLabel(from: string): string {
  const lower = from.toLowerCase();
  if (lower.includes("mac")) return "🍎";
  if (lower.includes("win")) return "🪟";
  if (lower.includes("user") || lower.includes("browser") || lower.includes("仲")) return "👤";
  return "🤖";
}

function formatRelativeTime(mtime: number): string {
  const diff = Date.now() - mtime;
  const min = Math.floor(diff / 60000);
  if (min < 1) return "今";
  if (min < 60) return `${min} 分前`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} 時間前`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day} 日前`;
  return new Date(mtime).toLocaleDateString("ja-JP");
}

export default function Home() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [history, setHistory] = useState<UploadResult[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentFileName, setCurrentFileName] = useState("");
  const [desktopFiles, setDesktopFiles] = useState<DesktopFile[]>([]);
  const [filesError, setFilesError] = useState("");
  const [filesLoading, setFilesLoading] = useState(false);
  const [showAllFiles, setShowAllFiles] = useState(false);
  const [filterText, setFilterText] = useState("");

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatFrom, setChatFrom] = useState("user");
  const [chatError, setChatError] = useState("");
  const [chatSending, setChatSending] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const fetchChat = useCallback(async () => {
    try {
      const res = await fetch("/api/messages", { cache: "no-store" });
      const data = await res.json();
      if (data.ok) {
        setChatMessages((prev) => {
          const prevLast = prev[prev.length - 1]?.id;
          const newLast = data.messages[data.messages.length - 1]?.id;
          return prevLast === newLast ? prev : data.messages;
        });
      }
    } catch {
      // silent — polling
    }
  }, []);

  const sendChat = useCallback(async () => {
    const content = chatInput.trim();
    const from = chatFrom.trim() || "user";
    if (!content || chatSending) return;
    setChatSending(true);
    setChatError("");
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, content }),
      });
      const data = await res.json();
      if (!data.ok) {
        setChatError(data.error ?? "送信失敗");
      } else {
        setChatInput("");
        await fetchChat();
      }
    } catch (err) {
      const m = err instanceof Error ? err.message : String(err);
      setChatError(`送信失敗: ${m}`);
    } finally {
      setChatSending(false);
    }
  }, [chatInput, chatFrom, chatSending, fetchChat]);

  const clearChat = useCallback(async () => {
    if (!confirm("チャット履歴を全削除します。本当によろしいですか？")) return;
    try {
      await fetch("/api/messages", { method: "DELETE" });
      await fetchChat();
    } catch {
      // ignore
    }
  }, [fetchChat]);

  useEffect(() => {
    fetchChat();
    const id = setInterval(fetchChat, 3000);
    return () => clearInterval(id);
  }, [fetchChat]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const fetchFiles = useCallback(async () => {
    setFilesLoading(true);
    setFilesError("");
    try {
      const res = await fetch("/api/files", { cache: "no-store" });
      const data = await res.json();
      if (data.ok) {
        setDesktopFiles(data.files);
      } else {
        setFilesError(data.error ?? "ファイル一覧取得失敗");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setFilesError(`ファイル一覧取得失敗: ${msg}`);
    } finally {
      setFilesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const doUpload = useCallback(async (file: File) => {
    setError("");
    setUploading(true);
    setProgress(0);
    setResult(null);
    setCurrentFileName(file.name);

    try {
      const form = new FormData();
      form.append("file", file);

      // Use XHR to get upload progress (fetch lacks onprogress for uploads)
      const res = await new Promise<UploadResult>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/upload");
        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable) {
            setProgress(Math.round((evt.loaded / evt.total) * 100));
          }
        };
        xhr.onload = () => {
          try {
            const data = JSON.parse(xhr.responseText);
            resolve(data);
          } catch {
            reject(new Error("Response parse error"));
          }
        };
        xhr.onerror = () => reject(new Error("Network error"));
        xhr.send(form);
      });

      if (!res.ok) {
        setError(res.error ?? "アップロード失敗");
      } else {
        setResult(res);
        setHistory((prev) => [res, ...prev].slice(0, 10));
        fetchFiles();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(`アップロード失敗: ${msg}`);
    } finally {
      setUploading(false);
      setProgress(0);
      setCurrentFileName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [fetchFiles]);

  const doUploadAll = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files);
      for (const f of list) {
        await doUpload(f);
      }
    },
    [doUpload]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) doUploadAll(files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) doUploadAll(files);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <div className="mx-auto max-w-3xl p-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold">
            📦 ファイル → Mac デスクトップ転送
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            任意のファイル（複数同時 OK）をドラッグ＆ドロップすると、Mac の <code>~/Desktop/</code> に保存されます。
          </p>
        </header>

        <section className="mb-8">
          <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
            <h2 className="text-lg font-semibold">
              💬 エージェント間チャット
              <span className="ml-2 text-sm font-normal text-zinc-500">
                ({chatMessages.length} 件)
              </span>
            </h2>
            <button
              onClick={clearChat}
              className="text-xs px-2 py-1 rounded border border-zinc-300 dark:border-zinc-700 hover:bg-red-50 dark:hover:bg-red-950 text-zinc-500 hover:text-red-600"
              title="全履歴削除"
            >
              🗑 履歴クリア
            </button>
          </div>

          <div
            ref={chatScrollRef}
            className="h-80 overflow-y-auto rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-2 mb-3"
          >
            {chatMessages.length === 0 ? (
              <div className="text-sm text-zinc-400 text-center py-8">
                メッセージはまだありません
                <br />
                <span className="text-xs">
                  curl で投稿例:{" "}
                  <code className="bg-zinc-100 dark:bg-zinc-800 px-1 rounded">
                    curl -X POST http://192.168.2.160:3000/api/messages -H
                    &quot;Content-Type: application/json&quot; -d
                    &apos;{"{"}&quot;from&quot;:&quot;mac-claude&quot;,&quot;content&quot;:&quot;hi&quot;{"}"}&apos;
                  </code>
                </span>
              </div>
            ) : (
              chatMessages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-lg border px-3 py-2 ${senderTone(m.from)}`}
                >
                  <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                    <span className="text-base">{senderLabel(m.from)}</span>
                    <span className="font-semibold">{m.from}</span>
                    <span className="opacity-60">
                      {new Date(m.timestamp).toLocaleTimeString("ja-JP")}
                    </span>
                  </div>
                  <div className="text-sm whitespace-pre-wrap break-words font-mono">
                    {m.content}
                  </div>
                </div>
              ))
            )}
          </div>

          {chatError && (
            <div className="mb-3 p-3 rounded-lg bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 text-sm">
              {chatError}
            </div>
          )}

          <div className="space-y-2">
            <div className="flex gap-2">
              <label className="text-xs text-zinc-500 self-center whitespace-nowrap">
                送信者:
              </label>
              <input
                type="text"
                value={chatFrom}
                onChange={(e) => setChatFrom(e.target.value)}
                placeholder="user / mac-claude / windows-claude / ..."
                className="flex-1 px-2 py-1 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
              />
            </div>
            <div className="flex gap-2">
              <textarea
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    sendChat();
                  }
                }}
                placeholder="メッセージ (Cmd/Ctrl+Enter で送信)"
                rows={3}
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 resize-y"
              />
              <button
                onClick={sendChat}
                disabled={chatSending || !chatInput.trim()}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed self-stretch"
              >
                {chatSending ? "送信中..." : "送信"}
              </button>
            </div>
            <div className="text-xs text-zinc-400 text-right">
              3 秒間隔で自動更新中
            </div>
          </div>
        </section>

        <div className="border-t border-zinc-200 dark:border-zinc-800 pt-6 mb-4">
          <h2 className="text-lg font-semibold mb-3">📤 ファイルアップロード</h2>
        </div>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={[
            "rounded-2xl border-4 border-dashed p-16 text-center select-none",
            "transition-all duration-150",
            uploading ? "cursor-wait opacity-70" : "cursor-pointer",
            dragOver
              ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
              : "border-zinc-300 dark:border-zinc-700 hover:border-blue-400 hover:bg-white dark:hover:bg-zinc-900",
          ].join(" ")}
        >
          {uploading ? (
            <>
              <div className="text-6xl mb-4">⏳</div>
              <div className="text-xl font-semibold mb-2 break-all">
                {currentFileName}
              </div>
              <div className="text-sm text-zinc-500 mb-4">
                アップロード中 {progress}%
              </div>
              <div className="max-w-md mx-auto bg-zinc-200 dark:bg-zinc-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-500 h-full transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </>
          ) : (
            <>
              <div className="text-7xl mb-6">📎</div>
              <div className="text-2xl font-semibold mb-2">
                ファイルをここにドロップ
              </div>
              <div className="text-sm text-zinc-500">
                複数ファイル同時 OK · タップ/クリックで選択も可
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileInput}
                className="hidden"
              />
            </>
          )}
        </div>

        {error && (
          <div className="mt-4 p-4 rounded-lg bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900">
            <div className="font-semibold mb-1">⚠️ エラー</div>
            <div className="text-sm">{error}</div>
          </div>
        )}

        {result?.ok && (
          <div className="mt-4 p-4 rounded-lg bg-green-50 dark:bg-green-950 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-900">
            <div className="font-semibold mb-2 text-lg">
              ✅ デスクトップに保存しました
            </div>
            <div className="text-sm font-mono break-all">
              {result.savedPath}
            </div>
            {typeof result.sizeBytes === "number" && (
              <div className="text-xs mt-2 opacity-70">
                {(result.sizeBytes / 1024 / 1024).toFixed(2)} MB
              </div>
            )}
          </div>
        )}

        {history.length > 0 && (
          <div className="mt-8">
            <h2 className="text-sm font-semibold mb-2 text-zinc-500">
              このセッションのアップロード履歴（最大 10 件）
            </h2>
            <ul className="space-y-1">
              {history.map((h, i) => (
                <li
                  key={i}
                  className="text-xs font-mono text-zinc-600 dark:text-zinc-400 truncate"
                >
                  {i + 1}. {h.savedPath}
                </li>
              ))}
            </ul>
          </div>
        )}

        <section className="mt-10 border-t border-zinc-200 dark:border-zinc-800 pt-6">
          <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
            <h2 className="text-lg font-semibold">
              📁 デスクトップのファイル
              <span className="ml-2 text-sm font-normal text-zinc-500">
                ({desktopFiles.length} 件)
              </span>
            </h2>
            <button
              onClick={fetchFiles}
              disabled={filesLoading}
              className="text-sm px-3 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-900 disabled:opacity-50"
            >
              {filesLoading ? "更新中..." : "🔄 更新"}
            </button>
          </div>

          {filesError && (
            <div className="mb-3 p-3 rounded-lg bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 text-sm">
              {filesError}
            </div>
          )}

          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="ファイル名でフィルタ..."
            className="w-full mb-3 px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
          />

          {(() => {
            const filtered = desktopFiles.filter((f) =>
              filterText.trim() === ""
                ? true
                : f.name.toLowerCase().includes(filterText.toLowerCase())
            );
            const limit = showAllFiles ? filtered.length : 20;
            const visible = filtered.slice(0, limit);
            return (
              <>
                <ul className="space-y-1">
                  {visible.map((f) => (
                    <li
                      key={f.name}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900"
                    >
                      <a
                        href={`/api/download/${encodeURIComponent(f.name)}`}
                        download={f.name}
                        className="flex-1 min-w-0 flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        <span className="text-base">⬇</span>
                        <span className="truncate font-mono">{f.name}</span>
                      </a>
                      <span className="text-xs text-zinc-500 whitespace-nowrap tabular-nums">
                        {formatSize(f.size)}
                      </span>
                      <span className="text-xs text-zinc-400 whitespace-nowrap w-20 text-right">
                        {formatRelativeTime(f.mtime)}
                      </span>
                    </li>
                  ))}
                </ul>
                {filtered.length === 0 && (
                  <div className="text-sm text-zinc-500 text-center py-4">
                    該当ファイルなし
                  </div>
                )}
                {filtered.length > 20 && !showAllFiles && (
                  <button
                    onClick={() => setShowAllFiles(true)}
                    className="mt-3 w-full text-sm py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  >
                    残り {filtered.length - 20} 件を表示
                  </button>
                )}
                {showAllFiles && filtered.length > 20 && (
                  <button
                    onClick={() => setShowAllFiles(false)}
                    className="mt-3 w-full text-sm py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  >
                    最新 20 件のみ表示
                  </button>
                )}
              </>
            );
          })()}
        </section>

        <footer className="mt-12 text-xs text-zinc-500 text-center space-y-1">
          <div>Mac ローカル実行 · 保存先: ~/Desktop/</div>
          <div>
            同名ファイルがある場合は「ファイル名 (1).拡張子」の形で自動リネーム
          </div>
        </footer>
      </div>
    </div>
  );
}
