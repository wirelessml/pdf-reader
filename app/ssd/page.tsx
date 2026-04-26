export default function SsdThumbnailPage() {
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
          ssd boot battle — substack pre-roll
        </h1>
        <p style={{ color: "#8c8c95", fontSize: 13, marginTop: 6 }}>
          15 秒 / 1080×1080 / HyperFrames + GSAP / 4/28 投稿予定
        </p>
      </header>

      <section style={{ maxWidth: 720, width: "100%", marginBottom: 40 }}>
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
            src="/ssd-thumbnail.mp4"
            controls
            loop
            autoPlay
            muted
            playsInline
            preload="auto"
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
            <a href="/ssd-thumbnail.mp4" download style={{ color: "#8cc8ff" }}>
              MP4 ダウンロード（474KB / H.264 / 30fps）
            </a>
          </li>
        </ul>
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
        <h2 style={{ fontSize: 16, color: "#b8b8c0", margin: "0 0 12px" }}>
          シーン構成（15 秒）
        </h2>
        <ol
          style={{
            paddingLeft: 18,
            color: "#8c8c95",
            fontSize: 13,
            lineHeight: 1.9,
          }}
        >
          <li>
            <strong style={{ color: "#dcdcdc" }}>0–3s</strong> 「2026.04.22
            22:20 / Plextor SSD 突然死」
          </li>
          <li>
            <strong style={{ color: "#dcdcdc" }}>3–6s</strong>{" "}
            「72 hours later」カウンタアニメで 0→72 を 1.5 秒で
          </li>
          <li>
            <strong style={{ color: "#ff7575" }}>6–9s</strong>{" "}
            「BIOS と殴り合った時間 00:00 → 06:41」+ XHCI Hand-off Disabled
            言及
          </li>
          <li>
            <strong style={{ color: "#98e89c" }}>9.5–12.5s</strong> 「13:18
            起動成功 / SanDisk Extreme V2 から Windows 11」
          </li>
          <li>
            <strong style={{ color: "#dcdcdc" }}>12.5–15s</strong>{" "}
            タイトル「Plextor が死んでから 72 時間、BIOS と 6
            時間半殴り合った話」+ Substack 誘導
          </li>
        </ol>

        <h2
          style={{
            fontSize: 16,
            color: "#b8b8c0",
            margin: "24px 0 12px",
          }}
        >
          技術スタック
        </h2>
        <pre
          style={{
            padding: 16,
            background: "#0a0a0d",
            borderRadius: 8,
            fontSize: 11,
            color: "#aaa",
            overflowX: "auto",
            lineHeight: 1.6,
          }}
        >
{`HyperFrames v0.4.30 (Anthropic / HeyGen, テンプレファースト動画フレームワーク)
  + GSAP v3.14.2 (Timeline, fromTo, easing)
  + Pure HTML/CSS (React/Babel 不要)
  + Headless Chrome 6 workers でフレーム並列キャプチャ
  + ffmpeg で H.264 エンコード
  → 450 frames を ~30 秒でレンダ完了
  → 474KB の超軽量 MP4`}
        </pre>
      </section>
    </main>
  );
}
