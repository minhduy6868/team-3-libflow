import type { Loan } from "../types";

const MOCK_BORROWED_LOAN: Readonly<Loan> = {
  id: "loan-3",
  bookId: "book-1",
  userId: "user-3",
  borrowedAt: "2026-12-18",
  dueDate: "2026-12-25",
  returnedAt: null,
};

export async function borrowBook(_userId: string | null, _bookId: string): Promise<Loan> {
  return { ...MOCK_BORROWED_LOAN };
}
