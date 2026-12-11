# Task list

Team: PM / FE (Tech Lead) / BE (QA) (3 people)

役割名と担当ファイル（README.md の分担に従う）:

- PM = VO XUAN NGOC（担当ファイル: `docs/requirements.md`, `docs/tasks.md`, `docs/api.md`, `README.md`）
- FE = NGUYEN MINH DUY / Tech Lead（担当ファイル: `src/App.tsx`, `src/types.ts`, `src/components/*.tsx`, `src/styles/*.css`）
- BE = TÔN THẤT MINH HIẾU / QA（担当ファイル: `src/api/*.ts`, `src/store.ts`, `src/rules.ts`）

GitHub Issue のラベルは PM / FE / BE を使う（`create-issues` Skill は変更せず、PM ラベルは Issue 作成時に追加する）。

共通ルール:

- 各メンバーは一度に1つのタスクだけを実施する。「並行して作業できる」とは、異なるメンバーが同時に別のタスクを進められるという意味である
- FE は `src/api/` の関数だけを呼ぶ。localStorage には直接アクセスしない
- BE は React を import しない。API 関数はすべて `async` で、失敗時は `throw new Error("メッセージ")` を返す
- `any` は使わない。React・Vite・TypeScript 以外のライブラリは追加しない
- API 関数名: `listBooks`, `listUsers`, `listActiveLoans`, `listOverdueLoans`, `borrowBook`, `returnBook`。引数と型の最終形は FE と BE が相談して決定する
- `src/types.ts` の変更は FE と BE が相談して合意した上で、FE が PR で行う
- 日付は PC のローカル日付を基準にし、`YYYY-MM-DD` 形式の文字列で扱う
- 本の貸出状況（貸出可能・貸出中・延滞）は保存せず、Loan から判定する
- DEV 用: `src/App.tsx` で、開発環境（DEV）のみ `window.api` を公開する（Task 4）。`declare global` で `Window` に型を付け、`any` は使わない。以降の BE タスクはブラウザの Console（F12）で `api.xxx()` を呼んで確認する
- ボタンの表示は「借りる」と「返却」とする
- 順序の原則: ① 型（Task 1）→ ② API 仕様書を FE・BE が確認して合意（Task 2）→ ③ モック API（Task 3）→ ④ 本実装（Task 5 以降）。Task 番号が小さいタスクだけに依存するので、循環依存はない
- `docs/api.md` を変更するタスク（2 → 10 → 14）、`README.md` を変更するタスク（15 → 16）は、必ずこの順番で行う

## 1. アプリの骨組みと共通の型定義

- Role: FE
- Purpose: 全員が乗る土台を作る。FE と BE の約束（型）を先に固定し、Task 1 の完了後にほかのメンバーが作業を始められるようにする。アプリは起動でき、ビルドも通る状態にする
- What to do: `src/types.ts` に `Book` / `User` / `Loan`、貸出状況、画面表示用の型、API 全関数の型（`LibraryApi`）を定義する（日付は `YYYY-MM-DD` の文字列）。`src/App.tsx` を、1つのメイン画面に3つのタブ（本の一覧・検索 / 貸出・返却管理 / 延滞リスト）と、各タブのプレースホルダーを持つ形に置き換える。担当外の `src/api/` はこのタスクでは作らない（`src/api/` に依存しない状態でアプリが起動・ビルドできるようにする）
- Done when: `npm run dev` で3つのタブボタン「本の一覧・検索」「貸出・返却管理」「延滞リスト」が表示され、押すとそれぞれのプレースホルダーに切り替わる。`src/types.ts` にすべてのデータ型と API 関数の型が入っており、BE が PR で確認している。`npm run build` passes
- Files touched: src/App.tsx, src/types.ts
- Depends on: none

## 2. docs/api.md（API 関数一覧）の作成と FE・BE の合意

- Role: PM
- Purpose: モック API と本実装を始める前に、FE と BE が同じ API 仕様に合意しておく
- What to do: `docs/api.md` に API 関数ごとに「引数」「返り値」「投げるエラー（メッセージ）」を平易な言葉で書く。`src/types.ts`（Task 1）の名前と型に合わせる。FE と BE が内容を確認して合意する（型や引数を変える場合は、FE が `src/types.ts` を PR で更新し、PM が `docs/api.md` を合わせる）。ルールの詳細・データ仕様は Task 10・14 で追記する
- Done when: `docs/api.md` を開くと、`listBooks` / `listUsers` / `listActiveLoans` / `listOverdueLoans` / `borrowBook` / `returnBook` の6関数が、引数・返り値・エラーの欄つきで載っている。関数名と型が `src/types.ts` と一致している。FE と BE の両方が PR を Approve している。`npm run build` passes
- Files touched: docs/api.md
- Depends on: 1

## 3. 固定データを返す API の雛形（モック）

- Role: BE
- Purpose: FE が本物のデータやルールを待たずに画面を作れるようにする。モックを別タスクに分けた理由は、`src/api/` が BE の担当ファイルで FE の Task 1 では作れないこと、また API 仕様に合意（Task 2）してからでないと型の食い違いが起きるため
- What to do: `src/api/index.ts`（`api` オブジェクトを export）と、`books.ts` / `users.ts` / `loans.ts` / `borrow.ts` / `returns.ts` を作り、`LibraryApi` の全関数が固定のダミーデータを返すようにする。`listBooks(query)` はダミーの本をタイトル・著者名で絞り込む。ダミーには、貸出可能な本、貸出中の本、延滞中の貸出を最低1件ずつ含める。`src/types.ts` は変更しない
- Done when: `src/api/` の全関数が `docs/api.md` と `LibraryApi` の型どおりに存在し、TypeScript の型チェックでも型と一致している（画面からの確認は Task 4 以降）。`npm run build` passes
- Files touched: src/api/index.ts, src/api/books.ts, src/api/users.ts, src/api/loans.ts, src/api/borrow.ts, src/api/returns.ts
- Depends on: 1, 2

## 4. App を API に接続し、選択中の利用者を保持する

- Role: FE
- Purpose: 以降の FE・BE タスクが共通で使うデータの読み込みと、タブをまたいで保持される「選択中の利用者」の状態を用意する
- What to do: `src/App.tsx` で `api` を使って本・利用者・貸出を読み込み、各タブに渡す。選択中の利用者 ID を `App` の state に持つ（タブを切り替えても保持し、再読み込みでは保持しなくてよい）。開発環境（DEV）のみ `window.api` を公開する（`declare global` で `Window` を型付けし、`any` は使わない）
- Done when: `npm run dev` を開き、Console に `api.listBooks().then(console.log)` と入力するとデータが表示される。タブの切り替えは Task 1 と同じく動く。`npm run build` passes
- Files touched: src/App.tsx
- Depends on: 3

## 5. localStorage の保存と初期データ（本物のデータ）

- Role: BE
- Purpose: 要件の「初期データ」と「localStorage への保存」を実現し、本・利用者を本物のデータに置き換える。Task 2（API 仕様の合意）と Task 3（モック）の両方が完了してから開始する
- What to do: `src/store.ts` に localStorage の読み書きを作る（API 呼び出しのたびに localStorage から読み、メモリにキャッシュしない）。`src/api/seed.ts` に初期データ（本10冊、利用者5人、デモ貸出2件）を作る。本・利用者の名前は実在しないサンプルとして BE が作成し、PR で FE が確認する。デモ貸出は、延滞中1件と返却期限内1件で、異なる本・異なる利用者を使い、日付は初回起動時のPCのローカル日付から計算する。保存済みデータがあれば初期データで上書きしない。`listBooks(query)`（タイトル・著者名で検索）と `listUsers()` を本物に置き換える（貸出状況の判定は Task 7）
- Done when: localStorage を空にして再読み込みし、Console で `api.listBooks().then(console.log)` が10冊、`api.listUsers().then(console.log)` が5人を表示する。`api.listBooks("（本のタイトルの一部）").then(console.log)` で一致する本だけが出る。DevTools の Application → localStorage に貸出記録が2件（延滞中1件、期限内1件）あり、延滞中の返却期限が今日より前、期限内のものは今日以降になっている。再読み込みしても貸出記録の ID が変わらない（上書きされない）。`npm run build` passes
- Files touched: src/store.ts, src/api/seed.ts, src/api/books.ts, src/api/users.ts
- Depends on: 2, 3

## 6. 本の一覧・検索タブ（一覧・検索・利用者選択・状態表示）

- Role: FE
- Purpose: 1つ目の画面を作り、本の確認・検索と利用者の選択をできるようにする
- What to do: `src/components/BookList.tsx`（本のタイトル、著者名、「貸出可能」「貸出中」の状態、検索欄、「借りる」ボタン）と `src/components/UserSelect.tsx`（利用者のプルダウン、初期値は未選択）を作り、「本の一覧・検索」タブに入れる。検索欄に入力すると `api.listBooks(query)` で絞り込む。貸出中の本のボタンは灰色で、クリックしても何も起きない。`listBooks` が返す状態が「延滞」の本も、一覧画面では「貸出中」と表示し、「借りる」ボタンを無効（灰色）にする（「延滞」とは表示しない）。「借りる」ボタンを押したときの処理は Task 11 で作る。スタイルは `src/styles/*.css` に置く
- Done when: 「本の一覧・検索」タブに本のタイトル・著者名・状態が並ぶ。検索欄にタイトルまたは著者名の一部を入れると一致する本だけが残る。利用者を選んでから別のタブに切り替えて戻っても、選んだ利用者が残っている。貸出中の本のボタンは灰色でクリックしても何も起きない。デモの延滞中の本も、状態は「貸出中」と表示され（「延滞」とは表示されない）、「借りる」ボタンは灰色でクリックしても何も起きない。`npm run build` passes
- Files touched: src/components/BookList.tsx, src/components/UserSelect.tsx, src/styles/books.css, src/App.tsx
- Depends on: 4

## 7. 貸出状況の判定と延滞（日付ルール）

- Role: BE
- Purpose: 貸出可能・貸出中・延滞と延滞日数を、Loan から日付単位で判定できるようにする
- What to do: `src/rules.ts` に日付の計算を作る（PCのローカル日付、返却期限は貸出日の7日後、延滞の判定は日付単位、返却期限当日は延滞ではなく翌日から延滞、延滞日数は返却期限の翌日を1日目として数える）。`listBooks` に貸出状況を含める。`listActiveLoans()`（未返却の貸出、本のタイトル・利用者名つき）と `listOverdueLoans()`（延滞中の貸出、延滞日数つき）を本物に置き換える
- Done when: Console で `api.listBooks().then(console.log)` を呼ぶと、デモの貸出対象の2冊が貸出中（または延滞）、それ以外が貸出可能になっている。`api.listActiveLoans().then(console.log)` に未返却の貸出2件、`api.listOverdueLoans().then(console.log)` に延滞中の1件と延滞日数が出る。DevTools の localStorage で延滞中の貸出の返却期限を「今日」に書き換えて再読み込みすると `listOverdueLoans()` が空になり、「昨日」にすると延滞日数1で出る。`npm run build` passes
- Files touched: src/rules.ts, src/api/books.ts, src/api/loans.ts
- Depends on: 5

## 8. 貸出（borrowBook）の実装と貸出ルール

- Role: BE
- Purpose: 貸出の記録と、すべての拒否条件を API 側で必ず確認する
- What to do: `src/api/borrow.ts` の `borrowBook(userId, bookId)` を本物にして、貸出日=今日のローカル日付、返却期限=貸出日の7日後の Loan を作って localStorage に保存する。確認の順序は ①利用者が未選択 →「利用者を選択してください。」 ②本が貸出中 →「貸出中の本です。」 ③利用者に延滞中の本がある →「延滞中の本を返却してください。」 ④利用者が3冊借りている（返却済みは数えない）→「貸出上限の3冊に達しています。」。最初に該当したエラーだけを `throw new Error(...)` する。確認の関数は `src/rules.ts` に置く。API が直接呼ばれても同じ確認が必ず行われる
- Done when: Console で次を確認できる。`api.borrowBook(null, "（貸出可能な本のID）").catch(e => console.log(e.message))` が「利用者を選択してください。」を出す。貸出中の本の ID で呼ぶと「貸出中の本です。」を出す。延滞中の本（デモの延滞中の貸出の本）の ID で呼んでも「貸出中の本です。」を出す。延滞中の利用者が貸出可能な本を借りようとすると「延滞中の本を返却してください。」を出す。延滞していない利用者が3冊借りたあとに4冊目を借りようとすると「貸出上限の3冊に達しています。」を出す。貸出中の本を延滞中の利用者が借りようとすると「貸出中の本です。」だけを出す（順序）。成功時は `api.listActiveLoans().then(console.log)` に新しい貸出（返却期限が今日の7日後）が増え、再読み込みしても残る。`npm run build` passes
- Files touched: src/api/borrow.ts, src/rules.ts
- Depends on: 7

## 9. 返却（returnBook）の実装

- Role: BE
- Purpose: 返却日の記録と、二重返却の拒否を API 側で行う
- What to do: `src/api/returns.ts` の `returnBook(loanId)` を本物にして、実際の返却日（今日のローカル日付）を Loan に記録して localStorage に保存する。すでに返却済みの貸出の返却は `throw new Error("すでに返却済みです。")`（データは変えない）。返却後はその本が再び貸出可能になる
- Done when: Console で `api.listActiveLoans().then(console.log)` の貸出の ID で `api.returnBook("（ID）")` を呼ぶと、`api.listActiveLoans()` からその貸出が消え、`api.listBooks()` でその本が貸出可能に戻っている。同じ ID でもう一度呼ぶと `.catch(e => console.log(e.message))` が「すでに返却済みです。」を出し、データは変わらない。再読み込みしても返却済みのままである。`npm run build` passes
- Files touched: src/api/returns.ts
- Depends on: 7

## 10. docs/api.md に初期データと保存仕様を追記

- Role: PM
- Purpose: BE が作成し FE が確認した初期データと保存の仕様を、仕様書に残す
- What to do: `docs/api.md` に、本10冊・利用者5人の一覧（Task 5 で BE が作成した名前）、デモ貸出2件の作り方（延滞中1件・期限内1件、日付は初回起動時のローカル日付を基準、`YYYY-MM-DD` 形式）、localStorage のキー名、保存済みデータがある場合は上書きしないこと、選択中の利用者は保存しないことを追記する。Task 5 の実装と見比べる。`docs/api.md` の更新順は Task 2 → 10 → 14
- Done when: `docs/api.md` の本10冊・利用者5人の名前が、実装（`api.listBooks()` / `api.listUsers()` の出力）と一致している。デモ貸出と localStorage のキー名の説明が、DevTools の Application → localStorage の内容と一致している。`npm run build` passes
- Files touched: docs/api.md
- Depends on: 2, 5

## 11. 貸出の操作と、貸出日・返却期限・エラーの表示

- Role: FE
- Purpose: 貸出の操作を画面から行えるようにし、結果と拒否の理由を表示する。依存する BE の Task 8（`borrowBook` の本実装）が先に完了している必要がある
- What to do: 「借りる」ボタンで `api.borrowBook(userId, bookId)` を呼ぶ。成功したら一覧を更新し、その本の状態を「貸出中」にして貸出日と返却期限を表示する。失敗したら `Error` の message を画面に表示する（複数の拒否条件に該当しても API が返した1件だけを表示する。新しい操作で前のメッセージは消す）。メッセージ表示用に `src/components/MessageBanner.tsx` を作る
- Done when: 利用者を選んで貸出可能な本の「借りる」を押すと、その本が「貸出中」になり、貸出日と返却期限（貸出日の7日後）が表示される。利用者を選ばずに押すと、赤字で「利用者を選択してください。」が出る。延滞中の本がある利用者で押すと「延滞中の本を返却してください。」、3冊借りている利用者で押すと「貸出上限の3冊に達しています。」が出る。`npm run build` passes
- Files touched: src/components/BookList.tsx, src/components/MessageBanner.tsx, src/styles/books.css, src/App.tsx
- Depends on: 6, 8

## 12. 貸出・返却管理タブ（貸出中の一覧と返却）

- Role: FE
- Purpose: 2つ目の画面を作り、貸出中の本を確認して返却できるようにする
- What to do: `src/components/LoanList.tsx` を作り、貸出中の本のタイトル、利用者名、貸出日、返却期限、「返却」ボタンを表示して「貸出・返却管理」タブに入れる。「返却」ボタンで `api.returnBook(loanId)` を呼び、成功したら一覧を更新する。失敗したら Task 11 で作った `MessageBanner` で message（「すでに返却済みです。」など）を表示する
- Done when: 「貸出・返却管理」タブにデモの貸出中2件が、本のタイトル・利用者名・貸出日・返却期限つきで並ぶ。「返却」を押すとその行が消え、「本の一覧・検索」タブでその本が「貸出可能」に戻っている。ブラウザのタブを2つ開き、片方で返却したあと、もう片方の古い画面で同じ行の「返却」を押すと「すでに返却済みです。」が表示される。`npm run build` passes
- Files touched: src/components/LoanList.tsx, src/styles/loans.css, src/App.tsx
- Depends on: 4, 9, 11

## 13. 延滞リストタブ

- Role: FE
- Purpose: 3つ目の画面を作り、延滞中の本と利用者を確認できるようにする
- What to do: `src/components/OverdueList.tsx` を作り、延滞中の本のタイトル、利用者名、返却期限、延滞日数を表示して「延滞リスト」タブに入れる（`api.listOverdueLoans()` を使う）
- Done when: 「延滞リスト」タブにデモの延滞中1件が、タイトル・利用者名・返却期限・延滞日数つきで表示され、期限内の1件は表示されない。「貸出・返却管理」タブでその延滞中の本を返却してから戻ると、延滞リストから消えている。`npm run build` passes
- Files touched: src/components/OverdueList.tsx, src/styles/overdue.css, src/App.tsx
- Depends on: 4, 7, 12

## 14. docs/api.md にルールとエラーメッセージを追記

- Role: PM
- Purpose: 貸出・返却のルールとエラーを、実装と食い違わないように仕様書へ残す
- What to do: `docs/api.md` に、日付ルール（貸出期間7日、返却期限当日は延滞ではない、延滞日数の数え方）、`borrowBook` の確認順序①〜④、`returnBook` の二重返却、5つのエラーメッセージ（要件の文言どおり）を追記する。Task 8・9 の実装を Console で動かして、書いた内容と一致することを確認する。`docs/api.md` の更新順は Task 2 → 10 → 14
- Done when: `docs/api.md` に5つのエラーメッセージが `docs/requirements.md` と一字一句同じ文言で載っている。`borrowBook` の確認順序が ①〜④ の順に書かれ、各エラーがどの関数で出るか分かる。Task 8・9 の Console 確認と食い違いがない。`npm run build` passes
- Files touched: docs/api.md
- Depends on: 8, 9, 10

## 15. README.md に起動方法とデモ手順を整理

- Role: PM
- Purpose: 発表で誰でも同じ操作でデモできるようにする
- What to do: `README.md` の既存の構成（ベトナム語）に合わせて、要件の「発表で見せる操作」8ステップ（検索 → 利用者選択 → 貸出 → 返却期限表示 → 貸出中になる → 重複貸出の拒否 → 返却 → 貸出可能に戻る）をデモ手順として追記する。既存のチームの役割分担・作業ルールの記述は変えない
- Done when: `README.md` のデモ手順に沿って `npm run dev` を操作すると、8ステップがすべてその順で画面上で再現できる。起動方法の記述どおりに `npm install` → `npm run dev` で起動できる。`npm run build` passes
- Files touched: README.md
- Depends on: 11, 12, 13

## 16. 全体の動作確認と結果の記録

- Role: PM
- Purpose: 要件の全機能と境界ルールを一通り操作し、できていない点を洗い出す
- What to do: `docs/requirements.md` の Rules / Interactions / 発表で見せる操作 の各項目を `npm run dev` で1つずつ操作して確認し、結果（OK / NG）を `README.md` の「動作確認結果」の節に表で記録する（localStorage を空にした初回起動、再読み込み後のデータ保持、重複貸出、4つの拒否条件の順序、返却期限当日・翌日、二重返却を含む）。NG の項目は、内容と再現手順を記録し、修正用 Issue の候補として一覧にする。このタスクの中で担当外のソースコード（`src/`）は修正しない。BE（QA）にも同じ確認を依頼してダブルチェックする
- Done when: `README.md` の「動作確認結果」に、Rules / Interactions / 発表で見せる操作の全項目が OK / NG つきで並び、NG があれば内容・再現手順・修正用 Issue 候補が書かれている。localStorage を空にして初回起動したときにデモ貸出2件が貸出・返却管理と延滞リストに表示されることが OK になっている。`npm run build` passes
- Files touched: README.md
- Depends on: 10, 11, 12, 13, 14, 15

---

Count:

- PM: 5 tasks (2, 10, 14, 15, 16)
- FE: 6 tasks (1, 4, 6, 11, 12, 13)
- BE: 5 tasks (3, 5, 7, 8, 9)

作業順序（各メンバーは一度に1つ。同じ段階の別メンバーのタスクは同時に進められる）:

- 段階 A: FE 1
- 段階 B: PM 2
- 段階 C: BE 3
- 段階 D: FE 4 / BE 5
- 段階 E: FE 6 / BE 7 / PM 10
- 段階 F: BE 8
- 段階 G: FE 11 / BE 9
- 段階 H: FE 12 / PM 14
- 段階 I: FE 13
- 段階 J: PM 15
- 段階 K: PM 16
