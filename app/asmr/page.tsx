export default function AsmrPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#121216",
        color: "#dcdcdc",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "32px 16px 60px",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
      }}
    >
      <header style={{ marginBottom: 24, textAlign: "center" }}>
        <h1
          style={{
            fontSize: 22,
            fontWeight: 500,
            letterSpacing: 1,
            color: "#dcdcdc",
            margin: 0,
          }}
        >
          keyboard asmr
        </h1>
        <p style={{ color: "#8c8c95", fontSize: 13, marginTop: 6 }}>
          実録音版 8:12 / MacBook Air 内蔵マイク / 2,158 打鍵検出 / 4.38 keys/sec
        </p>
      </header>

      <section style={{ maxWidth: 720, width: "100%", marginBottom: 40 }}>
        <p style={{ color: "#b8b8c0", fontSize: 13, marginBottom: 12 }}>
          🎙️ Real recording (7:46)
        </p>
        <div
          style={{
            aspectRatio: "1 / 1",
            background: "#000",
            borderRadius: 12,
            overflow: "hidden",
            boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
          }}
        >
          <video
            src="/keyboard-asmr-real.mp4"
            controls
            loop
            playsInline
            preload="metadata"
            style={{ width: "100%", height: "100%", display: "block" }}
          />
        </div>
        <ul
          style={{
            marginTop: 12,
            paddingLeft: 16,
            fontSize: 12,
            color: "#666669",
            lineHeight: 1.8,
          }}
        >
          <li>
            <a href="/keyboard-asmr-real.mp4" download style={{ color: "#8cc8ff" }}>
              MP4 ダウンロード（13MB）
            </a>
          </li>
          <li>
            <a href="/keyboard-asmr-real.wav" download style={{ color: "#8cc8ff" }}>
              WAV ダウンロード（41MB）
            </a>
          </li>
        </ul>
      </section>

      <section style={{ maxWidth: 720, width: "100%", marginBottom: 40 }}>
        <p style={{ color: "#b8b8c0", fontSize: 13, marginBottom: 12 }}>
          🎛️ Synthesized version (60s, 比較用)
        </p>
        <div
          style={{
            aspectRatio: "1 / 1",
            background: "#000",
            borderRadius: 12,
            overflow: "hidden",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          }}
        >
          <video
            src="/keyboard-asmr.mp4"
            controls
            loop
            playsInline
            preload="metadata"
            style={{ width: "100%", height: "100%", display: "block" }}
          />
        </div>
        <p
          style={{
            marginTop: 12,
            fontSize: 12,
            color: "#666669",
            lineHeight: 1.7,
          }}
        >
          numpy 合成版（Poisson 過程 / 共鳴 + ノイズ）。
          実音と聞き比べると、合成は「キーボードらしくない」ことがわかる。
        </p>
      </section>

      <section
        style={{
          maxWidth: 720,
          width: "100%",
          fontSize: 13,
          color: "#8c8c95",
          lineHeight: 1.7,
        }}
      >
        <details>
          <summary style={{ cursor: "pointer", color: "#b8b8c0" }}>
            実録音版の作り方
          </summary>
          <pre
            style={{
              marginTop: 12,
              padding: 16,
              background: "#0a0a0d",
              borderRadius: 8,
              fontSize: 11,
              color: "#aaa",
              overflowX: "auto",
            }}
          >
{`1. ffmpeg avfoundation で MacBook Air 内蔵マイク (:3) から
   600 秒 mono 44.1kHz 録音 → 実際は 8:12 で停止
2. scipy.signal.find_peaks で打鍵ピーク検出
   - 5ms 移動平均エンベロープ
   - 閾値: エンベロープの 95 パーセンタイル
   - 最小ピーク間隔: 50ms (≤20 keys/sec)
   - 結果: 2,158 ピーク (4.38 keys/sec)
3. 検出タイムスタンプに同期して PIL で 14,771 フレーム生成
   (1080×1080, 30fps, 22 行スクロール表示)
4. ffmpeg で実音声と H.264 結合 → 13MB
5. 表示テキストは Substack 記事ドラフト全文 (7,407 字)`}
          </pre>
        </details>
      </section>
    </main>
  );
}
