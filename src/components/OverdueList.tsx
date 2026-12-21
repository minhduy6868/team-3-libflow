import type { OverdueLoanView } from "../types";

export interface OverdueListProps {
  loans: OverdueLoanView[];
}

export function OverdueList({ loans }: OverdueListProps) {
  return (
    <div className="overdue-list-section">
      {loans.length === 0 ? (
        <p className="overdue-empty">延滞中の図書はありません。</p>
      ) : (
        <div className="overdue-table-wrap">
          <table className="overdue-table">
            <thead>
              <tr>
                <th>書籍名</th>
                <th>利用者</th>
                <th>返却期限</th>
                <th className="overdue-days-col">延滞日数</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr key={loan.loanId}>
                  <td className="overdue-title-cell">{loan.bookTitle}</td>
                  <td>{loan.userName}</td>
                  <td className="overdue-date-cell">{loan.dueDate}</td>
                  <td className="overdue-days-col">
                    <span className="overdue-days-badge">{loan.overdueDays}日延滞</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
