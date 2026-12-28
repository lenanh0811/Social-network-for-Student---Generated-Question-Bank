# Đăng nhập

- Thời điểm chạy: 20:18:13 28/12/2026
- Backend: https://hieudv.id.vn/api/v1
- Tổng: **20** · Đạt: **20** · Không đạt: **0** · Bỏ qua: **0**
- Dọn dữ liệu: xong

## Tóm tắt

| Mã | Yêu cầu trong đề | Kết quả | Ghi chú |
|---|---|---|---|
| DN-01 | Đúng email và mật khẩu | ✅ Đạt |  |
| DN-02 | Đăng nhập xong gọi được API cần đăng nhập | ✅ Đạt |  |
| DN-03 | Phản hồi đăng nhập có đúng vai trò | ✅ Đạt |  |
| DN-04 | Email trống | ✅ Đạt |  |
| DN-05 | Mật khẩu trống | ✅ Đạt |  |
| DN-06 | Email và mật khẩu đều trống | ✅ Đạt |  |
| DN-07 | Email chỉ có khoảng trắng | ✅ Đạt |  |
| DN-08 | Mật khẩu chỉ có khoảng trắng | ✅ Đạt |  |
| DN-09 | Không gửi trường email | ✅ Đạt |  |
| DN-10 | Không gửi trường mật khẩu | ✅ Đạt |  |
| DN-11 | Không gửi mã thiết bị (device_id) | ✅ Đạt |  |
| DN-12 | Email sai định dạng (thiếu @) | ✅ Đạt |  |
| DN-13 | Email sai định dạng (thiếu tên miền) | ✅ Đạt |  |
| DN-14 | Email chưa có tài khoản | ✅ Đạt |  |
| DN-15 | Đúng email, sai mật khẩu | ✅ Đạt |  |
| DN-16 | Mật khẩu đúng nhưng thừa một ký tự ở cuối | ✅ Đạt |  |
| DN-17 | Sai email và sai mật khẩu báo cùng một lỗi | ✅ Đạt |  |
| DN-18 | Chèn câu lệnh SQL vào email (' OR '1'='1) | ✅ Đạt |  |
| DN-19 | Mật khẩu dài 5000 ký tự | ✅ Đạt |  |
| DN-20 | Nền tảng không hợp lệ (platform = NOKIA) | ✅ Đạt |  |

## Chi tiết

### DN-01 · Đúng email và mật khẩu

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Đúng email và mật khẩu | POST /auth/login {"email":"<email SV1>","password":"<mật khẩu SV1>","device_id":"test-live-sv1","platform":"WEB"} | Thành công, có access token | HTTP 200 · 1000 | ✅ Đạt |

### DN-02 · Đăng nhập xong gọi được API cần đăng nhập

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Đăng nhập xong gọi được API cần đăng nhập | POST /auth/login {"email":"<email SV1>","password":"<mật khẩu SV1>","device_id":"test-live-sv1","platform":"WEB"}  →  GET /users/me | Lấy được hồ sơ của mình | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### DN-03 · Phản hồi đăng nhập có đúng vai trò

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Phản hồi đăng nhập có đúng vai trò | POST /auth/login {"email":"<email SV1>","password":"<mật khẩu SV1>","device_id":"test-live-sv1","platform":"WEB"} | STUDENT | HTTP 200 · 1000 · STUDENT | ✅ Đạt |

### DN-04 · Email trống

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Email trống | POST /auth/login {"email":"","password":"<mật khẩu SV1>","device_id":"test-live-sv1","platform":"WEB"} | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-05 · Mật khẩu trống

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mật khẩu trống | POST /auth/login {"email":"<email SV1>","password":"","device_id":"test-live-sv1","platform":"WEB"} | HTTP 400 | HTTP 400 · 1002 (Trường 'password' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-06 · Email và mật khẩu đều trống

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Email và mật khẩu đều trống | POST /auth/login {"email":"","password":"","device_id":"test-live-sv1","platform":"WEB"} | HTTP 400 | HTTP 400 · 1002 (Trường 'password' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-07 · Email chỉ có khoảng trắng

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Email chỉ có khoảng trắng | POST /auth/login {"email":"   ","password":"<mật khẩu SV1>","device_id":"test-live-sv1","platform":"WEB"} | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-08 · Mật khẩu chỉ có khoảng trắng

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mật khẩu chỉ có khoảng trắng | POST /auth/login {"email":"khongcothat.my7ayizu@example.com","password":"   ","device_id":"test-live-sv1","platform":"WEB"} | HTTP 400 | HTTP 400 · 1002 (Trường 'password' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-09 · Không gửi trường email

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không gửi trường email | POST /auth/login {"password":"<mật khẩu SV1>","device_id":"test-live-sv1","platform":"WEB"} | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-10 · Không gửi trường mật khẩu

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không gửi trường mật khẩu | POST /auth/login {"email":"<email SV1>","device_id":"test-live-sv1","platform":"WEB"} | HTTP 400 | HTTP 400 · 1002 (Trường 'password' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-11 · Không gửi mã thiết bị (device_id)

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không gửi mã thiết bị (device_id) | POST /auth/login {"email":"<email SV1>","password":"<mật khẩu SV1>","platform":"WEB"} | HTTP 400 | HTTP 400 · 1002 (Trường 'deviceId' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-12 · Email sai định dạng (thiếu @)

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Email sai định dạng (thiếu @) | POST /auth/login {"email":"sinhvien.example.com","password":"<mật khẩu SV1>","device_id":"test-live-sv1","platform":"WEB"} | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ (INVALID_PARAMETER_VALUE)) | ✅ Đạt |

### DN-13 · Email sai định dạng (thiếu tên miền)

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Email sai định dạng (thiếu tên miền) | POST /auth/login {"email":"sinhvien@","password":"<mật khẩu SV1>","device_id":"test-live-sv1","platform":"WEB"} | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ (INVALID_PARAMETER_VALUE)) | ✅ Đạt |

### DN-14 · Email chưa có tài khoản

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Email chưa có tài khoản | POST /auth/login {"email":"khongcothat.my7ayizu@example.com","password":"<mật khẩu SV1>","device_id":"test-live-sv1","platform":"WEB"} | HTTP 400 hoặc 401 | HTTP 400 · 9990 (Tài khoản hoặc mật khẩu không chính xác) | ✅ Đạt |

### DN-15 · Đúng email, sai mật khẩu

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Đúng email, sai mật khẩu | POST /auth/login {"email":"<email SV1>","password":"SaiMatKhau999","device_id":"test-live-sv1","platform":"WEB"} | HTTP 400 hoặc 401 | HTTP 400 · 9990 (Tài khoản hoặc mật khẩu không chính xác) | ✅ Đạt |

### DN-16 · Mật khẩu đúng nhưng thừa một ký tự ở cuối

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mật khẩu đúng nhưng thừa một ký tự ở cuối | POST /auth/login {"email":"<email SV1>","password":"<mật khẩu SV1>1","device_id":"test-live-sv1","platform":"WEB"} | HTTP 400 hoặc 401 | HTTP 400 · 9990 (Tài khoản hoặc mật khẩu không chính xác) | ✅ Đạt |

### DN-17 · Sai email và sai mật khẩu báo cùng một lỗi

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Sai email và sai mật khẩu báo cùng một lỗi | POST /auth/login {"email":"khongcothat.my7ayizu@example.com","password":"SaiMatKhau999","device_id":"test-live-sv1","platform":"WEB"}  →  POST /auth/login {"email":"<email SV1>","password":"SaiMatKhau999","device_id":"test-live-sv1","platform":"WEB"} | Không để lộ email nào có tài khoản | HTTP 400 · 9990 (Tài khoản hoặc mật khẩu không chính xác) · Cùng HTTP 400 · 9990 (Tài khoản hoặc mật khẩu không chính xác) | ✅ Đạt |

### DN-18 · Chèn câu lệnh SQL vào email (' OR '1'='1)

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Chèn câu lệnh SQL vào email (' OR '1'='1) | POST /auth/login {"email":"' OR '1'='1","password":"' OR '1'='1","device_id":"test-live-sv1","platform":"WEB"} | Bị từ chối, không lỗi máy chủ | HTTP 400 · 1002 (Trường 'email' không hợp lệ (INVALID_PARAMETER_VALUE)) | ✅ Đạt |

### DN-19 · Mật khẩu dài 5000 ký tự

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mật khẩu dài 5000 ký tự | POST /auth/login {"email":"khongcothat.my7ayizu@example.com","password":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa… (dài 5120 ký tự) | Bị từ chối, không lỗi máy chủ | HTTP 400 · 9990 (Tài khoản hoặc mật khẩu không chính xác) | ✅ Đạt |

### DN-20 · Nền tảng không hợp lệ (platform = NOKIA)

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Nền tảng không hợp lệ (platform = NOKIA) | POST /auth/login {"email":"khongcothat.my7ayizu@example.com","password":"<mật khẩu SV1>","device_id":"test-live-sv1","platform":"NOKIA"} | HTTP 400 | HTTP 400 · 1003 (Dữ liệu JSON gửi lên không đúng định dạng) | ✅ Đạt |
