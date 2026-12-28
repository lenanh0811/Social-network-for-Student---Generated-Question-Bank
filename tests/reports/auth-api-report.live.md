# Kết quả test API Authentication & User Management

- Thời điểm chạy: 13:37:19 28/12/2026
- Môi trường: https://hieudv.id.vn/api/v1
- Tài khoản test: AUTH_TEST_EMAIL
- Tổng: **39** · Đạt: **28** · Lỗi: **1** · Bỏ qua: **10**

| Mã | Kịch bản | Endpoint | Kết quả mong đợi | Kết quả thực tế | Trạng thái | Thời gian |
|---|---|---|---|---|---|---|
| TC01 | Đăng ký với thông tin hợp lệ | `POST /auth/admin/register` | 200 · 0000 | API admin — Swagger ghi "không được gọi" (chỉ test trên mock) | ⏭️ SKIP | 0 ms |
| TC02 | Đăng ký thiếu trường bắt buộc | `POST /auth/admin/register` | 400 · 1002 | API admin — Swagger ghi "không được gọi" (chỉ test trên mock) | ⏭️ SKIP | 0 ms |
| TC03 | Đăng ký trùng email | `POST /auth/admin/register` | 409 USER_ALREADY_EXISTS | API admin — Swagger ghi "không được gọi" (chỉ test trên mock) | ⏭️ SKIP | 0 ms |
| TC04 | Đăng nhập khi chưa kích hoạt | `POST /auth/login` | 403 USER_NOT_VERIFIED | API admin — Swagger ghi "không được gọi" (chỉ test trên mock) | ⏭️ SKIP | 0 ms |
| TC05 | Xác thực OTP sai | `POST /auth/admin/verify` | 400 VERIFICATION_CODE_INVALID | API admin — Swagger ghi "không được gọi" (chỉ test trên mock) | ⏭️ SKIP | 0 ms |
| TC06 | Gửi lại OTP khi mã cũ còn hiệu lực | `POST /auth/admin/resend-verify` | 409 | API admin — Swagger ghi "không được gọi" (chỉ test trên mock) | ⏭️ SKIP | 0 ms |
| TC07 | Xác thực OTP đúng => nhận token | `POST /auth/admin/verify` | 200 + access_token | API admin — Swagger ghi "không được gọi" (chỉ test trên mock) | ⏭️ SKIP | 0 ms |
| TC08 | Đăng nhập với thông tin hợp lệ | `POST /auth/login` | 200 + access_token, refresh_token, user_id, role | HTTP 200 · 1000 | ✅ PASS | 635 ms |
| TC09 | Đăng nhập sai mật khẩu | `POST /auth/login` | 400 · 9990 | HTTP 400 · 9990 | ✅ PASS | 440 ms |
| TC10 | Đăng nhập email không tồn tại | `POST /auth/login` | 400 · 9990 | HTTP 400 · 9990 | ✅ PASS | 386 ms |
| TC11 | Đăng nhập thiếu trường bắt buộc | `POST /auth/login` | 400 · 1002, liệt kê trường thiếu | HTTP 400 · 1002; thiếu deviceId, email, password, platform | ✅ PASS | 147 ms |
| TC12 | Đăng nhập với platform không hợp lệ | `POST /auth/login` | 400 | HTTP 400 · 1003 | ✅ PASS | 240 ms |
| TC13 | Lấy hồ sơ khi chưa đăng nhập (không token) | `GET /users/me` | 401 · 9998 | HTTP 401 · 9998 | ✅ PASS | 115 ms |
| TC14 | Lấy hồ sơ với token giả | `GET /users/me` | 401 · 9998 | HTTP 401 · 9998 | ✅ PASS | 124 ms |
| TC15 | Lấy hồ sơ với token hợp lệ | `GET /users/me` | 200, đúng email, không lộ mật khẩu | HTTP 200 · 1000 | ✅ PASS | 144 ms |
| TC16 | Truy cập với access token đã hết hạn | `GET /users/me` | 401 · 9998 | Backend thật: cần AUTH_EXPIRED_TOKEN | ⏭️ SKIP | 0 ms |
| TC17 | Refresh token hợp lệ => access token mới dùng được | `POST /auth/refresh` | 200 + access_token mới | HTTP 200 · 1000; token mới gọi /users/me OK | ✅ PASS | 277 ms |
| TC18 | Refresh với token không hợp lệ | `POST /auth/refresh` | 401 · 9998 | HTTP 401 · 9998 | ✅ PASS | 144 ms |
| TC19 | Refresh thiếu refresh_token | `POST /auth/refresh` | 400 · 1002 | HTTP 400 · 1002 | ✅ PASS | 108 ms |
| TC20 | Xem hồ sơ công khai theo userId | `GET /users/{userId}` | 200, ẩn email & mật khẩu | HTTP 200 · 1000 | ✅ PASS | 121 ms |
| TC21 | Xem hồ sơ userId không tồn tại | `GET /users/{userId}` | 404 USER_NOT_FOUND | HTTP 404 · 9995 | ✅ PASS | 119 ms |
| TC22 | Cập nhật hồ sơ hợp lệ | `PUT /users/me` | 200, GET /users/me trả dữ liệu mới | HTTP 200 · 1000; dữ liệu đã lưu | ✅ PASS | 541 ms |
| TC23 | Cập nhật hồ sơ với họ tên rỗng | `PUT /users/me` | 400 | Mong đợi lỗi, nhận HTTP 200 · 1000 | ❌ FAIL | 130 ms |
| TC24 | Cập nhật hồ sơ khi chưa đăng nhập | `PUT /users/me` | 401 · 9998 | HTTP 401 · 9998 | ✅ PASS | 125 ms |
| TC25 | Đổi mật khẩu với mật khẩu cũ sai | `POST /auth/change-password` | 400 · 9990 | HTTP 400 · 9990 | ✅ PASS | 494 ms |
| TC26 | Đổi mật khẩu khi chưa đăng nhập | `POST /auth/change-password` | 401 · 9998 | HTTP 401 · 9998 | ✅ PASS | 130 ms |
| TC27 | Đổi mật khẩu thiếu trường | `POST /auth/change-password` | 400 · 1002 | HTTP 400 · 1002 | ✅ PASS | 139 ms |
| TC28 | Đổi mật khẩu thành công | `POST /auth/change-password` | 200; mk mới đăng nhập được, mk cũ bị từ chối | Không đổi mật khẩu tài khoản thật (đặt AUTH_ALLOW_PASSWORD_CHANGE=1 để bật) | ⏭️ SKIP | 0 ms |
| TC29 | Danh sách thiết bị có thiết bị hiện tại | `GET /devices` | 200, data.devices có is_current_device | HTTP 200 · 1000; 14 thiết bị | ✅ PASS | 130 ms |
| TC30 | Danh sách thiết bị khi chưa đăng nhập | `GET /devices` | 401 | HTTP 401 · 9998 | ✅ PASS | 126 ms |
| TC31 | Đồng bộ FID cho thiết bị hiện tại | `POST /devices/fid` | 200 | HTTP 200 · 1000 | ✅ PASS | 150 ms |
| TC32 | Đồng bộ FID thiếu trường fid | `POST /devices/fid` | 400 · 1002 | HTTP 400 · 1002 | ✅ PASS | 116 ms |
| TC33 | Huỷ đăng ký FID | `POST /devices/fid/unregister` | 200 | HTTP 200 · 1000 | ✅ PASS | 155 ms |
| TC34 | Đăng xuất thiết bị khác => refresh của thiết bị đó bị thu hồi | `POST /devices/{deviceId}/logout` | 200; refresh thiết bị B 401 | HTTP 200 · 1000; refresh của B bị từ chối | ✅ PASS | 730 ms |
| TC35 | Xoá thiết bị khỏi tài khoản | `DELETE /devices/{deviceId}` | 200; không còn trong GET /devices | HTTP 200 · 1000; đã biến mất khỏi danh sách | ✅ PASS | 259 ms |
| TC36 | Đăng xuất thiết bị không tồn tại | `POST /devices/{deviceId}/logout` | 404 DEVICE_NOT_FOUND | HTTP 404 · 9989 | ✅ PASS | 124 ms |
| TC37 | Đăng xuất khi chưa đăng nhập | `POST /auth/logout` | 401 · 9998 | HTTP 401 · 9998 | ✅ PASS | 109 ms |
| TC38 | Đăng xuất => refresh token cũ bị thu hồi | `POST /auth/logout` | 200; refresh sau đó 401 | HTTP 200 · 1000; refresh cũ bị từ chối | ✅ PASS | 256 ms |
| TC39 | Xoá tài khoản => không đăng nhập lại được | `DELETE /users/me` | 200; đăng nhập sau đó thất bại | Không xoá tài khoản thật — chỉ chạy với tài khoản tạo trên mock | ⏭️ SKIP | 0 ms |
