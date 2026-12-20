import { getToday } from "../rules";
import { STORAGE_KEYS, getLoans, writeList } from "../store";
import type { Loan } from "../types";
import { ensureSeedData } from "./seed";

export async function returnBook(loanId: string): Promise<Loan> {
  ensureSeedData();
  const loans = getLoans();

  const target = loans.find((loan) => loan.id === loanId);
  if (target === undefined) {
    throw new Error(`貸出記録 "${loanId}" が見つかりません。`);
  }
  if (target.returnedAt !== null) {
    throw new Error("すでに返却済みです。");
  }

  const returned: Loan = { ...target, returnedAt: getToday() };
  writeList(
    STORAGE_KEYS.loans,
    loans.map((loan) => (loan === target ? returned : loan)),
  );
  return { ...returned };
}
