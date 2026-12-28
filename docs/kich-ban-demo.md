# Kịch bản demo

Khoảng 10–12 phút. Phần A đến C đã chạy thử trọn vẹn với backend thật ngày 28/12/2026. **Phần D chưa chạy thử** vì chưa có tài khoản giảng viên.

## Chuẩn bị trước giờ bảo vệ

- [ ] Chạy `npm run dev`, mở `http://localhost:3000`. Không demo bằng link Vercel: backend từ chối địa chỉ đó.
- [ ] Mở sẵn hai cửa sổ: SV1 ở Chrome thường, SV2 ở cửa sổ ẩn danh. Có GV thì dùng thêm trình duyệt khác.
- [ ] Đăng nhập trước cả hai. SV1 và SV2 đang là bạn bè.
- [ ] Mở `/videos`, bấm phát thử một video.
- [ ] Mở sẵn [features.md](../features.md) và [báo cáo test](../tests/reports/requirements-report.live.md).
- [ ] Không chạy `npm run test:live` trong lúc demo: test chặn và huỷ kết bạn chính hai tài khoản này.

## A. Bài viết và bảng tin (SV1, SV2)

| Bước | Thao tác | Kết quả cần chỉ ra |
|---|---|---|
| 1 | SV1 đăng một bài, kèm 2–3 ảnh | Về lại bảng tin, bài nằm trên cùng |
| 2 | SV2 để yên bảng tin tối đa 1 phút | Hiện nút "Có 1 bài viết mới" |
| 3 | SV2 bấm nút, thích và bình luận | Số lượt thích, bình luận tăng ngay |
| 4 | Bấm vào ảnh, dùng phím mũi tên, Esc | Xem ảnh toàn màn hình |
| 5 | SV2 rê chuột vào bình luận của mình, bấm "…" | Chỉ có "Xoá", không có "Sửa" (theo đề) |
| 6 | Mở "Video bài giảng", lọc theo môn | Danh sách video của môn IT4409 |

## B. Bạn bè, nhắn tin, chặn (SV1, SV2)

| Bước | Thao tác | Kết quả cần chỉ ra |
|---|---|---|
| 1 | SV1 vào trang SV2: "Bạn bè" → "Huỷ kết bạn" → "Thêm bạn bè" | Nút đổi thành "Huỷ lời mời" |
| 2 | SV2 vào trang SV1, bấm "Xác nhận" | Hai bên lại là bạn bè |
| 3 | Cả hai mở "Tin nhắn", SV1 gõ chữ | SV2 thấy "đang nhập..." |
| 4 | SV1 gửi, SV2 trả lời, SV1 thu hồi một tin | Tin hiện ngay; tin thu hồi biến mất ở cả hai bên |
| 5 | SV1 vào trang SV2: "…" → "Chặn" → "Chặn" | Trang SV2 bị ẩn, có nút "Bỏ chặn" |
| 6 | SV2 mở trang SV1 | "Bạn không xem được trang cá nhân này." |
| 7 | SV1 bỏ chặn, rồi kết bạn và theo dõi lại | Trở về trạng thái ban đầu |

Bước 7 phải làm: chặn làm mất cả kết bạn và theo dõi của hai bên.

## C. Ngân hàng câu hỏi, phía sinh viên (SV2)

| Bước | Thao tác | Kết quả cần chỉ ra |
|---|---|---|
| 1 | "Đóng góp câu hỏi" → "Đề xuất câu hỏi": nhập 3 câu, một câu có ảnh | Phải khai báo "Tự làm" hoặc "AI tạo" |
| 2 | Mở lại phiên vừa gửi, sửa một câu | Sửa được khi chưa duyệt |
| 3 | "Kho luyện tập": chọn một bộ, làm bài | Có thi thử và ôn tập |
| 4 | "Trò chơi dự đoán" | 6 trò, lịch sử, xếp hạng |

Ở bước 4 chỉ giới thiệu màn hình. Dự đoán đã gửi thì không rút lại được. Trò 6 chỉ mở thứ Bảy.

## D. Phía giảng viên (GV), chưa chạy thử

Cần tài khoản phụ trách lớp của SV2.

1. "Duyệt câu hỏi": mở phiên SV2 vừa gửi. Chỉ ra rằng giảng viên không thấy câu nào do AI tạo.
2. Xem cảnh báo câu trùng; chat với AI để sửa một câu.
3. Duyệt hai câu, từ chối một câu, chốt phiên. SV2 mở lại phiên để xem kết quả.
4. "Đề thi": tạo đề ngẫu nhiên, xem lại, xuất file.

## E. Test script (2 phút)

1. Mở [báo cáo test](../tests/reports/requirements-report.live.md): 12 đạt, 11 không đạt, 9 bỏ qua.
2. Giải thích: "không đạt" nghĩa là **backend khác đề**, không phải test hỏng. Chọn 2–3 ví dụ:
   - Đề giới hạn 500 từ, backend vẫn nhận 501 từ (PO-02, CM-01). App tự chặn trước khi gửi.
   - Đề nói chặn thì không xem được trang cá nhân, backend vẫn trả hồ sơ (BL-02). App tự ẩn.
   - Đề chỉ có "Thích", backend vẫn nhận `LOVE`, `WOW` (RE-01).
3. Chạy `npm run test:mock` tại chỗ nếu thầy muốn xem test chạy: không đụng tới dữ liệu thật.

## Câu thầy có thể hỏi

| Câu hỏi | Trả lời |
|---|---|
| Sao bảng tin không có bài của người lạ? | Backend không trả về (FE-01). App hiện đúng thứ tự backend gửi |
| Sao đang mở app mà vẫn ghi "Không hoạt động"? | API trạng thái của backend trả `active: false` dù người đó đang kết nối |
| Sao không có thông báo đẩy? | Chưa làm, cần cấu hình Firebase khớp với backend |
| Sao không có chat nhóm, sửa bình luận, tự xoá tài khoản? | Đề yêu cầu không có, dù backend có API |
| Sao không có trang Admin? | Swagger ghi nhóm sinh viên không gọi API dành cho admin |

## Khi có sự cố

| Sự cố | Cách xử lý |
|---|---|
| Backend hoặc mạng hỏng | Tắt `npm run dev`, chạy `npm run demo`. Chỉ còn phần tài khoản, bài viết, bạn bè |
| Đăng nhập đột nhiên lỗi | Xem banner đầu trang Swagger: backend sắp bỏ cách đăng nhập app đang dùng |
| Báo lỗi 403 ở mọi trang | Kiểm tra địa chỉ có đúng `localhost:3000` không |
| Trang trắng sau khi sửa `.env` | Tắt rồi chạy lại `npm run dev` |
