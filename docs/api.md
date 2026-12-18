# API 関数一覧

FE と BE が共通で使う API 関数の仕様。関数名と型は `src/types.ts`（`LibraryApi`）に合わせている。

## 共通事項

- FE は `src/api/` の関数だけを呼ぶ（localStorage には直接アクセスしない）
- すべての関数は `async` で、`Promise` を返す
- 失敗したときは `throw new Error("メッセージ")` で知らせる。FE は `Error` の `message` をそのまま画面に表示する
- 日付は `YYYY-MM-DD` 形式の文字列（`DateString`）
- この文書は Task 2 の版。ルールの詳細とデータ仕様は Task 10・14 で追記する
- 型や引数を変えるときは、FE が `src/types.ts` を PR で更新し、PM が `docs/api.md` を合わせる

## 関数の一覧

| 関数 | 何をするか |
| --- | --- |
| `listBooks` | 本の一覧を、貸出状況つきで返す。検索語があれば絞り込む |
| `listUsers` | 利用者の一覧を返す |
| `listActiveLoans` | 未返却の貸出（貸出中の本）の一覧を返す |
| `listOverdueLoans` | 延滞中の貸出の一覧を返す |
| `borrowBook` | 利用者が本を借りる（貸出記録を作る） |
| `returnBook` | 貸出中の本を返却する |

## listBooks

本の一覧を返す。各本に貸出状況と返却期限がつく。

- 引数
  - `query`（`string`、省略可）: 検索語。タイトルまたは著者名に含まれる本だけを返す。省略した場合は全冊を返す
- 返り値: `Promise<BookWithStatus[]>`
  - `id`: 本の ID
  - `title`: タイトル
  - `author`: 著者名
  - `status`: 貸出状況。`"available"`（貸出可能）/ `"borrowed"`（貸出中）/ `"overdue"`（延滞）のどれか
  - `dueDate`: 貸出中・延滞の本は返却期限、貸出可能の本は `null`
- 投げるエラー: なし

## listUsers

利用者の一覧を返す。

- 引数: なし
- 返り値: `Promise<User[]>`
  - `id`: 利用者の ID
  - `name`: 名前
  - `memberNumber`: 会員番号
- 投げるエラー: なし

## listActiveLoans

まだ返却されていない貸出の一覧を返す。「貸出・返却管理」タブで使う。

- 引数: なし
- 返り値: `Promise<ActiveLoanView[]>`
  - `loanId`: 貸出記録の ID
  - `bookId`: 本の ID
  - `bookTitle`: 本のタイトル
  - `userId`: 利用者の ID
  - `userName`: 利用者の名前
  - `borrowedAt`: 貸出日
  - `dueDate`: 返却期限
- 投げるエラー: なし

## listOverdueLoans

延滞中の貸出の一覧を返す。「延滞リスト」タブで使う。

- 引数: なし
- 返り値: `Promise<OverdueLoanView[]>`
  - `loanId`: 貸出記録の ID
  - `bookId`: 本の ID
  - `bookTitle`: 本のタイトル
  - `userId`: 利用者の ID
  - `userName`: 利用者の名前
  - `dueDate`: 返却期限
  - `overdueDays`: 延滞日数（数値）
- 投げるエラー: なし

## borrowBook

利用者が本を借りる。成功すると貸出記録（`Loan`）を作って保存し、その記録を返す。

- 引数
  - `userId`（`string | null`）: 借りる利用者の ID。利用者が未選択のときは `null`
  - `bookId`（`string`）: 借りる本の ID
- 返り値: `Promise<Loan>`
  - `id`: 貸出記録の ID
  - `bookId`: 本の ID
  - `userId`: 利用者の ID
  - `borrowedAt`: 貸出日
  - `dueDate`: 返却期限
  - `returnedAt`: 返却日。借りた直後は `null`
- 投げるエラー（メッセージ）
  - 「利用者を選択してください。」: `userId` が `null` のとき
  - 「貸出中の本です。」: その本がすでに貸出中（延滞中を含む）のとき
  - 「延滞中の本を返却してください。」: その利用者に延滞中の本があるとき
  - 「貸出上限の3冊に達しています。」: その利用者がすでに3冊借りているとき

## returnBook

貸出中の本を返却する。成功すると返却日を記録して保存し、更新後の貸出記録（`Loan`）を返す。

- 引数
  - `loanId`（`string`）: 返却する貸出記録の ID（`ActiveLoanView` の `loanId`）
- 返り値: `Promise<Loan>`
  - 項目は `borrowBook` の返り値と同じ。`returnedAt` に返却日が入る
- 投げるエラー（メッセージ）
  - 「すでに返却済みです。」: その貸出記録がすでに返却済みのとき（データは変えない）

## 型の一覧（`src/types.ts` と同じ名前）

| 型 | 内容 |
| --- | --- |
| `DateString` | `YYYY-MM-DD` 形式の日付文字列 |
| `LoanStatus` | `"available"` / `"borrowed"` / `"overdue"` |
| `Book` | `id`, `title`, `author` |
| `BookWithStatus` | `Book` + `status`, `dueDate` |
| `User` | `id`, `name`, `memberNumber` |
| `Loan` | `id`, `bookId`, `userId`, `borrowedAt`, `dueDate`, `returnedAt` |
| `ActiveLoanView` | `loanId`, `bookId`, `bookTitle`, `userId`, `userName`, `borrowedAt`, `dueDate` |
| `OverdueLoanView` | `loanId`, `bookId`, `bookTitle`, `userId`, `userName`, `dueDate`, `overdueDays` |
