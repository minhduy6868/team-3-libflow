import { getActiveLoans, getLoanStatus, getToday } from "../rules";
import { getBooks, getLoans } from "../store";
import type { BookWithStatus } from "../types";
import { ensureSeedData } from "./seed";

export async function listBooks(query?: string): Promise<BookWithStatus[]> {
  ensureSeedData();
  const today = getToday();
  const books = getBooks();
  const activeLoanByBookId = new Map(
    getActiveLoans(getLoans(), books).map((loan) => [loan.bookId, loan]),
  );

  const keyword = (query ?? "").trim().toLowerCase();
  return books
    .filter(
      (book) =>
        keyword === "" ||
        book.title.toLowerCase().includes(keyword) ||
        book.author.toLowerCase().includes(keyword),
    )
    .map((book): BookWithStatus => {
      const loan = activeLoanByBookId.get(book.id);
      if (loan === undefined) {
        return { ...book, status: "available", dueDate: null };
      }
      return { ...book, status: getLoanStatus(loan.dueDate, today), dueDate: loan.dueDate };
    });
}
