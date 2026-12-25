# LibFlow — 図書の貸出・返却管理システム

- Nhóm: **Team 3（チーム 3）**
  - **Tech Lead / FE:** NGUYEN MINH DUY（グエン・ミン・ズイ）
  - **PM:** VO XUAN NGOC（ヴォー・スアン・ゴック）
  - **BE / QA:** TÔN THẤT MINH HIẾU（トン・タット・ミン・ヒエウ）
- Chủ đề: 蔵書の検索・貸出・返却・延滞管理までを1画面で一元管理する業務向け図書管理Webアプリ
- Khách hàng: 企業内図書室・地域の図書館（司書・利用者向け）
- Thao tác trình bày: 「図書を検索して『借りる』ボタンを押すと『貸出中』に変わり、貸出中の本は再度借りられない。『返却』ボタンを押すと『貸出可能』に戻る」

## Cách chạy

Cần Node.js 22 trở lên (`node -v`).

```bash
npm install
npm run dev
```

Mở địa chỉ hiện ra (ví dụ `http://localhost:5173`) trong trình duyệt. Dừng bằng `Ctrl + C`.

Kiểm tra kiểu (TypeScript): `npm run build` phải chạy qua mà không có lỗi.

Không có server hay cơ sở dữ liệu. Dữ liệu được lưu trong `localStorage` của trình duyệt.

## Các bước demo (8 thao tác trình bày)

Ai cũng có thể tái hiện lại theo đúng thứ tự dưới đây. Màn hình hiển thị bằng tiếng Nhật.

**Chuẩn bị (dữ liệu ban đầu):** Khi mở lần đầu, ứng dụng có 10 cuốn sách, 5 người dùng và 2 bản ghi mượn mẫu (tính theo ngày hiện tại của máy):

| Sách | Người mượn | Trạng thái |
|---|---|---|
| `Quiet Rivers`（Mina Hale） | 田中 みお（M-0001） | Còn hạn (mượn 2 ngày trước) |
| `砂漠の図書館`（高瀬 蓮） | Alex Morgan（M-0002） | **Quá hạn** (mượn 10 ngày trước) |

Để bắt đầu lại từ dữ liệu ban đầu, mở DevTools (F12) → Console, chỉ xóa 3 khóa của LibFlow bằng lệnh dưới đây rồi tải lại trang (F5). Không dùng `localStorage.clear()` vì lệnh đó xóa cả dữ liệu của các ứng dụng khác trên cùng địa chỉ (origin). Đã mượn/trả trước đó thì dữ liệu vẫn được giữ nên cần làm bước này.

```js
["libflow.books", "libflow.users", "libflow.loans"].forEach((key) => localStorage.removeItem(key));
```

Demo dùng sách **`星の航海日誌`（青山 悠）** và người dùng **佐藤 健（M-0003）** (không mượn sách nào, không quá hạn nên mượn được).

| # | Thao tác | Việc cần làm trên màn hình | Kết quả mong đợi |
|---|---|---|---|
| 1 | Tìm sách | Ở tab **「本の一覧・検索」**, nhập `星の航海日誌` (hoặc `青山`) vào ô **「図書検索」** | Danh sách thu hẹp lại; `星の航海日誌` hiển thị **「貸出可能」**. Nếu nhập `青山` thì có thêm `数学の散歩道` |
| 2 | Chọn người dùng | Ở ô **「利用者」**, chọn `佐藤 健（M-0003）` | Người dùng được chọn |
| 3 | Bấm nút mượn | Bấm nút **「借りる」** ở dòng `星の航海日誌` | Việc mượn thành công, không có thông báo lỗi |
| 4 | Hiển thị hạn trả | Xem ô trạng thái của dòng `星の航海日誌` | Hiện **「貸出日：（ngày hôm nay）／ 返却期限：（hôm nay + 7 ngày）」** |
| 5 | Trạng thái thành 「貸出中」 | Xem nhãn trạng thái của dòng đó | Đổi từ 「貸出可能」 sang **「貸出中」**; nút 「借りる」 chuyển sang màu xám. Số trong tab **「貸出・返却管理」** tăng thêm 1 (2 → 3) |
| 6 | Xác nhận không mượn trùng | Thử bấm nút 「借りる」 màu xám của `星の航海日誌` (cũng có thể thử với `Quiet Rivers` và `砂漠の図書館`) | Không xảy ra gì, sách không thể mượn lần nữa (sách quá hạn cũng hiển thị 「貸出中」). Kiểm tra thêm phía API: chạy `await window.api.borrowBook("user-3", "book-1")` trong Console (chỉ khi dùng `npm run dev`) → lỗi **「貸出中の本です。」** |
| 7 | Trả sách | Chuyển sang tab **「貸出・返却管理」**, bấm nút **「返却」** ở dòng `星の航海日誌`（佐藤 健） | Dòng đó biến mất khỏi danh sách; số trong tab giảm đi 1 |
| 8 | Trạng thái trở lại 「貸出可能」 | Quay lại tab **「本の一覧・検索」** và xem `星の航海日誌` | Trạng thái trở lại **「貸出可能」**, nút 「借りる」 bấm được trở lại |

Ghi chú:

- Chuyển tab rồi quay lại thì người dùng đã chọn vẫn được giữ. Tải lại trang (F5) thì lựa chọn người dùng bị xóa, nhưng bản ghi mượn vẫn còn.
- Nếu bấm 「借りる」 khi chưa chọn người dùng sẽ hiện 「利用者を選択してください。」. Với 砂漠の図書館 và Alex Morgan (đang quá hạn), tab **「延滞リスト」** hiển thị hạn trả và số ngày quá hạn. Số ngày quá hạn thay đổi theo ngày chạy và hạn trả, nên "3 ngày" chỉ là ví dụ khi vừa khởi tạo dữ liệu ban đầu (mượn 10 ngày trước → hạn trả là 3 ngày trước ngày hôm nay). Nếu dữ liệu đã được tạo từ những ngày trước thì số ngày sẽ lớn hơn.

## Kết quả kiểm tra hoạt động（動作確認結果）

Người kiểm tra: Võ Xuân Ngọc（PM）(Task 16). Chỉ ghi lại kết quả, **không sửa `src/`**. Mục nào chưa kiểm tra thì không ghi OK (BE/QA kiểm tra lại độc lập ở phần "Danh sách kiểm tra gửi BE / QA" bên dưới).

**Môi trường kiểm tra**

- Ngày giờ của máy: 2026-12-21 (múi giờ GMT+7). `npm run dev` (Vite 8.4.1), trình duyệt tích hợp của OpenCode (Chromium)
- Dùng cổng chưa từng dùng `http://localhost:47213` (origin riêng nên không ảnh hưởng `localStorage` của các cổng khác như 5173). Trước khi mở app đã xác nhận `localStorage.length === 0`
- Cổng 5199 từng được dùng trong lần kiểm tra trước (còn sót `libflow.*` và `other.app.key`), nên đã **bỏ** cổng đó và không dùng lại
- Dữ liệu thử được tạo bằng thao tác trên giao diện, `window.api` (chỉ có khi `npm run dev`) và sửa trực tiếp `localStorage` của origin thử nghiệm (chỉ để tạo các khoản mượn có hạn trả khác nhau). Sau khi kiểm tra đã dừng dev server
- Đồng hồ của máy không thay đổi được, nên việc "qua nửa đêm" được kiểm tra bằng cách thay `Date` trong trang thành 22/12 00:30 giờ địa phương (= 21/12 17:30 UTC). Mục này ghi chú "Date thay thế"

**Tổng kết:** 52 mục. OK: 50, NG: 2 (cùng một nguyên nhân: danh sách ở tab cũ không được cập nhật khi thao tác ở tab khác, xem "Mục NG"). `npm run build` chạy qua không có lỗi.

### 1. Khởi động lần đầu và dữ liệu

| # | Hạng mục | Cách kiểm tra | Kết quả thực tế | Kết quả |
|---|---|---|---|---|
| 1 | Khởi động lần đầu khi `localStorage` trống | Mở origin mới (length = 0) rồi mở app | Tự tạo 3 khóa `libflow.books` / `libflow.users` / `libflow.loans`, không có lỗi trong console | OK |
| 2 | Dữ liệu ban đầu: 10 sách | Xem `localStorage` và danh sách | 10 sách, tab hiển thị `本の一覧・検索 (10)` | OK |
| 3 | Dữ liệu ban đầu: 5 người dùng | Xem ô 「利用者」 | 5 người (M-0001 đến M-0005) | OK |
| 4 | Dữ liệu ban đầu: 2 khoản mượn, 1 khoản quá hạn | Xem tab 「貸出・返却管理」 và 「延滞リスト」 | 貸出・返却管理 có 2 dòng (`Quiet Rivers` / 田中 みお, `砂漠の図書館` / Alex Morgan), 延滞リスト có 1 dòng (`砂漠の図書館`, hạn 2026-12-18, 3日延滞). 2 khoản dùng sách và người khác nhau | OK |
| 5 | Ngày của dữ liệu mẫu theo ngày hiện tại | Xem `borrowedAt` / `dueDate` | Mượn 2 ngày trước (hạn +5 ngày) và 10 ngày trước (hạn 3 ngày trước), tính theo ngày local | OK |
| 6 | Giữ dữ liệu sau khi tải lại | Mượn `星の航海日誌` → F5 | Khoản mượn còn nguyên, `localStorage` không đổi, `星の航海日誌` vẫn là 「貸出中」, dữ liệu mẫu không bị ghi đè hay nhân đôi | OK |
| 7 | Lựa chọn người dùng sau khi tải lại | F5 sau khi chọn 佐藤 健 | Quay về 「利用者を選択してください」 (đúng yêu cầu: không cần giữ) | OK |
| 8 | Lệnh xóa 3 khóa trong README | Chạy lệnh ở phần "Chuẩn bị" rồi F5 | Chỉ xóa 3 khóa của LibFlow (`other.app.key` vẫn còn), F5 tạo lại 10 sách / 5 người / 2 khoản mượn | OK |

### 2. Rules

| # | Hạng mục | Cách kiểm tra | Kết quả thực tế | Kết quả |
|---|---|---|---|---|
| R1 | Ngày mượn = ngày local lúc bấm nút | Bấm 「借りる」 (ngày thật 2026-12-21). Gọi `borrowBook` với `Date` thay thế (22/12 00:30 local, 21/12 UTC) | `borrowedAt` = `2026-12-21`; với `Date` thay thế là `2026-12-22` (theo ngày local, không phải UTC) | OK |
| R2 | Thời hạn 7 ngày | Xem `dueDate` | 12-21 → 12-28, `Date` thay thế 12-22 → 12-29 | OK |
| R3 | Quá hạn tính theo ngày, không theo giờ | `Date` thay thế 00:30 ngày 22/12, hạn 21/12 | `The Last Orchard` (hạn 12-21) bị tính 1日延滞 dù mới 00:30. Ngày thật 17:16 cùng hạn thì không quá hạn | OK (Date thay thế) |
| R4 | Tối đa 3 cuốn | 佐藤 健 mượn cuốn thứ 4 | Từ chối với 「貸出上限の3冊に達しています。」, số khoản mượn giữ nguyên là 3 | OK |
| R5 | Hiển thị trạng thái | Xem danh sách sách | Chỉ có 「貸出可能」 / 「貸出中」. Sách quá hạn (`砂漠の図書館`) cũng hiện 「貸出中」, thông tin quá hạn chỉ ở 「延滞リスト」 | OK |
| R6 | Không mượn trùng (kể cả sách quá hạn) | Nút của sách đang mượn / quá hạn. `api.borrowBook` với book-1 / book-2 / book-3 | Nút bị `disabled` (màu xám), bấm không có gì xảy ra. API trả 「貸出中の本です。」 cho cả 3 trường hợp, số khoản mượn không đổi | OK |
| R7 | Ngày hạn trả chưa phải quá hạn | Sửa `dueDate` = hôm nay / ngày mai | Không có trong 延滞リスト, sách hiện 「貸出中」, người đó vẫn mượn được | OK |
| R8 | Quá hạn từ ngày hôm sau | Sửa `dueDate` = hôm qua | Xuất hiện trong 延滞リスト với 「1日延滞」, người đó không mượn được | OK |
| R9 | Người có sách quá hạn không mượn được | Alex Morgan (quá hạn) bấm 「借りる」 | 「延滞中の本を返却してください。」, không có khoản mượn mới | OK |
| R10 | Chưa chọn người dùng thì không mượn được | Bấm 「借りる」 khi chưa chọn | 「利用者を選択してください。」, không có khoản mượn mới | OK |
| R11 | Thứ tự ① chưa chọn người dùng > ② sách đang mượn | `borrowBook(null, "book-1")` / `("", "book-3")` / `(null, "book-10")` | Cả 3 đều 「利用者を選択してください。」 (chỉ 1 thông báo) | OK |
| R12 | Thứ tự ② sách đang mượn > ③ có sách quá hạn | user-2 (quá hạn) mượn book-1 (đang mượn) và book-3 (sách quá hạn của chính mình) | Cả 2 đều 「貸出中の本です。」 | OK |
| R13 | Thứ tự ② sách đang mượn > ④ đủ 3 cuốn | user-3 (đủ 3 cuốn) mượn book-1 (của mình) và book-2 (của người khác) | Cả 2 đều 「貸出中の本です。」 | OK |
| R14 | Thứ tự ③ có sách quá hạn > ④ đủ 3 cuốn | user-5 có 3 cuốn trong đó 1 quá hạn, mượn sách còn trống: bấm trên giao diện và `api` | Cả 2 đều 「延滞中の本を返却してください。」. Chỉ đủ 3 cuốn (không quá hạn) thì 「貸出上限の3冊に達しています。」 (xem R4) | OK |
| R15 | Không mượn được 2 lần cùng một khoản | `returnBook("loan-2")` khi đã trả | 「すでに返却済みです。」, nội dung `libflow.loans` không đổi | OK |
| R16 | Sau khi trả có thể mượn lại | Trả `砂漠の図書館` (quá hạn) → Alex Morgan mượn lại | Sách về 「貸出可能」, 延滞リスト giảm còn 0 dòng của Alex, mượn lại thành công (hiện hạn trả mới) | OK |
| R17 | Hiển thị lý do khi không mượn/trả được | Cả 5 thông báo trong 「エラーメッセージ一覧」 | 「利用者を選択してください。」「延滞中の本を返却してください。」「貸出上限の3冊に達しています。」 hiện trên giao diện khi bấm nút. 「貸出中の本です。」「すでに返却済みです。」 hiện trên giao diện ở thử nghiệm 2 tab (mục NG-1, NG-2) | OK |
| R18 | Số ngày quá hạn: hôm sau hạn là ngày thứ 1 | Hạn 12-20 / 12-19 / 12-18 / 12-14 (hôm nay 12-21) | 1日 / 2日 / 3日 / 7日延滞 | OK |

### 3. Interactions

| # | Hạng mục | Cách kiểm tra | Kết quả thực tế | Kết quả |
|---|---|---|---|---|
| I1 | Tìm theo tên sách hoặc tác giả | Nhập `青山`, `星の航海日誌`, `Mina`, `mina hale`, `高瀬`, `海辺`, `zzz` | Hiển thị đúng các sách khớp (không phân biệt hoa thường), `zzz` hiện 「該当する本が見つかりません。」 | OK |
| I2 | Chọn người dùng và mượn sách còn trống | Chọn 佐藤 健 → 「借りる」 ở `星の航海日誌` | Tạo khoản mượn, sách thành 「貸出中」 | OK |
| I3 | Hiển thị ngày mượn và hạn trả | Xem dòng vừa mượn | 「貸出日：2026-12-21 ／ 返却期限：2026-12-28」 | OK |
| I4 | Trả sách ở 貸出・返却管理 | Bấm 「返却」 ở `星の航海日誌` | Dòng biến mất, `returnedAt` được ghi, sách về 「貸出可能」 | OK |
| I5 | Sách quá hạn hiện ở 延滞リスト | Xem tab 「延滞リスト」 | Có sách, người dùng, hạn trả, số ngày quá hạn | OK |
| I6 | Nút mượn của sách đang mượn màu xám, bấm không có gì | Bấm bằng chuột và `click()` trong DOM | Màu xám (`disabled`), không có khoản mượn mới và không có thông báo | OK |
| I7 | Sách quá hạn cũng hiện 「貸出中」, nút xám | Xem `砂漠の図書館` | 「貸出中」, nút xám, bấm không có gì | OK |
| I8 | Gọi API trực tiếp cho sách đang mượn | `await window.api.borrowBook("user-3", "book-1")` | Lỗi 「貸出中の本です。」, không có khoản mượn mới | OK |
| I9 | Không chọn người dùng mà bấm mượn | Bấm 「借りる」 | 「利用者を選択してください。」 | OK |
| I10 | Người đủ 3 cuốn / người có sách quá hạn bấm mượn | 佐藤 健 (3 cuốn), Alex Morgan (quá hạn) | Lần lượt 「貸出上限の3冊に達しています。」 / 「延滞中の本を返却してください。」 | OK |
| I11 | Nhiều điều kiện từ chối thì chỉ hiện thông báo đầu tiên | Xem R11 đến R14 | Chỉ hiện 1 thông báo theo đúng thứ tự | OK |
| I12 | Trả lại khoản đã trả | `returnBook` cho khoản đã trả | 「すでに返却済みです。」, dữ liệu không đổi. Trên giao diện, dòng đã trả biến mất nên chỉ gặp thông báo này ở tab cũ (NG-1) | OK |
| I13 | Chuyển tab rồi quay lại vẫn giữ người dùng đã chọn | 本の一覧 → 延滞リスト → 本の一覧 (cũng ở 貸出・返却管理) | Vẫn là 佐藤 健（M-0003） | OK |
| I14 | Tải lại thì lựa chọn người dùng không cần giữ, khoản mượn vẫn còn | F5 | Lựa chọn bị xóa, khoản mượn còn nguyên | OK |
| I15 | Lần đầu hiện 2 khoản mẫu ở 貸出・返却管理 và 延滞リスト | Xem mục 4 ở bảng 1 | 2 khoản ở 貸出・返却管理, 1 khoản ở 延滞リスト | OK |
| I16 | Từ lần thứ 2 dùng dữ liệu đã lưu, không bị ghi đè | F5 nhiều lần, xóa 3 khóa rồi F5 | Dữ liệu đã lưu được giữ. Chỉ khi xóa khóa mới tạo lại dữ liệu mẫu | OK |

### 4. 8 thao tác trình bày (đúng thứ tự trong "Các bước demo")

Bắt đầu từ dữ liệu ban đầu (sau khi xóa 3 khóa), dùng `星の航海日誌` và 佐藤 健（M-0003）.

| # | Thao tác | Kết quả thực tế | Kết quả |
|---|---|---|---|
| 1 | Tìm sách | Nhập `青山` ra 2 cuốn (`星の航海日誌`, `数学の散歩道`), nhập `星の航海日誌` ra 1 cuốn 「貸出可能」 | OK |
| 2 | Chọn người dùng | Chọn được `佐藤 健（M-0003）` | OK |
| 3 | Bấm nút mượn | Mượn thành công, không có thông báo lỗi | OK |
| 4 | Hiển thị hạn trả | 「貸出日：2026-12-21 ／ 返却期限：2026-12-28」 | OK |
| 5 | Trạng thái thành 「貸出中」 | Đổi thành 「貸出中」, nút xám, tab 貸出・返却管理 từ 2 lên 3 | OK |
| 6 | Không mượn trùng | Bấm nút xám không có gì xảy ra. `window.api.borrowBook("user-3", "book-1")` → 「貸出中の本です。」 | OK |
| 7 | Trả sách | Ở 貸出・返却管理 bấm 「返却」: dòng biến mất, tab giảm từ 3 xuống 2 | OK |
| 8 | Trạng thái về 「貸出可能」 | Quay lại 本の一覧・検索: 「貸出可能」, nút 「借りる」 bấm được | OK |

### 5. Kiểm tra lại: trả sách ở nhiều tab thì danh sách ở tab cũ không được cập nhật

Lỗi đã phát hiện ở lần review trước. Lần này vẫn **chưa được sửa**. Dữ liệu không bị hỏng (API từ chối đúng), nhưng màn hình hiển thị sai.

| # | Hạng mục | Kết quả thực tế | Kết quả |
|---|---|---|---|
| NG-1 | Tab B trả sách → danh sách 貸出・返却管理 ở tab A (không tải lại) | Tab A vẫn hiện dòng `Quiet Rivers` với nút 「返却」 và số 「貸出・返却管理 (10)」 dù thực tế đã trả. Bấm 「返却」 ở tab A chỉ hiện 「すでに返却済みです。」, dòng không biến mất. Chuyển tab rồi quay lại vẫn còn dòng đó | NG |
| NG-2 | Tab B mượn sách → danh sách sách ở tab A | Tab A vẫn hiện `Quiet Rivers` là 「貸出可能」 với nút bấm được. Bấm thì hiện 「貸出中の本です。」 nhưng danh sách vẫn 「貸出可能」, số 「貸出・返却管理 (9)」 cũng không cập nhật (thực tế 10) | NG |

### Mục NG và đề xuất Issue

**NG-1 / NG-2: danh sách ở tab cũ không được cập nhật**

- Nội dung: `App.tsx` chỉ tải lại danh sách sau khi mượn/trả **thành công**. Khi lỗi (ví dụ 「すでに返却済みです。」 「貸出中の本です。」) hoặc khi chuyển tab / quay lại cửa sổ thì không tải lại, nên tab cũ giữ trạng thái cũ và bấm lại sẽ lặp lại cùng một lỗi. Không có xử lý nào theo dõi thay đổi từ tab khác (không có `storage`, `focus`, `visibilitychange`)
- Cách tái hiện (NG-1):
  1. Mở `npm run dev` ở 2 tab trình duyệt cùng origin (tab A, tab B). Ở tab A mở 「貸出・返却管理」
  2. Ở tab B mở 「貸出・返却管理」 và bấm 「返却」 ở `Quiet Rivers`
  3. Quay lại tab A (không tải lại) và bấm 「返却」 ở `Quiet Rivers`
  4. Kết quả: hiện 「すでに返却済みです。」 nhưng dòng vẫn còn. Chuyển tab rồi quay lại vẫn còn. Mong đợi: dòng biến mất
- Cách tái hiện (NG-2):
  1. Ở tab A (đã tải lại) chọn 田中 みお, xác nhận `Quiet Rivers` là 「貸出可能」 (sau khi đã trả)
  2. Ở tab B chọn Priya Shah và mượn `Quiet Rivers`
  3. Ở tab A bấm 「借りる」 của `Quiet Rivers`
  4. Kết quả: hiện 「貸出中の本です。」 nhưng sách vẫn 「貸出可能」 và nút bấm được. Mong đợi: sách chuyển sang 「貸出中」 và nút xám
- Phạm vi: file của FE (`src/App.tsx`). API (BE) đã từ chối đúng nên không cần sửa
- Đề xuất Issue (chưa tạo, đợi Leader quyết định):
  - `[FE] Tải lại danh sách khi mượn/trả bị lỗi` (gọi `listBooks` / `refreshLoans` trong `catch` của `handleBorrow` / `handleReturn`)
  - `[FE] Tải lại danh sách khi chuyển tab và khi quay lại cửa sổ` (FE không đọc `localStorage` trực tiếp, nên tải lại qua `src/api/` khi chuyển tab / `focus` / `visibilitychange`)

**Quan sát (không tính NG, không có trong yêu cầu)**

- Con số trên tab 「本の一覧・検索 (n)」 là số sách sau khi lọc (ví dụ tìm `星の航海日誌` thì hiện `(1)`), không phải tổng số sách. Nếu muốn luôn hiện tổng thì cần làm rõ yêu cầu
- `returnBook` với ID không tồn tại trả về thông báo ngoài danh sách (「貸出記録 "loan-999" が見つかりません。」). Giao diện không tạo được trường hợp này

### Danh sách kiểm tra gửi BE / QA (kiểm tra lại độc lập)

Dùng cổng chưa từng dùng (ví dụ `npx vite --port 47213 --strictPort`) để không ảnh hưởng `localStorage` của các cổng khác. Trước khi mở app, xác nhận `localStorage.length === 0`. Không dùng `localStorage.clear()`. Ghi kết quả vào cột cuối, chưa kiểm tra thì để trống (không ghi OK).

| # | Hạng mục cần kiểm tra | Cách kiểm tra | OK / NG (BE) |
|---|---|---|---|
| Q1 | Khởi động lần đầu khi `localStorage` trống | Mở app trên origin trống: 3 khóa `libflow.*`, không có lỗi console | |
| Q2 | Dữ liệu ban đầu | 10 sách, 5 người dùng, 2 khoản mượn (1 quá hạn 3 ngày, 1 còn hạn), 2 khoản hiện ở 貸出・返却管理 và 延滞リスト | |
| Q3 | Giữ dữ liệu sau khi tải lại | Mượn 1 cuốn → F5: khoản mượn còn, lựa chọn người dùng bị xóa | |
| Q4 | Mượn trùng bị từ chối | Nút xám + `await window.api.borrowBook("user-3","book-1")` (đang mượn) và `("user-3","book-3")` (quá hạn) → 「貸出中の本です。」 | |
| Q5 | 4 điều kiện từ chối và thứ tự | ① không chọn người dùng ② sách đang mượn ③ có sách quá hạn ④ đủ 3 cuốn. Thử các cặp ①>②, ②>③, ②>④, ③>④: chỉ hiện 1 thông báo đầu tiên | |
| Q6 | Ngày hạn trả và ngày hôm sau | Sửa `dueDate` trong `libflow.loans` = hôm nay (không quá hạn, vẫn mượn được) và = hôm qua (1日延滞, không mượn được) | |
| Q7 | Tính số ngày quá hạn | Hạn = 1 / 2 / 3 / 7 ngày trước → 1日 / 2日 / 3日 / 7日延滞 | |
| Q8 | Trả sách 2 lần bị từ chối | `await window.api.returnBook("loan-2")` sau khi đã trả → 「すでに返却済みです。」, `libflow.loans` không đổi | |
| Q9 | Giữ lựa chọn người dùng | Chọn người dùng → 延滞リスト → 本の一覧・検索: vẫn giữ | |
| Q10 | 8 bước demo trong README | Làm đúng thứ tự (xóa 3 khóa bằng lệnh trong README trước khi bắt đầu) | |
| Q11 | Ngày mượn và hạn 7 ngày | `borrowedAt` = ngày local, `dueDate` = +7 ngày | |
| Q12 | Giới hạn 3 cuốn | Cuốn thứ 4 → 「貸出上限の3冊に達しています。」 | |
| Q13 | Tìm kiếm | Theo tên sách, tên tác giả, không phân biệt hoa thường, không có kết quả | |
| Q14 | Trạng thái và nút | Sách quá hạn cũng hiện 「貸出中」, nút xám bấm không có gì | |
| Q15 | Kiểm tra lại lỗi nhiều tab (NG-1, NG-2) | Làm theo cách tái hiện ở phần "Mục NG", ghi lại đã sửa chưa | |
| Q16 | `npm run build` | Chạy qua không có lỗi | |

## Kết quả kiểm tra cuối cùng（最終確認結果）(Task 18)

Phần này là kết quả kiểm tra lại sau khi sửa lỗi (Task 17 / Issue #37 / PR #38), được **ghi thêm** vào cuối kết quả Task 16 ở trên. Kết quả Task 16 (52 mục, OK 50, NG 2) được giữ nguyên, không xóa hay sửa.

- Người kiểm tra: Võ Xuân Ngọc（PM）(Task 18 / Issue #39)
- Nhánh: `feature/39-final-retest`
- Commit được kiểm tra: `0de0388` (Merge pull request #38)
- Ngày kiểm tra: 2026-12-25

**Môi trường kiểm tra**

- Trình duyệt: trình duyệt tích hợp của OpenCode (Chromium)
- Múi giờ của máy: UTC+7
- Mỗi nhóm kiểm tra dùng một origin (cổng) riêng:

| Nhóm kiểm tra | Origin |
|---|---|
| Kiểm tra lại NG-1 / NG-2 | `localhost:47231` |
| Kiểm tra hồi quy giao diện (UI) | `localhost:5188` |
| Kiểm tra hồi quy toàn bộ 52 mục | `127.0.0.1:48391` |

- Kiểm tra 52 mục: trước khi khởi động đã xác nhận `localStorage.length === 0`
- Chỉ xóa 3 khóa của LibFlow (`libflow.books` / `libflow.users` / `libflow.loans`), đã xác nhận `other.app.key` vẫn được giữ

### 1. Kết quả kiểm tra lại của PM

| Hạng mục | Kết quả |
|---|---|
| Task 16 (kết quả cũ, giữ nguyên) | 52 mục: OK 50, NG 2 |
| Task 18 (kiểm tra lại 52 mục) | 52 mục: **OK 52, NG 0, chưa kiểm tra 0** |
| NG-1 (trả sách ở tab khác thì danh sách ở tab cũ không cập nhật) | Đã xác nhận sửa |
| NG-2 (mượn sách ở tab khác thì danh sách ở tab cũ không cập nhật) | Đã xác nhận sửa |
| 8 thao tác trình bày (xem "Các bước demo") | 8/8 OK |
| `npm run build` | Chạy qua không có lỗi |
| `npm ci` | 0 lỗ hổng bảo mật (vulnerabilities) |

### 2. Nội dung sửa (Task 17 / Issue #37 / PR #38)

- Đồng bộ trạng thái mượn/trả giữa nhiều tab
- Lấy dữ liệu mới nhất sau khi mượn/trả bị lỗi
- Giữ lựa chọn người dùng và điều kiện tìm kiếm
- Sửa hiển thị tổng số sách ở phần đầu trang (header)

### 3. Kết quả của BE / QA

- Người phụ trách: Tôn Thất Minh Hiếu（ヒエウ, `hieuminh-dev`）
- Đã nhận báo cáo từ người phụ trách BE / QA rằng việc kiểm tra hoạt động **thành công**
- Kết quả riêng từng mục Q1〜Q16 của BE / QA: **chưa xác nhận** (chưa nhận được kết quả riêng từng mục). Không suy ra là tất cả OK, nên cột "OK / NG (BE)" trong bảng Q1〜Q16 ở trên vẫn để trống. Kết quả chi tiết sẽ được ghi thêm khi nhận được từ người phụ trách
- Kết quả kiểm tra bổ sung Q1〜Q16 do **PM** thực hiện được ghi ở bảng riêng trong mục "5. Kiểm tra bổ sung Q1〜Q16 của PM" bên dưới. Đó **không phải** kết quả của BE / QA và không thay thế kết quả độc lập của BE / QA

### 4. Kiểm tra bổ sung và hạn chế

Các mục dưới đây được ghi **riêng**, không nằm trong 52 mục ban đầu và không tính vào tổng kết "OK 52".

| # | Hạng mục | Kết quả |
|---|---|---|
| A1 | Sự kiện `storage` | OK (kiểm tra bằng sự kiện thật) |
| A2 | Sự kiện `focus` | OK (kiểm tra bằng sự kiện thật) |
| A3 | Sự kiện `visibilitychange` | OK với sự kiện giả lập. Sự kiện thật: **chưa kiểm tra** |
| A4 | Hiển thị ở độ rộng 768〜1440px | OK |
| A5 | Hiển thị ở độ rộng 375px | Có hạn chế về hiển thị đã tồn tại từ trước (không phải do lần sửa này) |
| A6 | favicon | Đã tải được SVG (OK). Hiển thị trên tab trình duyệt: **chưa kiểm tra** |

Ghi chú:

- Kiểm tra qua ranh giới ngày (qua nửa đêm) dùng **ngày giả lập** và **dữ liệu thử**, không phải ngày thật của máy
- Quan sát nhẹ (không tính NG): khi chọn tab 「延滞リスト」, màu huy hiệu (badge) đổi từ đỏ sang xanh lá (xem "Quan sát về màu badge" bên dưới)
- Hạn chế ở 375px là vấn đề hiển thị đã có từ trước (xem "Hạn chế hiển thị ở 375px" bên dưới)
- Vấn đề chưa giải quyết của phần này: hạn chế ở 375px, quan sát màu badge, và các mục chưa kiểm tra (A3 sự kiện thật, favicon trên tab, kết quả độc lập riêng từng mục Q1〜Q16 của BE / QA)

**Kiểm tra bổ sung: tổng số sách và điều kiện tìm kiếm**

Đã xác nhận trên trình duyệt thật. Đây là kiểm tra bổ sung, **không nằm trong 52 mục ban đầu**.

| # | Hạng mục | Kết quả thực tế | Kết quả |
|---|---|---|---|
| B1 | Tìm `青山` | Hiển thị 2 cuốn. Tổng số sách ở header vẫn là 10 | OK |
| B2 | Tìm `zzz` | 0 cuốn. Tổng số sách ở header vẫn là 10 | OK |
| B3 | Mượn / trả sách | Tổng số sách ở header vẫn là 10 | OK |
| B4 | Huy hiệu số lượng ở tab | Hiển thị số kết quả tìm kiếm (không phải tổng số sách) | OK |
| B5 | Giữ điều kiện tìm kiếm và người dùng đã chọn | Được giữ sau khi chuyển tab, mượn thành công, mượn thất bại và đồng bộ giữa các tab | OK |

**Hạn chế hiển thị ở 375px**

Đây là kiểm tra tham khảo **riêng**, không nằm trong 52 mục ban đầu và không tính vào "OK 52". Đã xác nhận cả ở commit `2e97bb0` (ngay trước PR #38). Vì vậy đây là hạn chế hiển thị **đã có từ trước**, không phải lỗi chức năng mới do PR #38.

Cách tái hiện:

1. Đặt độ rộng trình duyệt hoặc iframe là 375px
2. Mở LibFlow
3. Mở tab 「本の一覧・検索」
4. Xem huy hiệu trạng thái và nút 「借りる」
5. Mở tab 「貸出・返却管理」
6. Xem mép phải của bảng và nút 「返却」
7. Mở tab 「延滞リスト」

Kết quả thực tế:

- Chữ của huy hiệu trạng thái và nút 「借りる」 bị xuống dòng theo chiều dọc
- Bảng ở 「貸出・返却管理」 phải cuộn ngang bên trong bảng
- Nút 「返却」 bấm được sau khi cuộn ngang
- Một phần chữ ở 「延滞リスト」 cũng bị xuống dòng theo chiều dọc

**Quan sát về màu badge của tab 「延滞リスト」**

Quan sát nhẹ, không ảnh hưởng chức năng, không tính NG.

Cách tái hiện:

1. Khởi động ở trạng thái có ít nhất 1 khoản quá hạn
2. Xem huy hiệu số lượng của tab 「延滞リスト」 (màu đỏ)
3. Chọn tab 「延滞リスト」

Kết quả: huy hiệu đổi từ đỏ sang xanh lá. Nguyên nhân: style của `.is-active .app-tab-count` được ưu tiên hơn `.is-alert`.

### 5. Kiểm tra bổ sung Q1〜Q16 của PM

Đây là kiểm tra bổ sung do **PM** thực hiện cho các mục Q1〜Q16 trong "Danh sách kiểm tra gửi BE / QA". Bảng này **tách riêng** với bảng của BE / QA: cột "OK / NG (BE)" trong bảng đó vẫn để trống, không ghi kết quả của PM vào đó.

- Người kiểm tra: Võ Xuân Ngọc（PM）
- Ngày kiểm tra: 2026-12-25
- Commit được kiểm tra: `0de0388`
- Môi trường: trình duyệt tích hợp của OpenCode (Chromium), `localhost:46821`, UTC+7

**Tổng kết (PM)**

| Hạng mục | Kết quả |
|---|---|
| Q1〜Q16 | 16 mục: **OK 16, NG 0, chưa kiểm tra 0** |
| Q15 (NG-1 / NG-2) | Đã xác nhận sửa |
| 8 thao tác trình bày (Q10) | 8/8 OK |
| `npm run build` (Q16) | Chạy qua không có lỗi |
| Tính nhất quán của dữ liệu | Đã xác nhận |

**Kết quả từng mục (PM)**

| # | Hạng mục kiểm tra | Kết quả (PM) |
|---|---|---|
| Q1 | Khởi động lần đầu khi `localStorage` trống | OK |
| Q2 | Dữ liệu ban đầu | OK |
| Q3 | Giữ dữ liệu sau khi tải lại | OK |
| Q4 | Mượn trùng bị từ chối | OK |
| Q5 | 4 điều kiện từ chối và thứ tự | OK |
| Q6 | Ngày hạn trả và ngày hôm sau | OK |
| Q7 | Tính số ngày quá hạn | OK |
| Q8 | Trả sách 2 lần bị từ chối | OK |
| Q9 | Giữ lựa chọn người dùng | OK |
| Q10 | 8 bước demo trong README | OK (8/8) |
| Q11 | Ngày mượn và hạn 7 ngày | OK |
| Q12 | Giới hạn 3 cuốn | OK |
| Q13 | Tìm kiếm | OK |
| Q14 | Trạng thái và nút | OK |
| Q15 | Kiểm tra lại lỗi nhiều tab (NG-1, NG-2) | OK (đã xác nhận sửa, chi tiết bên dưới) |
| Q16 | `npm run build` | OK |

**Chi tiết Q15 (NG-1 / NG-2)**

Đã xác nhận bằng sự kiện `storage` thật (`isTrusted: true`).

| # | Kết quả sau khi sửa |
|---|---|
| NG-1 | Trả sách ở tab khác thì dòng ở tab cũ tự biến mất và số lượng được cập nhật |
| NG-2 | Mượn sách ở tab khác thì sách ở tab cũ tự chuyển sang 「貸出中」 và nút bị vô hiệu hóa |

- Sau khi mượn/trả bị lỗi, màn hình vẫn được cập nhật theo dữ liệu mới nhất
- Lựa chọn người dùng và điều kiện tìm kiếm được giữ nguyên

**Hạn chế vẫn được giữ nguyên**

- `visibilitychange`: OK với sự kiện giả lập, sự kiện thật chưa kiểm tra
- favicon: tải được SVG (OK), hiển thị trên tab trình duyệt chưa kiểm tra
- Hạn chế hiển thị ở 375px (xem phần trên)
- Quan sát màu badge khi chọn tab 「延滞リスト」 (xem phần trên)
- Kết quả độc lập riêng từng mục Q1〜Q16 của BE / QA: **chưa xác nhận**. Báo cáo "kiểm tra hoạt động thành công" từ người phụ trách BE / QA không được dùng thay cho kết quả riêng từng mục

## Vai trò và file phụ trách (theo phân công Discord)

Ứng dụng dùng React + TypeScript (Vite). Mỗi thành viên phụ trách rõ phạm vi file để tránh conflict khi làm song song:

| Thành viên | Vai trò (Discord) | Công việc chính | File phụ trách |
|---|---|---|---|
| **NGUYEN MINH DUY（ズイ）** | **Tech Lead / FE** | Khởi tạo repo, rules (`opencode.jsonc`, `AGENTS.md`), giao ước kiểu dữ liệu & toàn bộ giao diện React | `src/App.tsx`, `src/types.ts`, `src/components/*.tsx`, `src/styles/*.css` |
| **VO XUAN NGOC（ゴック）** | **PM** | Điều phối tiến độ, viết đặc tả yêu cầu & chia task, quản lý Issue/PR, trình bày demo | `docs/requirements.md`, `docs/tasks.md`, `docs/api.md`, `README.md` |
| **TÔN THẤT MINH HIẾU（ヒエウ）** | **BE / QA** | Dữ liệu, nghiệp vụ mượn/trả & lưu `localStorage` (TypeScript thuần), kiểm thử điều kiện hoàn thành & review/merge PR | `src/api/*.ts`, `src/store.ts`, `src/rules.ts` |

- `src/types.ts` là giao ước giữa FE và BE. Muốn đổi thì FE và BE thống nhất trước, rồi cập nhật qua PR
- FE chỉ gọi các hàm trong `src/api/`. FE không đọc `localStorage` trực tiếp
- Các hàm của BE là `async` và trả về `Promise`, giống như một server thật. Khi lỗi thì `throw new Error("thông báo")`
- Không dùng `any`. Không thêm thư viện ngoài React, Vite, TypeScript

## Cách làm việc

1. Yêu cầu nằm ở `docs/requirements.md`, task nằm ở `docs/tasks.md` (khoảng 15 task, chia đều theo vai trò)
2. Dùng `/create-issues` để chuyển các task thành Issue trên GitHub
3. **Khi bắt đầu một task, dùng `/start-task <vai trò>`** (ví dụ `/start-task FE`, `/start-task BE`). Bạn sẽ trở thành người phụ trách Issue đó và một nhánh mới sẽ được tạo
4. Task 1 (khung nền & `types.ts`) làm trước. Sau khi Task 1 được merge, FE và BE bắt đầu cùng lúc
5. Ghi `Closes #số` trong phần mô tả của PR. Khi PR được merge vào `main`, Issue sẽ tự đóng
6. **Người tạo PR không tự merge.** Một thành viên khác trong nhóm chuyển sang nhánh đó, chạy `npm install` → `npm run dev` để kiểm tra "Điều kiện hoàn thành", chạy `npm run build`, rồi Approve & Merge
