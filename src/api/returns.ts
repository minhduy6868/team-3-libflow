import type { Loan } from "../types";

const MOCK_RETURNED_LOAN: Readonly<Loan> = {
  id: "loan-1",
  bookId: "book-2",
  userId: "user-1",
  borrowedAt: "2026-12-15",
  dueDate: "2026-12-22",
  returnedAt: "2026-12-18",
};

export async function returnBook(_loanId: string): Promise<Loan> {
  return { ...MOCK_RETURNED_LOAN };
}
