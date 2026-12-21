import type { BookWithStatus, DateString } from "../types";

export interface BorrowedInfo {
  bookId: string;
  borrowedAt: DateString;
  dueDate: DateString;
}

interface BookListProps {
  books: ReadonlyArray<BookWithStatus>;
  searchQuery: string;
  recentBorrow: BorrowedInfo | null;
  onSearchChange: (query: string) => void;
  onBorrow: (bookId: string) => void;
}

export function BookList({
  books,
  searchQuery,
  recentBorrow,
  onSearchChange,
  onBorrow,
}: BookListProps) {
  return (
    <div className="book-list-section">
      <div className="book-search-bar">
        <label htmlFor="book-search-input" className="book-search-label">
          図書検索
        </label>
        <input
          id="book-search-input"
          type="search"
          className="book-search-input"
          placeholder="タイトル・著者名で検索"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      {books.length === 0 ? (
        <p className="book-empty">該当する本が見つかりません。</p>
      ) : (
        <div className="book-table-wrap">
          <table className="book-table">
            <thead>
              <tr>
                <th>タイトル</th>
                <th>著者名</th>
                <th>状態</th>
                <th className="book-action-col">操作</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => {
                const isUnavailable = book.status === "borrowed" || book.status === "overdue";
                const statusLabel = isUnavailable ? "貸出中" : "貸出可能";
                const borrowInfo =
                  recentBorrow !== null && recentBorrow.bookId === book.id ? recentBorrow : null;

                return (
                  <tr key={book.id}>
                    <td className="book-title-cell">{book.title}</td>
                    <td>{book.author}</td>
                    <td>
                      <span
                        className={`book-status-badge ${
                          isUnavailable ? "book-status-borrowed" : "book-status-available"
                        }`}
                      >
                        {statusLabel}
                      </span>
                      {borrowInfo !== null ? (
                        <span className="book-borrow-dates">
                          貸出日：{borrowInfo.borrowedAt} ／ 返却期限：{borrowInfo.dueDate}
                        </span>
                      ) : null}
                    </td>
                    <td className="book-action-col">
                      <button
                        type="button"
                        className={`book-borrow-btn ${isUnavailable ? "is-disabled" : ""}`}
                        disabled={isUnavailable}
                        onClick={() => onBorrow(book.id)}
                      >
                        借りる
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
