import type { BookWithStatus } from "../types";

const MOCK_BOOKS: ReadonlyArray<BookWithStatus> = [
  { id: "book-1", title: "星の航海日誌", author: "青山 悠", status: "available", dueDate: null },
  { id: "book-2", title: "Quiet Rivers", author: "Mina Hale", status: "borrowed", dueDate: "2026-12-22" },
  { id: "book-3", title: "砂漠の図書館", author: "高瀬 蓮", status: "overdue", dueDate: "2026-12-08" },
  { id: "book-4", title: "The Clockmaker's Garden", author: "Mina Hale", status: "available", dueDate: null },
  { id: "book-5", title: "数学の散歩道", author: "青山 悠", status: "available", dueDate: null },
];

export async function listBooks(query?: string): Promise<BookWithStatus[]> {
  const keyword = (query ?? "").trim().toLowerCase();
  return MOCK_BOOKS.filter(
    (book) =>
      keyword === "" ||
      book.title.toLowerCase().includes(keyword) ||
      book.author.toLowerCase().includes(keyword),
  ).map((book) => ({ ...book }));
}
