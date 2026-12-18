import type { ActiveLoanView, OverdueLoanView } from "../types";

const MOCK_ACTIVE_LOANS: ReadonlyArray<ActiveLoanView> = [
  {
    loanId: "loan-1",
    bookId: "book-2",
    bookTitle: "Quiet Rivers",
    userId: "user-1",
    userName: "Sample User A",
    borrowedAt: "2026-12-15",
    dueDate: "2026-12-22",
  },
  {
    loanId: "loan-2",
    bookId: "book-3",
    bookTitle: "砂漠の図書館",
    userId: "user-2",
    userName: "Sample User B",
    borrowedAt: "2026-12-01",
    dueDate: "2026-12-08",
  },
];

const MOCK_OVERDUE_LOANS: ReadonlyArray<OverdueLoanView> = [
  {
    loanId: "loan-2",
    bookId: "book-3",
    bookTitle: "砂漠の図書館",
    userId: "user-2",
    userName: "Sample User B",
    dueDate: "2026-12-08",
    overdueDays: 10,
  },
];

export async function listActiveLoans(): Promise<ActiveLoanView[]> {
  return MOCK_ACTIVE_LOANS.map((loan) => ({ ...loan }));
}

export async function listOverdueLoans(): Promise<OverdueLoanView[]> {
  return MOCK_OVERDUE_LOANS.map((loan) => ({ ...loan }));
}
