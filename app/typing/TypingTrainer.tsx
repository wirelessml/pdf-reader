"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Keyboard } from "./Keyboard";
import { SENTENCES_HIRAGANA_JOUKYUU } from "./sentences";
import {
  tokenize,
  toRomaji,
  tokenAtRomajiIndex,
} from "./hiragana-romaji";

type Stats = {
  startedAt: number | null;
  keystrokes: number;
  misses: number;
};

export default function TypingTrainer() {
  const sentences = SENTENCES_HIRAGANA_JOUKYUU;
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [romajiIdx, setRomajiIdx] = useState(0);
  const [stats, setStats] = useState<Stats>({
    startedAt: null,
    keystrokes: 0,
    misses: 0,
  });
  const [tick, setTick] = useState(0); // for elapsed clock re-render
  const [done, setDone] = useState(false);

  const tokens = useMemo(
    () => tokenize(sentences[sentenceIdx]),
    [sentences, sentenceIdx],
  );
  const romaji = useMemo(() => toRomaji(tokens), [tokens]);

  const stateRef = useRef({ romajiIdx, romaji, stats, sentenceIdx, done });
  stateRef.current = { romajiIdx, romaji, stats, sentenceIdx, done };

  // Elapsed clock tick
  useEffect(() => {
    if (stats.startedAt === null || done) return;
    const id = setInterval(() => setTick((t) => t + 1), 250);
    return () => clearInterval(id);
  }, [stats.startedAt, done]);

  // Key event listener
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (done) return;
      if (e.key === "Escape") {
        // Reset current sentence
        setRomajiIdx(0);
        setStats({ startedAt: null, keystrokes: 0, misses: 0 });
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      // Single character keys
      let inputChar = e.key;
      if (inputChar.length !== 1) return;
      // Normalize
      inputChar = inputChar.toLowerCase();

      const expected = stateRef.current.romaji[stateRef.current.romajiIdx];
      if (!expected) return;

      const newStats = { ...stateRef.current.stats };
      if (newStats.startedAt === null) newStats.startedAt = Date.now();
      newStats.keystrokes += 1;

      if (inputChar === expected.toLowerCase()) {
        const newIdx = stateRef.current.romajiIdx + 1;
        if (newIdx >= stateRef.current.romaji.length) {
          // Sentence complete
          if (stateRef.current.sentenceIdx + 1 < sentences.length) {
            setSentenceIdx(stateRef.current.sentenceIdx + 1);
            setRomajiIdx(0);
          } else {
            setDone(true);
          }
        } else {
          setRomajiIdx(newIdx);
        }
      } else {
        newStats.misses += 1;
      }
      setStats(newStats);

      // Prevent default to avoid scrolling on space etc.
      if (e.key === " " || e.key === "Tab") e.preventDefault();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [sentences, done]);

  // Determine focus token (currently being typed)
  const { tokenIndex } = tokenAtRomajiIndex(tokens, romajiIdx);

  // Active key on the visualized keyboard = next expected char
  const activeKey = romaji[romajiIdx] ?? "";

  // Stats display
  const elapsedMs =
    stats.startedAt === null ? 0 : Date.now() - stats.startedAt;
  void tick; // tick triggers rerender
  const elapsedSec = Math.floor(elapsedMs / 1000);
  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
  const ss = String(elapsedSec % 60).padStart(2, "0");
  const correct = stats.keystrokes - stats.misses;
  // WPM standard: 5 chars = 1 word
  const wpm =
    elapsedMs > 0
      ? Math.round((correct / 5) / (elapsedMs / 60000))
      : 0;
  const accuracy =
    stats.keystrokes > 0
      ? Math.round((correct / stats.keystrokes) * 100)
      : 100;

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#fafafa",
        color: "#1a1a1a",
        display: "flex",
        flexDirection: "column",
        fontFamily:
          'ui-sans-serif, system-ui, -apple-system, "Hiragino Sans", "Hiragino Kaku Gothic ProN", sans-serif',
      }}
    >
      {/* Header */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "20px 32px",
          fontSize: 14,
          color: "#999",
        }}
      >
        <a href="/" style={{ color: "#999", textDecoration: "none" }}>
          ← Back
        </a>
        <span style={{ color: "#1a1a1a", fontSize: 16 }}>ひらがな 上級</span>
        <span style={{ display: "flex", gap: 16 }}>
          <button
            type="button"
            onClick={() => {
              setSentenceIdx(0);
              setRomajiIdx(0);
              setStats({ startedAt: null, keystrokes: 0, misses: 0 });
              setDone(false);
            }}
            style={{
              border: "none",
              background: "transparent",
              color: "#999",
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            🔊
          </button>
          <a href="/" style={{ color: "#999", textDecoration: "none" }}>
            ✕ 中断
          </a>
        </span>
      </header>

      {/* Body */}
      <section
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "60px 24px 24px",
          gap: 36,
        }}
      >
        {done ? (
          <div
            style={{
              fontSize: 28,
              color: "#1a1a1a",
              textAlign: "center",
              marginTop: 80,
            }}
          >
            🎉 全 {sentences.length} 文クリア！
            <div style={{ fontSize: 14, color: "#888", marginTop: 16 }}>
              WPM {wpm} / 精度 {accuracy}% / ミス {stats.misses}
            </div>
          </div>
        ) : (
          <>
            {/* Prompt with progress */}
            <div
              style={{
                fontSize: 38,
                lineHeight: 1.7,
                fontWeight: 400,
                textAlign: "center",
                maxWidth: 1100,
                color: "#1a1a1a",
              }}
            >
              {tokens.map((t, i) => {
                const isPast = i < tokenIndex;
                const isCurrent = i === tokenIndex;
                return (
                  <span
                    key={i}
                    style={{
                      color: isPast ? "#bababa" : "#1a1a1a",
                      borderBottom: isCurrent
                        ? "2px solid #1a1a1a"
                        : "none",
                      paddingBottom: isCurrent ? 2 : 0,
                      marginRight: t.kana === "、" || t.kana === "。" ? 0 : 0,
                    }}
                  >
                    {t.kana}
                  </span>
                );
              })}
            </div>

            {/* Romaji buffer */}
            <div
              style={{
                fontFamily:
                  'ui-monospace, "SF Mono", Menlo, "Courier New", monospace',
                fontSize: 16,
                color: "#999",
                letterSpacing: 1,
              }}
            >
              {romaji.slice(0, romajiIdx)}
              <span
                style={{
                  display: "inline-block",
                  width: 8,
                  height: 18,
                  background: "#1a1a1a",
                  verticalAlign: "text-bottom",
                  marginLeft: 1,
                  marginRight: 1,
                }}
              />
              <span style={{ color: "#cfcfcf" }}>
                {romaji.slice(romajiIdx)}
              </span>
            </div>

            {/* Keyboard */}
            <Keyboard activeKey={activeKey} />
          </>
        )}
      </section>

      {/* Footer stats */}
      <footer
        style={{
          maxWidth: 1100,
          width: "100%",
          margin: "0 auto",
          padding: "0 32px 40px",
          color: "#1a1a1a",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 14,
            color: "#888",
            marginBottom: 16,
          }}
        >
          <span>
            経過 <strong style={{ color: "#1a1a1a", marginLeft: 6 }}>
              {mm}:{ss}
            </strong>
          </span>
          <span>
            打鍵 <strong style={{ color: "#1a1a1a", marginLeft: 6 }}>
              {stats.keystrokes}
            </strong>
          </span>
          <span>
            ミス <strong style={{ color: "#1a1a1a", marginLeft: 6 }}>
              {stats.misses}
            </strong>
          </span>
          <span>
            WPM <strong style={{ color: "#1a1a1a", marginLeft: 6 }}>{wpm}</strong>
          </span>
          <span>
            精度{" "}
            <strong style={{ color: "#1a1a1a", marginLeft: 6 }}>
              {accuracy}%
            </strong>
          </span>
        </div>
        <div
          style={{
            height: 3,
            background: "#e5e5e5",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${((sentenceIdx + (romajiIdx / Math.max(romaji.length, 1))) / sentences.length) * 100}%`,
              height: "100%",
              background: "#1a1a1a",
              transition: "width 120ms",
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 12,
            color: "#aaa",
            marginTop: 12,
          }}
        >
          <span />
          <span>
            {sentenceIdx + 1} / {sentences.length}
          </span>
        </div>
        <div
          style={{
            textAlign: "center",
            fontSize: 12,
            color: "#bbb",
            marginTop: 18,
          }}
        >
          ESC で中断 / IME を OFF にしてください
        </div>
      </footer>
    </main>
  );
}
