import { STORAGE_KEYS, hasStoredList, writeList } from "../store";
import type { Book, DateString, Loan, User } from "../types";

const LOAN_TERM_DAYS = 7;

const SEED_BOOKS: ReadonlyArray<Book> = [
  { id: "book-1", title: "星の航海日誌", author: "青山 悠" },
  { id: "book-2", title: "Quiet Rivers", author: "Mina Hale" },
  { id: "book-3", title: "砂漠の図書館", author: "高瀬 蓮" },
  { id: "book-4", title: "The Clockmaker's Garden", author: "Mina Hale" },
  { id: "book-5", title: "数学の散歩道", author: "青山 悠" },
  { id: "book-6", title: "Paper Lanterns at Dusk", author: "Tomas Reyes" },
  { id: "book-7", title: "海辺のレシピ帳", author: "森川 そら" },
  { id: "book-8", title: "Echoes of a Small Town", author: "Ivy Chen" },
  { id: "book-9", title: "夜明けの地図", author: "高瀬 蓮" },
  { id: "book-10", title: "The Last Orchard", author: "Tomas Reyes" },
];

const SEED_USERS: ReadonlyArray<User> = [
  { id: "user-1", name: "田中 みお", memberNumber: "M-0001" },
  { id: "user-2", name: "Alex Morgan", memberNumber: "M-0002" },
  { id: "user-3", name: "佐藤 健", memberNumber: "M-0003" },
  { id: "user-4", name: "Priya Shah", memberNumber: "M-0004" },
  { id: "user-5", name: "小林 花", memberNumber: "M-0005" },
];

function formatLocalDate(date: Date): DateString {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function localDateFromToday(offsetDays: number): DateString {
  const now = new Date();
  return formatLocalDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays));
}

function createDemoLoan(
  id: string,
  bookId: string,
  userId: string,
  borrowedDaysAgo: number,
): Loan {
  return {
    id,
    bookId,
    userId,
    borrowedAt: localDateFromToday(-borrowedDaysAgo),
    dueDate: localDateFromToday(-borrowedDaysAgo + LOAN_TERM_DAYS),
    returnedAt: null,
  };
}

function createDemoLoans(): Loan[] {
  return [
    // 返却期限内: 2日前に貸出 → 返却期限は今日の5日後
    createDemoLoan("loan-1", "book-2", "user-1", 2),
    // 延滞中: 10日前に貸出 → 返却期限は今日の3日前
    createDemoLoan("loan-2", "book-3", "user-2", 10),
  ];
}

/** 保存済みのデータは上書きせず、未保存のキーだけに初期データを書き込む */
export function ensureSeedData(): void {
  if (!hasStoredList(STORAGE_KEYS.books)) {
    writeList(STORAGE_KEYS.books, SEED_BOOKS);
  }
  if (!hasStoredList(STORAGE_KEYS.users)) {
    writeList(STORAGE_KEYS.users, SEED_USERS);
  }
  if (!hasStoredList(STORAGE_KEYS.loans)) {
    writeList(STORAGE_KEYS.loans, createDemoLoans());
  }
}
