import type { Book, Loan, User } from "./types";

export const STORAGE_KEYS = {
  books: "libflow.books",
  users: "libflow.users",
  loans: "libflow.loans",
} as const;

type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isBook(value: unknown): value is Book {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.author === "string"
  );
}

function isUser(value: unknown): value is User {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.memberNumber === "string"
  );
}

function isLoan(value: unknown): value is Loan {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.bookId === "string" &&
    typeof value.userId === "string" &&
    typeof value.borrowedAt === "string" &&
    typeof value.dueDate === "string" &&
    (typeof value.returnedAt === "string" || value.returnedAt === null)
  );
}

export function hasStoredList(key: StorageKey): boolean {
  return localStorage.getItem(key) !== null;
}

export function writeList<T>(key: StorageKey, items: ReadonlyArray<T>): void {
  localStorage.setItem(key, JSON.stringify(items));
}

function readList<T>(key: StorageKey, isItem: (value: unknown) => value is T): T[] {
  const raw = localStorage.getItem(key);
  if (raw === null) {
    throw new Error(`localStorage の "${key}" にデータがありません。`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`localStorage の "${key}" のデータが壊れています（JSON として読み込めません）。`);
  }

  if (!Array.isArray(parsed) || !parsed.every(isItem)) {
    throw new Error(`localStorage の "${key}" のデータの形式が正しくありません。`);
  }
  return parsed;
}

export function getBooks(): Book[] {
  return readList(STORAGE_KEYS.books, isBook);
}

export function getUsers(): User[] {
  return readList(STORAGE_KEYS.users, isUser);
}

export function getLoans(): Loan[] {
  return readList(STORAGE_KEYS.loans, isLoan);
}
