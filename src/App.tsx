import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { BookList } from "./components/BookList";
import type { BorrowedInfo } from "./components/BookList";
import { LoanList } from "./components/LoanList";
import { MessageBanner } from "./components/MessageBanner";
import type { BannerMessage } from "./components/MessageBanner";
import { UserSelect } from "./components/UserSelect";
import "./styles/books.css";
import "./styles/loans.css";
import type {
  ActiveLoanView,
  BookWithStatus,
  LibraryApi,
  OverdueLoanView,
  User,
} from "./types";

declare global {
  interface Window {
    api?: LibraryApi;
  }
}

if (import.meta.env.DEV) {
  window.api = api;
}

type TabKey = "books" | "loans" | "overdue";

const TABS: ReadonlyArray<{ key: TabKey; label: string; description: string }> = [
  {
    key: "books",
    label: "本の一覧・検索",
    description: "蔵書の検索・利用者の選択・貸出操作を行う画面です。",
  },
  {
    key: "loans",
    label: "貸出・返却管理",
    description: "現在貸出中の図書一覧の確認と返却処理を行う画面です。",
  },
  {
    key: "overdue",
    label: "延滞リスト",
    description: "返却期限を過ぎた図書と延滞日数を確認する画面です（Task 13で実装予定）。",
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("books");
  const [books, setBooks] = useState<BookWithStatus[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [activeLoans, setActiveLoans] = useState<ActiveLoanView[]>([]);
  const [overdueLoans, setOverdueLoans] = useState<OverdueLoanView[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [message, setMessage] = useState<BannerMessage | null>(null);
  const [recentBorrow, setRecentBorrow] = useState<BorrowedInfo | null>(null);

  const showError = useCallback((error: unknown, fallback: string) => {
    setMessage({
      kind: "error",
      text: error instanceof Error ? error.message : fallback,
    });
  }, []);

  const refreshLoans = useCallback(async () => {
    const [loadedActiveLoans, loadedOverdueLoans] = await Promise.all([
      api.listActiveLoans(),
      api.listOverdueLoans(),
    ]);
    setActiveLoans(loadedActiveLoans);
    setOverdueLoans(loadedOverdueLoans);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([api.listUsers(), api.listActiveLoans(), api.listOverdueLoans()])
      .then(([loadedUsers, loadedActiveLoans, loadedOverdueLoans]) => {
        if (!active) return;
        setUsers(loadedUsers);
        setActiveLoans(loadedActiveLoans);
        setOverdueLoans(loadedOverdueLoans);
      })
      .catch((error: unknown) => {
        if (!active) return;
        showError(error, "データの読み込みに失敗しました。");
      });

    return () => {
      active = false;
    };
  }, [showError]);

  useEffect(() => {
    let active = true;
    api
      .listBooks(searchQuery)
      .then((loadedBooks) => {
        if (!active) return;
        setBooks(loadedBooks);
      })
      .catch((error: unknown) => {
        if (!active) return;
        showError(error, "書籍一覧の読み込みに失敗しました。");
      });

    return () => {
      active = false;
    };
  }, [searchQuery, showError]);

  const handleBorrow = useCallback(
    async (bookId: string) => {
      setMessage(null);
      try {
        const loan = await api.borrowBook(selectedUserId, bookId);
        setRecentBorrow({
          bookId: loan.bookId,
          borrowedAt: loan.borrowedAt,
          dueDate: loan.dueDate,
        });
        const [loadedBooks] = await Promise.all([api.listBooks(searchQuery), refreshLoans()]);
        setBooks(loadedBooks);
      } catch (error: unknown) {
        setRecentBorrow(null);
        showError(error, "貸出に失敗しました。");
      }
    },
    [refreshLoans, searchQuery, selectedUserId, showError],
  );

  const handleReturn = useCallback(
    async (loanId: string) => {
      setMessage(null);
      try {
        const returnedLoan = await api.returnBook(loanId);
        if (recentBorrow?.bookId === returnedLoan.bookId) {
          setRecentBorrow(null);
        }
        const [loadedBooks] = await Promise.all([api.listBooks(searchQuery), refreshLoans()]);
        setBooks(loadedBooks);
      } catch (error: unknown) {
        showError(error, "返却に失敗しました。");
      }
    },
    [recentBorrow, refreshLoans, searchQuery, showError],
  );

  const currentTab = TABS.find((tab) => tab.key === activeTab) ?? TABS[0];
  const selectedUser = users.find((user) => user.id === selectedUserId) ?? null;

  const tabCounts: Record<TabKey, number> = {
    books: books.length,
    loans: activeLoans.length,
    overdue: overdueLoans.length,
  };

  return (
    <main
      style={{
        maxWidth: "920px",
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
              onClick={() => {
                setMessage(null);
                setActiveTab(tab.key);
              }}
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
              {tab.label} ({tabCounts[tab.key]})
            </button>
          );
        })}
      </nav>

      <MessageBanner message={message} />

      <section
        aria-label={currentTab.label}
        style={{
          padding: "24px",
          borderRadius: "10px",
          border: "1px solid #e2e8f0",
          backgroundColor: "#f8fafc",
        }}
      >
        {activeTab === "books" ? (
          <div>
            <div className="books-toolbar">
              <UserSelect
                users={users}
                selectedUserId={selectedUserId}
                onSelectUser={setSelectedUserId}
              />
            </div>
            <BookList
              books={books}
              searchQuery={searchQuery}
              recentBorrow={recentBorrow}
              onSearchChange={setSearchQuery}
              onBorrow={(bookId) => {
                void handleBorrow(bookId);
              }}
            />
          </div>
        ) : activeTab === "loans" ? (
          <LoanList
            loans={activeLoans}
            onReturn={(loanId) => {
              void handleReturn(loanId);
            }}
          />
        ) : (
          <div>
            <h2 style={{ margin: "0 0 8px", fontSize: "18px" }}>{currentTab.label}</h2>
            <p style={{ margin: "0 0 12px", fontSize: "14px", color: "#475569" }}>{currentTab.description}</p>
            <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
              読込済みデータ：図書 {books.length}冊 ／ 利用者 {users.length}名 ／ 貸出中 {activeLoans.length}件 ／
              延滞 {overdueLoans.length}件 ／ 選択中の利用者：{selectedUser ? selectedUser.name : "未選択"}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
