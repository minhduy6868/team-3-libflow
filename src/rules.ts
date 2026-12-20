import type { Book, DateString, Loan, LoanStatus, User } from "./types";

export const LOAN_TERM_DAYS = 7;
export const MAX_ACTIVE_LOANS_PER_USER = 3;

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function pad(value: number, length: number): string {
  return String(value).padStart(length, "0");
}

/** PC のローカル日付を YYYY-MM-DD で返す（UTC ではない） */
export function getToday(): DateString {
  const now = new Date();
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1, 2)}-${pad(now.getDate(), 2)}`;
}

/** YYYY-MM-DD の実在する日付かを確認し、UTC 基準の通算日数を返す（夏時間の影響を受けない） */
function toDayNumber(value: DateString, context: string): number {
  const invalid = () =>
    new Error(`${context}の日付が正しくありません: "${value}"（YYYY-MM-DD 形式の実在する日付が必要です）。`);

  const match = DATE_PATTERN.exec(value);
  if (match === null) {
    throw invalid();
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw invalid();
  }
  return Math.round(date.getTime() / MS_PER_DAY);
}

function fromDayNumber(dayNumber: number): DateString {
  const date = new Date(dayNumber * MS_PER_DAY);
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1, 2)}-${pad(date.getUTCDate(), 2)}`;
}

export function addDays(date: DateString, days: number): DateString {
  return fromDayNumber(toDayNumber(date, "日付計算") + days);
}

/** 返却期限は貸出日の7日後 */
export function calcDueDate(borrowedAt: DateString): DateString {
  return addDays(borrowedAt, LOAN_TERM_DAYS);
}

/** 返却期限の当日は延滞ではなく、翌日から延滞 */
export function isOverdue(dueDate: DateString, today: DateString = getToday()): boolean {
  return toDayNumber(today, "今日") > toDayNumber(dueDate, "返却期限");
}

/** 延滞日数は返却期限の翌日を1日目として数える。延滞していなければ 0 */
export function calcOverdueDays(dueDate: DateString, today: DateString = getToday()): number {
  return Math.max(0, toDayNumber(today, "今日") - toDayNumber(dueDate, "返却期限"));
}

/** 未返却の貸出の状況（貸出中 / 延滞） */
export function getLoanStatus(
  dueDate: DateString,
  today: DateString = getToday(),
): Exclude<LoanStatus, "available"> {
  return isOverdue(dueDate, today) ? "overdue" : "borrowed";
}

/**
 * 未返却の貸出を元の順序のまま返す。データが不正なら Error を投げる
 * （存在しない本を指す貸出・不正な返却期限・同じ本の未返却貸出が複数ある場合）
 */
export function getActiveLoans(loans: ReadonlyArray<Loan>, books: ReadonlyArray<Book>): Loan[] {
  const bookIds = new Set(books.map((book) => book.id));
  const loanIdByBookId = new Map<string, string>();
  const activeLoans: Loan[] = [];

  for (const loan of loans) {
    if (loan.returnedAt !== null) {
      continue;
    }
    if (!bookIds.has(loan.bookId)) {
      throw new Error(`貸出記録 "${loan.id}" が存在しない本 "${loan.bookId}" を指しています。`);
    }
    toDayNumber(loan.dueDate, `貸出記録 "${loan.id}" の返却期限`);

    const existingLoanId = loanIdByBookId.get(loan.bookId);
    if (existingLoanId !== undefined) {
      throw new Error(
        `本 "${loan.bookId}" に未返却の貸出記録が複数あります（"${existingLoanId}" と "${loan.id}"）。`,
      );
    }
    loanIdByBookId.set(loan.bookId, loan.id);
    activeLoans.push(loan);
  }
  return activeLoans;
}

export interface BorrowCheckInput {
  userId: string | null;
  bookId: string;
  users: ReadonlyArray<User>;
  books: ReadonlyArray<Book>;
  /** getActiveLoans() で確認済みの未返却の貸出 */
  activeLoans: ReadonlyArray<Loan>;
  today?: DateString;
}

/**
 * 貸出できるかを次の順序で確認し、最初に該当した1件だけを Error として投げる。
 * ①利用者が未選択 ②本が貸出中 ③利用者に延滞中の本がある ④利用者が3冊借りている
 * 存在しない利用者・本の指定は貸出ルールの対象外の不正な入力として、別のエラーにする
 * 確認を通った場合は、貸出する利用者の ID を返す
 */
export function assertCanBorrow(input: BorrowCheckInput): string {
  const { userId, bookId, users, books, activeLoans, today = getToday() } = input;

  if (userId === null || userId === "") {
    throw new Error("利用者を選択してください。");
  }
  if (!users.some((user) => user.id === userId)) {
    throw new Error(`利用者 "${userId}" が見つかりません。`);
  }
  if (!books.some((book) => book.id === bookId)) {
    throw new Error(`本 "${bookId}" が見つかりません。`);
  }

  if (activeLoans.some((loan) => loan.bookId === bookId)) {
    throw new Error("貸出中の本です。");
  }

  const userLoans = activeLoans.filter((loan) => loan.userId === userId);
  if (userLoans.some((loan) => isOverdue(loan.dueDate, today))) {
    throw new Error("延滞中の本を返却してください。");
  }
  if (userLoans.length >= MAX_ACTIVE_LOANS_PER_USER) {
    throw new Error("貸出上限の3冊に達しています。");
  }
  return userId;
}
