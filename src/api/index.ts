import type { LibraryApi } from "../types";
import { borrowBook } from "./borrow";
import { listBooks } from "./books";
import { listActiveLoans, listOverdueLoans } from "./loans";
import { returnBook } from "./returns";
import { listUsers } from "./users";

export const api: LibraryApi = {
  listBooks,
  listUsers,
  listActiveLoans,
  listOverdueLoans,
  borrowBook,
  returnBook,
};
