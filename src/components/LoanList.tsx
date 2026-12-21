import type { ActiveLoanView } from "../types";

export interface LoanListProps {
  loans: ActiveLoanView[];
  onReturn: (loanId: string) => void;
}

export function LoanList({ loans, onReturn }: LoanListProps) {
  return (
    <div className="loan-list-section">
      {loans.length === 0 ? (
        <p className="loan-empty">現在貸出中の図書はありません。</p>
      ) : (
        <div className="loan-table-wrap">
          <table className="loan-table">
            <thead>
              <tr>
                <th>書籍名</th>
                <th>利用者</th>
                <th>貸出日</th>
                <th>返却期限</th>
                <th className="loan-action-col">操作</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr key={loan.loanId}>
                  <td className="loan-title-cell">{loan.bookTitle}</td>
                  <td>{loan.userName}</td>
                  <td className="loan-date-cell">{loan.borrowedAt}</td>
                  <td className="loan-date-cell">{loan.dueDate}</td>
                  <td className="loan-action-col">
                    <button
                      type="button"
                      className="loan-return-btn"
                      onClick={() => onReturn(loan.loanId)}
                    >
                      返却
                    </button>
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
