import type { BookWithStatus } from "../types";

interface BookListProps {
  books: ReadonlyArray<BookWithStatus>;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function BookList({ books, searchQuery, onSearchChange }: BookListProps) {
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
                    </td>
                    <td className="book-action-col">
                      <button
                        type="button"
                        className={`book-borrow-btn ${isUnavailable ? "is-disabled" : ""}`}
                        disabled={isUnavailable}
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
