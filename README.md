# Mạng xã hội sinh viên – Ngân hàng câu hỏi (HUST)

Frontend (Expo / React Native, chạy trên web) và bộ test script cho backend của môn IT4409. Backend do thầy cung cấp: [Swagger](https://hieudv.id.vn/docs), API `https://hieudv.id.vn/api/v1`.

Mã nguồn: <https://github.com/lenanh0811/Social-network-for-Student---Generated-Question-Bank>

## Chạy app

Cần Node.js 24.

```bash
npm install
cp .env.example .env   # rồi điền tài khoản nếu muốn chạy test
npm run dev            # mở http://localhost:3000, gọi backend thật
```

- **Chỉ chạy web ở `localhost`, cổng 3000.** Backend từ chối (lỗi 403) các địa chỉ chưa đăng ký, kể cả tên miền Vercel. Muốn dùng bản trên Vercel thì phải nhờ thầy thêm tên miền.
- `npm run demo`: chạy bằng dữ liệu mẫu, không cần mạng hay tài khoản. Chỉ có tài khoản, bài viết, bạn bè; phần ngân hàng câu hỏi và minigame cần backend thật.
- Sửa `.env` xong phải tắt và chạy lại `npm run dev`.

## Chạy test

| Lệnh | Việc |
|---|---|
| `npm run test:live` | Kiểm tra backend thật theo yêu cầu của đề. Cần `SV_1_*`, `SV_2_*` trong `.env` |
| `npm run test:core` | Test chi tiết từng chức năng chính, mỗi chức năng một file trong [test-scripts/](test-scripts/) |
| `node --test test-scripts/login.test.mjs` | Chạy riêng một chức năng (đổi `login` thành `register`, `post`, `comment`, `propose-question`, `game1` … `game6`) |
| `npm run test:mock` | Chạy test với server giả lập, không cần mạng |
| `npx tsc --noEmit` và `npm run lint` | Kiểm tra code |

Kết quả với backend thật, ngày 28/12/2026:

| Bộ test | Đạt | Không đạt | Bỏ qua | Báo cáo |
|---|---|---|---|---|
| Chức năng chính (chi tiết) | 121 | 7 | 8 | [test-scripts/reports/](test-scripts/reports/) |
| Theo yêu cầu của đề | 12 | 11 | 9 | [requirements-report.live.md](tests/reports/requirements-report.live.md) |
| Tài khoản | 28 | 1 | 10 | [auth-api-report.live.md](tests/reports/auth-api-report.live.md) |
| Quan hệ | 42 | 0 | 2 | [relationship-api-report.live.md](tests/reports/relationship-api-report.live.md) |

`test:live` kết thúc bằng lỗi khi backend khác đề. Đó là kết quả đúng: các điểm khác nhau được liệt kê ở mục 4.3 của [plan.md](plan.md). "Bỏ qua" chủ yếu là các test cần tài khoản giảng viên và minigame. Test tự dọn dữ liệu `[TEST]` và khôi phục quan hệ giữa hai tài khoản.

## Tài liệu

| File | Nội dung |
|---|---|
| [features.md](features.md) | Checklist yêu cầu của đề, kèm link tới code |
| [plan.md](plan.md) | Kế hoạch, test case, điểm backend khác đề, câu cần hỏi thầy |
| [docs/kich-ban-demo.md](docs/kich-ban-demo.md) | Kịch bản demo khi bảo vệ |
| [QUY_UOC.md](QUY_UOC.md) | Quy ước code của nhóm |

> **Cả nhóm đọc [QUY_UOC.md](QUY_UOC.md) trước khi code**: cấu trúc thư mục, cách lưu token, gọi API, đặt tên route, thêm mục menu, làm việc với Git.

## Phân công

| Nhóm API | Thư mục của bạn | Người phụ trách |
|---|---|---|
| Authentication & User | `src/modules/auth-user` | |
| Social Network Core | `src/modules/social-score` | |
| Relationship & Privacy | `src/modules/relationship-privacy` | |
| Messaging & Notification | `src/modules/messaging-notification` | |
| Exam Bank & Crowdsourcing | `src/modules/exam-bank` | |

**Quy tắc:** chỉ sửa trong thư mục module của mình. Thứ dùng chung (nút, thẻ, ô nhập, màu, gọi API) nằm ngoài `modules/`.

## Cấu trúc thư mục

```
src/
├─ app/                 chỉ có route (mỗi file render một màn hình); trang cần đăng nhập nằm trong app/(app)/
├─ modules/<tên>/       phần của MỘT người:  api/  components/  screens/<màn-hình>/index.tsx
├─ components/          giao diện dùng chung (button, card, field…)
├─ api/                 http.ts, backend.ts (lớp gọi API chung)
├─ context/  hooks/  utils/
└─ constants.ts  theme.ts  types.ts
```

Thêm một màn hình mới: (1) viết nó trong `src/modules/<tên>/screens/<màn-hình>/index.tsx`, (2) thêm một file route ngắn trong `src/app/(app)/` render màn hình đó. Chi tiết và ví dụ ở [QUY_UOC.md](QUY_UOC.md).
