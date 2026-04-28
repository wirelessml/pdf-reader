export const metadata = {
  title: "2026年4月 家計簿 — MFC + 私費 統合ビュー",
  description:
    "2026年4月の家計支出統合ダッシュボード。MFC会計のP&Lと事業主貸（私費）を統合。",
};

type CategoryRow = {
  label: string;
  amount: number;
  share?: number;
  note?: string;
  color: string;
};

type DetailRow = {
  date: string;
  vendor: string;
  amount: number;
  note?: string;
};

const yen = (n: number) => `¥${n.toLocaleString("ja-JP")}`;

// === 4月 経費（MFC P&L 修正後）===
const expenseTotal = 75882;

const expenseCategories: CategoryRow[] = [
  {
    label: "水道光熱費",
    amount: 33144,
    color: "#ff9966",
    note: "神戸市水道局・大阪ガス・関西電力",
  },
  {
    label: "通信費（業務分）",
    amount: 18105,
    color: "#66c8ff",
    note: "Claude.ai + 楽天50% + ElevenLabs",
  },
  {
    label: "地代家賃",
    amount: 14800,
    color: "#c8a3ff",
  },
  {
    label: "消耗品費",
    amount: 9833,
    color: "#98e89c",
    note: "AVerMedia GC313Pro（配信機材）",
  },
  {
    label: "接待交際費",
    amount: 0,
    color: "#666669",
    note: "クリーンアップで¥0達成",
  },
];

const utilityDetails: DetailRow[] = [
  { date: "4/3", vendor: "神戸市水道局", amount: 13068 },
  { date: "4/15", vendor: "大阪ガス", amount: 8522 },
  { date: "4/17", vendor: "関西電力", amount: 11554 },
];

const tsushinDetails: DetailRow[] = [
  {
    date: "4/8",
    vendor: "Claude.ai SUBSCRIPTION",
    amount: 15391,
    note: "Pro Max、業務中核",
  },
  {
    date: "4/12",
    vendor: "楽天モバイル（業務50%）",
    amount: 1642,
    note: "自宅回線、家事按分後",
  },
  {
    date: "4/11",
    vendor: "ElevenLabs.io",
    amount: 1072,
    note: "Starter（5/11失効予定）",
  },
];

// === 4月 私費（事業主貸）===
const personalTotal = 23750;

const personalCategories: CategoryRow[] = [
  {
    label: "個人娯楽（ゲーム）",
    amount: 21534,
    color: "#ff7575",
    note: "任天堂 + メルカリ レトロソフト",
  },
  {
    label: "通信費（家事按分）",
    amount: 1641,
    color: "#66c8ff",
    note: "楽天モバイル50%",
  },
  {
    label: "子供の家庭学習",
    amount: 575,
    color: "#ffd966",
    note: "Mini USB ケーブル（チャレンジ用）",
  },
];

const nintendoDetails: DetailRow[] = [
  {
    date: "4/6",
    vendor: "マリオワンダー Switch 2 Edition + リンリンパーク",
    amount: 8500,
  },
  { date: "4/11", vendor: "Mind Render", amount: 1584 },
  { date: "4/16", vendor: "維新の嵐（Switch コンソールアーカイブス）", amount: 800 },
  { date: "4/21", vendor: "太閤立志伝V DX", amount: 2970 },
  { date: "4/27", vendor: "Switch Online + 追加パック 12か月", amount: 4900 },
  {
    date: "4/16",
    vendor: "メルカリShops 維新の嵐 幕末志士伝（Win95 中古）",
    amount: 2780,
  },
];

// === 総支出 ===
const grandTotal = expenseTotal + personalTotal;

// === 配色 ===
const bgPrimary = "#121216";
const bgCard = "#1a1a20";
const bgSubtle = "#0a0a0d";
const textPrimary = "#dcdcdc";
const textSecondary = "#8c8c95";
const textMuted = "#666669";
const borderColor = "#2a2a32";

export default function Kakeibo202604Page() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: bgPrimary,
        color: textPrimary,
        padding: "32px 16px 80px",
        fontFamily:
          "ui-monospace, SFMono-Regular, Menlo, 'Hiragino Sans', sans-serif",
      }}
    >
      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        {/* Header */}
        <header style={{ marginBottom: 32, textAlign: "center" }}>
          <h1
            style={{
              fontSize: 26,
              fontWeight: 500,
              letterSpacing: 1,
              margin: 0,
            }}
          >
            2026年4月 家計簿
          </h1>
          <p style={{ color: textSecondary, fontSize: 13, marginTop: 8 }}>
            MFC会計 + 私費（事業主貸）統合ビュー / 個人事業主・3名世帯
          </p>
          <p style={{ color: textMuted, fontSize: 11, marginTop: 4 }}>
            最終更新: 2026-04-28（4月仕訳クリーンアップ完了後）
          </p>
        </header>

        {/* KPI Cards */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 12,
            marginBottom: 32,
          }}
        >
          <KpiCard
            label="総支出"
            value={yen(grandTotal)}
            sublabel="経費 + 私費"
            accent="#dcdcdc"
          />
          <KpiCard
            label="事業経費"
            value={yen(expenseTotal)}
            sublabel="MFC P&L（修正後）"
            accent="#66c8ff"
          />
          <KpiCard
            label="私費（事業主貸）"
            value={yen(personalTotal)}
            sublabel="家計の純支出"
            accent="#ff9966"
          />
        </section>

        {/* 経費 セクション */}
        <Section title="① 事業経費（MFC P&L）" subtitle={yen(expenseTotal)}>
          <CategoryList rows={expenseCategories} total={expenseTotal} />

          <Subsection title="水道光熱費 内訳">
            <DetailTable rows={utilityDetails} />
          </Subsection>

          <Subsection title="通信費 内訳">
            <DetailTable rows={tsushinDetails} />
          </Subsection>
        </Section>

        {/* 私費 セクション */}
        <Section title="② 私費（事業主貸 振替済）" subtitle={yen(personalTotal)}>
          <CategoryList rows={personalCategories} total={personalTotal} />

          <Subsection title="個人娯楽 内訳（任天堂 + レトロソフト）">
            <DetailTable rows={nintendoDetails} />
          </Subsection>
        </Section>

        {/* 家事按分ルール */}
        <section
          style={{
            background: bgCard,
            border: `1px solid ${borderColor}`,
            borderRadius: 12,
            padding: 20,
            marginBottom: 24,
          }}
        >
          <h2
            style={{
              fontSize: 16,
              margin: "0 0 12px",
              color: textPrimary,
              borderLeft: "3px solid #c8a3ff",
              paddingLeft: 10,
            }}
          >
            家事按分ルール（5月以降も継続）
          </h2>
          <ul
            style={{
              margin: 0,
              paddingLeft: 18,
              color: textSecondary,
              fontSize: 13,
              lineHeight: 1.9,
            }}
          >
            <li>
              <strong style={{ color: textPrimary }}>
                自宅インターネット回線（楽天モバイル）= 業務按分 50%
              </strong>
            </li>
            <li>家族 3 名共有・業務利用は重度（Claude Code 毎日 5 セッション）</li>
            <li>毎月同比率継続（税務署対策）</li>
            <li>5/29-30 povo 転出後も同比率で継続予定</li>
          </ul>
        </section>

        {/* セッション成果 */}
        <section
          style={{
            background: bgSubtle,
            border: `1px solid ${borderColor}`,
            borderRadius: 12,
            padding: 20,
            marginBottom: 24,
          }}
        >
          <h2
            style={{
              fontSize: 16,
              margin: "0 0 12px",
              color: textPrimary,
              borderLeft: "3px solid #98e89c",
              paddingLeft: 10,
            }}
          >
            4月クリーンアップ累計（2026-04-28 1日作業）
          </h2>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 12,
            }}
          >
            <thead>
              <tr style={{ color: textMuted }}>
                <th style={{ textAlign: "left", padding: "6px 0" }}>時間帯</th>
                <th style={{ textAlign: "left", padding: "6px 0" }}>内容</th>
                <th style={{ textAlign: "right", padding: "6px 0" }}>振替額</th>
              </tr>
            </thead>
            <tbody style={{ color: textSecondary }}>
              <tr>
                <td style={{ padding: "4px 0" }}>15:08〜15:50</td>
                <td>NINTENDO 5件 + メルペイ清算 4件 ほか（20件）</td>
                <td style={{ textAlign: "right" }}>{yen(119524)}</td>
              </tr>
              <tr>
                <td style={{ padding: "4px 0" }}>16:00〜16:50</td>
                <td>神戸市水道局 金額・日付修正</td>
                <td style={{ textAlign: "right", color: textMuted }}>—</td>
              </tr>
              <tr>
                <td style={{ padding: "4px 0" }}>17:30〜18:20</td>
                <td>接待交際費 0 化 + 消耗品費 + 通信費按分</td>
                <td style={{ textAlign: "right" }}>{yen(4996)}</td>
              </tr>
              <tr
                style={{
                  borderTop: `1px solid ${borderColor}`,
                  color: textPrimary,
                  fontWeight: 600,
                }}
              >
                <td colSpan={2} style={{ padding: "8px 0 0" }}>
                  本日累計
                </td>
                <td style={{ textAlign: "right", padding: "8px 0 0" }}>
                  {yen(124520)}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Footer */}
        <footer
          style={{
            color: textMuted,
            fontSize: 11,
            lineHeight: 1.8,
            textAlign: "center",
            marginTop: 40,
          }}
        >
          <p style={{ margin: 0 }}>
            データソース: マネーフォワードクラウド会計 + 個人事業主仕訳調整
          </p>
          <p style={{ margin: "4px 0 0" }}>
            食費・日用品は本データに含まれない（家計簿アプリで未追跡）
          </p>
          <p style={{ margin: "8px 0 0", color: "#444" }}>
            金額は税込・確定値。事業主貸 = 個人キャッシュフロー
          </p>
        </footer>
      </div>
    </main>
  );
}

// === Components ===

function KpiCard({
  label,
  value,
  sublabel,
  accent,
}: {
  label: string;
  value: string;
  sublabel: string;
  accent: string;
}) {
  return (
    <div
      style={{
        background: bgCard,
        border: `1px solid ${borderColor}`,
        borderRadius: 12,
        padding: "16px 20px",
        borderLeft: `3px solid ${accent}`,
      }}
    >
      <div
        style={{
          color: textMuted,
          fontSize: 11,
          letterSpacing: 1,
          marginBottom: 4,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 22,
          fontWeight: 500,
          color: textPrimary,
          letterSpacing: 0.5,
        }}
      >
        {value}
      </div>
      <div style={{ color: textSecondary, fontSize: 11, marginTop: 4 }}>
        {sublabel}
      </div>
    </div>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section
      style={{
        background: bgCard,
        border: `1px solid ${borderColor}`,
        borderRadius: 12,
        padding: 20,
        marginBottom: 24,
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: 16,
          paddingBottom: 12,
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <h2 style={{ fontSize: 16, margin: 0, color: textPrimary }}>{title}</h2>
        <span style={{ fontSize: 14, color: textSecondary }}>{subtitle}</span>
      </header>
      {children}
    </section>
  );
}

function CategoryList({
  rows,
  total,
}: {
  rows: CategoryRow[];
  total: number;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {rows.map((row) => {
        const share = total > 0 ? (row.amount / total) * 100 : 0;
        return (
          <div key={row.label}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: 4,
              }}
            >
              <div style={{ fontSize: 13 }}>
                <span style={{ color: textPrimary }}>{row.label}</span>
                {row.note && (
                  <span style={{ color: textMuted, marginLeft: 8, fontSize: 11 }}>
                    {row.note}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 13, color: textPrimary }}>
                {yen(row.amount)}
                <span
                  style={{ color: textMuted, fontSize: 10, marginLeft: 6 }}
                >
                  {share.toFixed(0)}%
                </span>
              </div>
            </div>
            <div
              style={{
                height: 4,
                background: bgSubtle,
                borderRadius: 2,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${Math.max(share, 0.5)}%`,
                  height: "100%",
                  background: row.color,
                  transition: "width 0.3s",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Subsection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginTop: 20 }}>
      <h3
        style={{
          fontSize: 13,
          color: textSecondary,
          margin: "0 0 8px",
          fontWeight: 400,
          letterSpacing: 0.5,
        }}
      >
        {title}
      </h3>
      {children}
    </div>
  );
}

function DetailTable({ rows }: { rows: DetailRow[] }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
      <tbody>
        {rows.map((row, i) => (
          <tr
            key={i}
            style={{
              borderTop: i === 0 ? `1px solid ${borderColor}` : undefined,
              borderBottom: `1px solid ${borderColor}`,
            }}
          >
            <td
              style={{
                padding: "8px 12px 8px 0",
                color: textMuted,
                width: 50,
                whiteSpace: "nowrap",
              }}
            >
              {row.date}
            </td>
            <td style={{ padding: "8px 12px 8px 0", color: textPrimary }}>
              {row.vendor}
              {row.note && (
                <div style={{ color: textMuted, fontSize: 11, marginTop: 2 }}>
                  {row.note}
                </div>
              )}
            </td>
            <td
              style={{
                padding: "8px 0",
                color: textPrimary,
                textAlign: "right",
                whiteSpace: "nowrap",
              }}
            >
              {yen(row.amount)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
