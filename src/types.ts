/** PCのローカル日付を基準にした日付文字列（YYYY-MM-DD） */
export type DateString = string;

/** データ上の貸出状態（本の一覧画面では overdue も「貸出中」として表示する） */
export type LoanStatus = "available" | "borrowed" | "overdue";

/** 書籍の基本情報 */
export interface Book {
  id: string;
  title: string;
  author: string;
}

/** 貸出状態を付与した一覧表示用の書籍情報 */
export interface BookWithStatus extends Book {
  status: LoanStatus;
  dueDate: DateString | null;
}

/** 利用者情報 */
export interface User {
  id: string;
  name: string;
  memberNumber: string;
}

/** 貸出記録 */
export interface Loan {
  id: string;
  bookId: string;
  userId: string;
  borrowedAt: DateString;
  dueDate: DateString;
  returnedAt: DateString | null;
}

/** 貸出・返却管理タブ向けの未返却貸出ビュー */
export interface ActiveLoanView {
  loanId: string;
  bookId: string;
  bookTitle: string;
  userId: string;
  userName: string;
  borrowedAt: DateString;
  dueDate: DateString;
}

/** 延滞リストタブ向けの延滞貸出ビュー */
export interface OverdueLoanView {
  loanId: string;
  bookId: string;
  bookTitle: string;
  userId: string;
  userName: string;
  dueDate: DateString;
  overdueDays: number;
}

/** FE と BE で共通利用する API インターフェース */
export interface LibraryApi {
  listBooks(query?: string): Promise<BookWithStatus[]>;
  listUsers(): Promise<User[]>;
  listActiveLoans(): Promise<ActiveLoanView[]>;
  listOverdueLoans(): Promise<OverdueLoanView[]>;
  borrowBook(userId: string | null, bookId: string): Promise<Loan>;
  returnBook(loanId: string): Promise<Loan>;
}
