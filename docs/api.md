# API 関数一覧

FE と BE が共通で使う API 関数の仕様。関数名と型は `src/types.ts`（`LibraryApi`）に合わせている。

## 共通事項

- FE は `src/api/` の関数だけを呼ぶ（localStorage には直接アクセスしない）
- すべての関数は `async` で、`Promise` を返す
- 失敗したときは `throw new Error("メッセージ")` で知らせる。FE は `Error` の `message` をそのまま画面に表示する
- 日付は `YYYY-MM-DD` 形式の文字列（`DateString`）
- この文書は Task 14 の版（Task 2 の API 仕様 + 初期データと保存仕様 + 日付ルールとエラーメッセージ）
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

## 日付ルール

実装は `src/rules.ts`。日付は時刻ではなく日付単位で扱う。

- 「今日」は PC のローカル日付（UTC ではない）
- 貸出日は、`borrowBook` が呼ばれた日（今日）
- 貸出期間は7日間。返却期限は貸出日の7日後（例: 貸出日 `2026-12-20` → 返却期限 `2026-12-27`）
- 返却期限の当日は延滞ではない。返却期限の翌日から延滞になる
  - 返却期限 = 今日 → 延滞ではない（`status` は `"borrowed"`、`listOverdueLoans` に出ない）
  - 返却期限 = 昨日 → 延滞（`status` は `"overdue"`、`listOverdueLoans` に出る）
- 延滞日数は、返却期限の翌日を1日目として数える（延滞日数 = 今日 − 返却期限、日数の差）
  - 返却期限が昨日 → 延滞1日、3日前 → 延滞3日
  - 延滞していない場合は 0 日（`listOverdueLoans` には出ないので、画面には出ない）
- 延滞の判定は未返却の貸出だけが対象。返却済みの貸出は、延滞にも貸出中にも数えない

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
- 成功したとき: 貸出日は今日、返却期限は貸出日の7日後、`returnedAt` は `null` の `Loan` を保存して返す
- 確認の順序と、投げるエラー（メッセージ）
  - 次の ①〜④ の順に確認し、最初に該当した1件だけを `throw new Error(...)` する。2つ以上に該当しても、投げるのは最初の1件だけ
  - ① 「利用者を選択してください。」: `userId` が `null` のとき
  - ② 「貸出中の本です。」: その本がすでに貸出中（延滞中を含む）のとき
  - ③ 「延滞中の本を返却してください。」: その利用者に延滞中の本があるとき
  - ④ 「貸出上限の3冊に達しています。」: その利用者がすでに3冊借りているとき（返却済みの貸出は数えない）
- 順序の例
  - 利用者が `null` で、本が貸出中 → ① だけ（「利用者を選択してください。」）
  - 延滞中の利用者が、貸出中の本を借りようとする → ② だけ（「貸出中の本です。」）
  - 3冊借りていて、うち1冊が延滞中の利用者 → ③ だけ（「延滞中の本を返却してください。」）
  - 延滞していない利用者が4冊目を借りようとする → ④（「貸出上限の3冊に達しています。」）
- 確認は API の中で必ず行う（FE がボタンを灰色にしていても、API を直接呼んでも同じ確認が行われる）
- エラーのとき、貸出記録は作られず、保存データは変わらない

## returnBook

貸出中の本を返却する。成功すると返却日を記録して保存し、更新後の貸出記録（`Loan`）を返す。

- 引数
  - `loanId`（`string`）: 返却する貸出記録の ID（`ActiveLoanView` の `loanId`）
- 返り値: `Promise<Loan>`
  - 項目は `borrowBook` の返り値と同じ。`returnedAt` に返却日が入る
- 成功したとき: `returnedAt` に今日（ローカル日付）を記録して保存する。その本は再び貸出可能になる（`listActiveLoans` から消え、`listBooks` の `status` が `"available"` に戻る）。延滞中の貸出を返却した場合も同じ
- 投げるエラー（メッセージ）
  - 「すでに返却済みです。」: その貸出記録がすでに返却済みのとき（データは変えない）
- 二重返却: 同じ `loanId` で2回呼ぶと、1回目は成功し、2回目は「すでに返却済みです。」になる。2回目は何も変更しないので、`returnedAt` は1回目に記録した日付のまま変わらない

## エラーメッセージ一覧

貸出・返却の拒否で使うメッセージは次の5つ（`docs/requirements.md` と同じ文言）。FE は `Error` の `message` をそのまま表示する。

| メッセージ | 出る関数 | 出る条件 |
| --- | --- | --- |
| 利用者を選択してください。 | `borrowBook`（確認 ①） | `userId` が `null` |
| 貸出中の本です。 | `borrowBook`（確認 ②） | その本が貸出中（延滞中を含む） |
| 延滞中の本を返却してください。 | `borrowBook`（確認 ③） | その利用者に延滞中の本がある |
| 貸出上限の3冊に達しています。 | `borrowBook`（確認 ④） | その利用者がすでに3冊借りている |
| すでに返却済みです。 | `returnBook` | その貸出記録がすでに返却済み |

- 上の5つは `borrowBook` と `returnBook` だけが投げる。`listBooks` / `listUsers` / `listActiveLoans` / `listOverdueLoans` は、通常の操作ではエラーを投げない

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

## 初期データと保存仕様

実装は `src/api/seed.ts`（初期データ）と `src/store.ts`（localStorage の読み書き）。

### localStorage のキー名

DevTools の Application → localStorage に、次の3つのキーで保存される。値はどれも JSON の配列。

| キー | 中身 |
| --- | --- |
| `libflow.books` | 本（`Book`）の配列 |
| `libflow.users` | 利用者（`User`）の配列 |
| `libflow.loans` | 貸出記録（`Loan`）の配列 |

- API 関数を呼ぶたびに localStorage から読み直す（メモリにキャッシュしない）

### 初期データの書き込みと上書きしないこと

- 初期データは、API 関数が最初に呼ばれたとき（初回起動時）に、まだ保存されていないキーにだけ書き込む
- キーごとに確認する。すでにデータが保存されているキーは、初期データで上書きしない（再読み込みしても貸出記録の ID は変わらない）
- localStorage を空にして再読み込みすると、3つのキーとも初期データが書き込まれる

### 本（10冊）

| ID | タイトル | 著者名 |
| --- | --- | --- |
| `book-1` | 星の航海日誌 | 青山 悠 |
| `book-2` | Quiet Rivers | Mina Hale |
| `book-3` | 砂漠の図書館 | 高瀬 蓮 |
| `book-4` | The Clockmaker's Garden | Mina Hale |
| `book-5` | 数学の散歩道 | 青山 悠 |
| `book-6` | Paper Lanterns at Dusk | Tomas Reyes |
| `book-7` | 海辺のレシピ帳 | 森川 そら |
| `book-8` | Echoes of a Small Town | Ivy Chen |
| `book-9` | 夜明けの地図 | 高瀬 蓮 |
| `book-10` | The Last Orchard | Tomas Reyes |

### 利用者（5人）

| ID | 名前 | 会員番号 |
| --- | --- | --- |
| `user-1` | 田中 みお | `M-0001` |
| `user-2` | Alex Morgan | `M-0002` |
| `user-3` | 佐藤 健 | `M-0003` |
| `user-4` | Priya Shah | `M-0004` |
| `user-5` | 小林 花 | `M-0005` |

### デモ貸出（2件）

初回起動時の PC のローカル日付（以下「今日」）を基準に作る。日付は `YYYY-MM-DD` 形式。2件は異なる本・異なる利用者で、どちらも未返却（`returnedAt` は `null`）。返却期限は貸出日の7日後。

| 種類 | 貸出記録の ID | 本 | 利用者 | 貸出日 | 返却期限 |
| --- | --- | --- | --- | --- | --- |
| 期限内 | `loan-1` | `book-2`（Quiet Rivers） | `user-1`（田中 みお） | 今日の2日前 | 今日の5日後 |
| 延滞中 | `loan-2` | `book-3`（砂漠の図書館） | `user-2`（Alex Morgan） | 今日の10日前 | 今日の3日前 |

- 本の貸出状況（貸出可能・貸出中・延滞）は保存しない。`Loan` から判定する
- デモ貸出の日付は初回起動時に決まって保存される。あとから日付が進んでも、保存済みの日付は変わらない

### 保存しないもの

- 選択中の利用者は保存しない。FE の `App` の state だけで持つので、再読み込みすると未選択に戻る
