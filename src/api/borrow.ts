import { assertCanBorrow, calcDueDate, getActiveLoans, getToday } from "../rules";
import { STORAGE_KEYS, getBooks, getLoans, getUsers, writeList } from "../store";
import type { Loan } from "../types";
import { ensureSeedData } from "./seed";

const LOAN_ID_PATTERN = /^loan-(\d+)$/;

function createLoanId(loans: ReadonlyArray<Loan>): string {
  const usedIds = new Set(loans.map((loan) => loan.id));
  let next = 1;
  for (const id of usedIds) {
    const match = LOAN_ID_PATTERN.exec(id);
    if (match !== null) {
      next = Math.max(next, Number(match[1]) + 1);
    }
  }
  while (usedIds.has(`loan-${next}`)) {
    next += 1;
  }
  return `loan-${next}`;
}

export async function borrowBook(userId: string | null, bookId: string): Promise<Loan> {
  ensureSeedData();
  const books = getBooks();
  const users = getUsers();
  const loans = getLoans();
  const today = getToday();

  const borrowerId = assertCanBorrow({
    userId,
    bookId,
    users,
    books,
    activeLoans: getActiveLoans(loans, books),
    today,
  });

  const loan: Loan = {
    id: createLoanId(loans),
    bookId,
    userId: borrowerId,
    borrowedAt: today,
    dueDate: calcDueDate(today),
    returnedAt: null,
  };
  writeList(STORAGE_KEYS.loans, [...loans, loan]);
  return { ...loan };
}
