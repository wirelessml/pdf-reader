"use client";

const LEFT_ROWS: string[][] = [
  ["Q", "W", "E", "R", "T"],
  ["A", "S", "D", "F", "G"],
  ["Z", "X", "C", "V", "B"],
  ["Tab", "L Ctrl", "L Alt", "英数", "Space", "Bksp"],
];

const RIGHT_ROWS: string[][] = [
  ["Y", "U", "I", "O", "P"],
  ["H", "J", "K", "L", "-"],
  ["N", "M", ",", ".", "/"],
  ["Enter", "かな", "", "", "Vol-", "Vol+"],
];

function Key({
  label,
  active,
  wide,
}: {
  label: string;
  active: boolean;
  wide?: number;
}) {
  if (label === "") {
    return <div style={{ flex: wide ?? 1 }} aria-hidden />;
  }
  return (
    <div
      style={{
        flex: wide ?? 1,
        height: 56,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: active ? "#1a1a1a" : "#ffffff",
        color: active ? "#ffffff" : "#1a1a1a",
        borderRadius: 10,
        boxShadow: active ? "none" : "0 1px 0 rgba(0,0,0,0.04)",
        fontSize: label.length > 1 ? 13 : 18,
        fontWeight: 400,
        letterSpacing: 0.3,
        transition: "background 60ms",
      }}
    >
      {label}
    </div>
  );
}

function Half({
  rows,
  activeKey,
}: {
  rows: string[][];
  activeKey: string;
}) {
  return (
    <div
      style={{
        flex: 1,
        background: "#fafafa",
        borderRadius: 14,
        padding: 16,
        backgroundImage:
          "radial-gradient(circle at 1px 1px, rgba(0,0,0,0.06) 1px, transparent 0)",
        backgroundSize: "12px 12px",
      }}
    >
      {rows.map((row, ri) => (
        <div
          key={ri}
          style={{
            display: "flex",
            gap: 8,
            marginBottom: ri < rows.length - 1 ? 8 : 0,
          }}
        >
          {row.map((label, ki) => {
            const wide =
              label === "Space" ? 2 :
              label === "Bksp" ? 1.5 :
              label === "Tab" ? 1.2 :
              label === "L Ctrl" ? 1.3 :
              label === "L Alt" ? 1.2 :
              label === "Enter" ? 1.5 :
              label === "かな" ? 1.2 :
              label === "Vol-" ? 1 :
              label === "Vol+" ? 1 :
              1;
            return (
              <Key
                key={ki}
                label={label}
                active={
                  activeKey !== "" &&
                  label.toUpperCase() === activeKey.toUpperCase()
                }
                wide={wide}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function Keyboard({ activeKey }: { activeKey: string }) {
  return (
    <div
      style={{
        display: "flex",
        gap: 24,
        maxWidth: 880,
        margin: "0 auto",
      }}
    >
      <Half rows={LEFT_ROWS} activeKey={activeKey} />
      <Half rows={RIGHT_ROWS} activeKey={activeKey} />
    </div>
  );
}
