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
