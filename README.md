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
