import { getBooks } from "../store";
import type { BookWithStatus } from "../types";
import { ensureSeedData } from "./seed";

export async function listBooks(query?: string): Promise<BookWithStatus[]> {
  ensureSeedData();
  const keyword = (query ?? "").trim().toLowerCase();
  return getBooks()
    .filter(
      (book) =>
        keyword === "" ||
        book.title.toLowerCase().includes(keyword) ||
        book.author.toLowerCase().includes(keyword),
    )
    .map((book) => ({ ...book, status: "available", dueDate: null }));
}
