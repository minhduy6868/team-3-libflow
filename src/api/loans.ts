import { calcOverdueDays, getActiveLoans, getToday, isOverdue } from "../rules";
import { getBooks, getLoans, getUsers } from "../store";
import type { ActiveLoanView, OverdueLoanView } from "../types";
import { ensureSeedData } from "./seed";

function requireValue(value: string | undefined, message: string): string {
  if (value === undefined) {
    throw new Error(message);
  }
  return value;
}

function loadActiveLoanViews(): ActiveLoanView[] {
  ensureSeedData();
  const books = getBooks();
  const users = getUsers();
  const titleByBookId = new Map(books.map((book) => [book.id, book.title]));
  const nameByUserId = new Map(users.map((user) => [user.id, user.name]));

  return getActiveLoans(getLoans(), books).map((loan) => ({
    loanId: loan.id,
    bookId: loan.bookId,
    bookTitle: requireValue(
      titleByBookId.get(loan.bookId),
      `貸出記録 "${loan.id}" が存在しない本 "${loan.bookId}" を指しています。`,
    ),
    userId: loan.userId,
    userName: requireValue(
      nameByUserId.get(loan.userId),
      `貸出記録 "${loan.id}" が存在しない利用者 "${loan.userId}" を指しています。`,
    ),
    borrowedAt: loan.borrowedAt,
    dueDate: loan.dueDate,
  }));
}

export async function listActiveLoans(): Promise<ActiveLoanView[]> {
  return loadActiveLoanViews();
}

export async function listOverdueLoans(): Promise<OverdueLoanView[]> {
  const today = getToday();
  return loadActiveLoanViews()
    .filter((loan) => isOverdue(loan.dueDate, today))
    .map((loan) => ({
      loanId: loan.loanId,
      bookId: loan.bookId,
      bookTitle: loan.bookTitle,
      userId: loan.userId,
      userName: loan.userName,
      dueDate: loan.dueDate,
      overdueDays: calcOverdueDays(loan.dueDate, today),
    }));
}
