# Đăng ký

- Thời điểm chạy: 19:51:45 28/12/2026
- Backend: https://hieudv.id.vn/api/v1
- Chạy với server giả lập, không phải backend thật: đăng ký là API của quản trị viên
- Tổng: **12** · Đạt: **12** · Không đạt: **0** · Bỏ qua: **0**
- Dọn dữ liệu: xong

## Tóm tắt

| Mã | Yêu cầu trong đề | Kết quả | Ghi chú |
|---|---|---|---|
| DK-01 | Đăng ký với thông tin hợp lệ | ✅ Đạt |  |
| DK-02 | Email đã tồn tại | ✅ Đạt |  |
| DK-03 | Email đã tồn tại nhưng viết hoa | ✅ Đạt |  |
| DK-04 | Email trống | ✅ Đạt |  |
| DK-05 | Mật khẩu trống | ✅ Đạt |  |
| DK-06 | Email sai định dạng | ✅ Đạt |  |
| DK-07 | Mật khẩu 7 ký tự | ✅ Đạt |  |
| DK-08 | Không chọn vai trò | ✅ Đạt |  |
| DK-09 | Vai trò không hợp lệ (ADMIN) | ✅ Đạt |  |
| DK-10 | Đăng nhập khi chưa nhập mã xác thực | ✅ Đạt |  |
| DK-11 | Nhập sai mã xác thực | ✅ Đạt |  |
| DK-12 | Nhập đúng mã xác thực rồi đăng nhập | ✅ Đạt |  |

## Chi tiết

### DK-01 · Đăng ký với thông tin hợp lệ

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Đăng ký với thông tin hợp lệ | POST /auth/admin/register {"email":"moi.my7a0rtw@example.com","password":"Test1234a","role":"STUDENT","device_id":"test-dk"} | Thành công | HTTP 200 · 0000 | ✅ Đạt |

### DK-02 · Email đã tồn tại

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Email đã tồn tại | POST /auth/admin/register {"email":"moi.my7a0rtw@example.com","password":"Test1234a","role":"STUDENT","device_id":"test-dk"} | HTTP 409 | HTTP 409 · USER_ALREADY_EXISTS (Email đã tồn tại trong hệ thống) | ✅ Đạt |

### DK-03 · Email đã tồn tại nhưng viết hoa

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Email đã tồn tại nhưng viết hoa | POST /auth/admin/register {"email":"MOI.MY7A0RTW@EXAMPLE.COM","password":"Test1234a","role":"STUDENT","device_id":"test-dk"} | HTTP 409 | HTTP 409 · USER_ALREADY_EXISTS (Email đã tồn tại trong hệ thống) | ✅ Đạt |

### DK-04 · Email trống

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Email trống | POST /auth/admin/register {"email":"","password":"Test1234a","role":"STUDENT","device_id":"test-dk"} | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DK-05 · Mật khẩu trống

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mật khẩu trống | POST /auth/admin/register {"email":"khac.my7a0rtw@example.com","password":"","role":"STUDENT","device_id":"test-dk"} | HTTP 400 | HTTP 400 · 1002 (Trường 'password' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DK-06 · Email sai định dạng

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Email sai định dạng | POST /auth/admin/register {"email":"khong-phai-email","password":"Test1234a","role":"STUDENT","device_id":"test-dk"} | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ) | ✅ Đạt |

### DK-07 · Mật khẩu 7 ký tự

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mật khẩu 7 ký tự | POST /auth/admin/register {"email":"khac.my7a0rtw@example.com","password":"Abc1234","role":"STUDENT","device_id":"test-dk"} | HTTP 400 | HTTP 400 · 1002 (Trường 'password' không hợp lệ) | ✅ Đạt |

### DK-08 · Không chọn vai trò

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không chọn vai trò | POST /auth/admin/register {"email":"khac.my7a0rtw@example.com","password":"Test1234a","device_id":"test-dk"} | HTTP 400 | HTTP 400 · 1002 (Trường 'role' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DK-09 · Vai trò không hợp lệ (ADMIN)

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Vai trò không hợp lệ (ADMIN) | POST /auth/admin/register {"email":"khac.my7a0rtw@example.com","password":"Test1234a","role":"ADMIN","device_id":"test-dk"} | HTTP 400 | HTTP 400 · 1002 (Trường 'role' không hợp lệ) | ✅ Đạt |

### DK-10 · Đăng nhập khi chưa nhập mã xác thực

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Đăng nhập khi chưa nhập mã xác thực | POST /auth/login {"email":"moi.my7a0rtw@example.com","password":"Test1234a","device_id":"test-dk","platform":"WEB"} | HTTP 403 | HTTP 403 · USER_NOT_VERIFIED (Tài khoản chưa được kích hoạt) | ✅ Đạt |

### DK-11 · Nhập sai mã xác thực

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Nhập sai mã xác thực | POST /auth/admin/verify {"email":"moi.my7a0rtw@example.com","verify_code":"000000","device_id":"test-dk"} | HTTP 400 | HTTP 400 · VERIFICATION_CODE_INVALID (Mã OTP không chính xác hoặc đã hết hiệu lực) | ✅ Đạt |

### DK-12 · Nhập đúng mã xác thực rồi đăng nhập

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Nhập đúng mã xác thực rồi đăng nhập | POST /auth/admin/verify {"email":"moi.my7a0rtw@example.com","verify_code":"711914","device_id":"test-dk"}  →  POST /auth/login {"email":"moi.my7a0rtw@example.com","password":"Test1234a","device_id":"test-dk","platform":"WEB"} | Thành công | HTTP 200 · 0000 | ✅ Đạt |
