import { useState } from "react";

type TabKey = "books" | "loans" | "overdue";

const TABS: ReadonlyArray<{ key: TabKey; label: string; description: string }> = [
  {
    key: "books",
    label: "本の一覧・検索",
    description: "蔵書の検索・利用者の選択・貸出操作を行う画面です（Task 6・11で実装予定）。",
  },
  {
    key: "loans",
    label: "貸出・返却管理",
    description: "現在貸出中の図書一覧の確認と返却処理を行う画面です（Task 12で実装予定）。",
  },
  {
    key: "overdue",
    label: "延滞リスト",
    description: "返却期限を過ぎた図書と延滞日数を確認する画面です（Task 13で実装予定）。",
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("books");
  const currentTab = TABS.find((tab) => tab.key === activeTab) ?? TABS[0];

  return (
    <main
      style={{
        maxWidth: "880px",
        margin: "32px auto",
        padding: "0 20px",
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: "#1e293b",
      }}
    >
      <header style={{ marginBottom: "24px", borderBottom: "1px solid #e2e8f0", paddingBottom: "16px" }}>
        <h1 style={{ margin: "0 0 6px", fontSize: "24px" }}>LibFlow — 図書の貸出・返却管理システム</h1>
        <p style={{ margin: 0, fontSize: "14px", color: "#64748b" }}>
          蔵書の検索・貸出・返却・延滞管理を1画面で管理します
        </p>
      </header>

      <nav
        aria-label="メインタブ"
        style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}
      >
        {TABS.map((tab) => {
          const isActive = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              aria-pressed={isActive}
              style={{
                padding: "10px 16px",
                fontSize: "14px",
                fontWeight: isActive ? 700 : 500,
                borderRadius: "8px",
                border: isActive ? "1px solid #0f766e" : "1px solid #cbd5e1",
                backgroundColor: isActive ? "#0f766e" : "#ffffff",
                color: isActive ? "#ffffff" : "#334155",
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      <section
        aria-label={currentTab.label}
        style={{
          padding: "24px",
          borderRadius: "10px",
          border: "1px solid #e2e8f0",
          backgroundColor: "#f8fafc",
        }}
      >
        <h2 style={{ margin: "0 0 8px", fontSize: "18px" }}>{currentTab.label}</h2>
        <p style={{ margin: 0, fontSize: "14px", color: "#475569" }}>{currentTab.description}</p>
      </section>
    </main>
  );
}
