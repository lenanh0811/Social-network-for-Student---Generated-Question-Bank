# Kết quả test chi tiết các chức năng chính

- Thời điểm chạy: 19:41:29 28/12/2026
- Backend: https://hieudv.id.vn/api/v1
- Nhóm: DN đăng nhập · DK đăng ký · BV bài viết · BL bình luận · DX đề xuất câu hỏi
- DN, BV, BL, DX chạy với backend thật. DK chạy với server giả lập, vì đăng ký là API của quản trị viên
- Tổng: **83** · Đạt: **76** · Không đạt: **7** · Bỏ qua: **0**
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
| BV-01 | Đăng bài chỉ có chữ | ✅ Đạt |  |
| BV-02 | Bài có tiếng Việt, xuống dòng và biểu tượng | ✅ Đạt |  |
| BV-03 | Bài trống, không chữ không ảnh | ❌ Không đạt | Bài trống, không chữ không ảnh |
| BV-04 | Bài chỉ có khoảng trắng | ❌ Không đạt | Bài chỉ có khoảng trắng |
| BV-05 | Không chọn chế độ hiển thị | ✅ Đạt |  |
| BV-06 | Chế độ hiển thị không hợp lệ | ✅ Đạt |  |
| BV-07 | Chưa đăng nhập mà đăng bài | ✅ Đạt |  |
| BV-08 | Sinh viên đăng video bài giảng | ✅ Đạt |  |
| BV-09 | Sửa nội dung bài của mình | ✅ Đạt |  |
| BV-10 | Sửa bài thành nội dung trống | ❌ Không đạt | Sửa bài thành nội dung trống |
| BV-11 | Sửa bài của người khác | ✅ Đạt |  |
| BV-12 | Xoá bài của người khác | ✅ Đạt |  |
| BV-13 | Xoá bài của mình rồi mở lại | ✅ Đạt |  |
| BV-14 | Xem bài không tồn tại | ✅ Đạt |  |
| BL-01 | SV2 bình luận bài của SV1 | ✅ Đạt |  |
| BL-02 | Trả lời một bình luận | ✅ Đạt |  |
| BL-03 | Bình luận trống | ✅ Đạt |  |
| BL-04 | Bình luận chỉ có khoảng trắng | ✅ Đạt |  |
| BL-05 | Không gửi trường nội dung | ✅ Đạt |  |
| BL-06 | Bình luận vào bài không tồn tại | ✅ Đạt |  |
| BL-07 | Bình luận vào bài đã xoá | ✅ Đạt |  |
| BL-08 | Trả lời bình luận không tồn tại | ✅ Đạt |  |
| BL-09 | Trả lời bình luận của bài khác | ✅ Đạt |  |
| BL-10 | Chưa đăng nhập mà bình luận | ✅ Đạt |  |
| BL-11 | Xoá bình luận của mình | ✅ Đạt |  |
| BL-12 | Xoá bình luận của người khác | ✅ Đạt |  |
| DX-01 | Gửi phiên 3 câu hỏi hợp lệ | ✅ Đạt |  |
| DX-02 | Câu hỏi lưu đúng nội dung và đáp án đúng | ✅ Đạt |  |
| DX-03 | Khai báo câu do AI tạo và câu tự làm | ✅ Đạt |  |
| DX-04 | Tiêu đề trống | ✅ Đạt |  |
| DX-05 | Tiêu đề chỉ có khoảng trắng | ✅ Đạt |  |
| DX-06 | Không chọn lớp học phần | ✅ Đạt |  |
| DX-07 | Lớp học phần không tồn tại | ✅ Đạt |  |
| DX-08 | Phiên không có câu hỏi | ✅ Đạt |  |
| DX-09 | Phiên chỉ có 2 câu hỏi (tối thiểu 3) | ✅ Đạt |  |
| DX-10 | Nội dung câu hỏi trống | ✅ Đạt |  |
| DX-11 | Câu hỏi không có đáp án nào | ✅ Đạt |  |
| DX-12 | Câu hỏi chỉ có 1 đáp án | ❌ Không đạt | Câu hỏi chỉ có 1 đáp án |
| DX-13 | Không đánh dấu đáp án đúng | ❌ Không đạt | Không đánh dấu đáp án đúng |
| DX-14 | Nội dung một đáp án bị trống | ❌ Không đạt | Nội dung một đáp án bị trống |
| DX-15 | Hai đáp án cùng ký tự A | ❌ Không đạt | Hai đáp án cùng ký tự A |
| DX-16 | Mức tự tin lớn hơn 4 | ✅ Đạt |  |
| DX-17 | Mức tự tin nhỏ hơn 0 | ✅ Đạt |  |
| DX-18 | Không khai báo nguồn gốc (tự làm hay AI) | ✅ Đạt |  |
| DX-19 | Chưa đăng nhập mà đề xuất | ✅ Đạt |  |
| DX-20 | Sửa tiêu đề khi đang chờ duyệt | ✅ Đạt |  |
| DX-21 | Người khác xem phiên đang chờ duyệt | ✅ Đạt |  |
| DX-22 | Người khác sửa phiên của mình | ✅ Đạt |  |
| DX-23 | Người khác xoá phiên của mình | ✅ Đạt |  |
| DX-24 | Xoá phiên khi đang chờ duyệt | ✅ Đạt |  |
| DX-25 | Câu hỏi chờ duyệt chưa có trong kho luyện tập | ✅ Đạt |  |

## Chi tiết

### DN-01 · Đúng email và mật khẩu

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Đúng email và mật khẩu | Thành công, có access token | HTTP 200 · 1000 | ✅ Đạt |

### DN-02 · Đăng nhập xong gọi được API cần đăng nhập

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Đăng nhập xong gọi được API cần đăng nhập | Lấy được hồ sơ của mình | Đúng như mong đợi | ✅ Đạt |

### DN-03 · Phản hồi đăng nhập có đúng vai trò

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Phản hồi đăng nhập có đúng vai trò | STUDENT | STUDENT | ✅ Đạt |

### DN-04 · Email trống

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Email trống | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-05 · Mật khẩu trống

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Mật khẩu trống | HTTP 400 | HTTP 400 · 1002 (Trường 'password' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-06 · Email và mật khẩu đều trống

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Email và mật khẩu đều trống | HTTP 400 | HTTP 400 · 1002 (Trường 'password' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-07 · Email chỉ có khoảng trắng

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Email chỉ có khoảng trắng | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ (INVALID_PARAMETER_VALUE)) | ✅ Đạt |

### DN-08 · Mật khẩu chỉ có khoảng trắng

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Mật khẩu chỉ có khoảng trắng | HTTP 400 | HTTP 400 · 1002 (Trường 'password' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-09 · Không gửi trường email

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Không gửi trường email | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-10 · Không gửi trường mật khẩu

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Không gửi trường mật khẩu | HTTP 400 | HTTP 400 · 1002 (Trường 'password' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-11 · Không gửi mã thiết bị (device_id)

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Không gửi mã thiết bị (device_id) | HTTP 400 | HTTP 400 · 1002 (Trường 'deviceId' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DN-12 · Email sai định dạng (thiếu @)

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Email sai định dạng (thiếu @) | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ (INVALID_PARAMETER_VALUE)) | ✅ Đạt |

### DN-13 · Email sai định dạng (thiếu tên miền)

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Email sai định dạng (thiếu tên miền) | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ (INVALID_PARAMETER_VALUE)) | ✅ Đạt |

### DN-14 · Email chưa có tài khoản

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Email chưa có tài khoản | HTTP 400 hoặc 401 | HTTP 400 · 9990 (Tài khoản hoặc mật khẩu không chính xác) | ✅ Đạt |

### DN-15 · Đúng email, sai mật khẩu

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Đúng email, sai mật khẩu | HTTP 400 hoặc 401 | HTTP 400 · 9990 (Tài khoản hoặc mật khẩu không chính xác) | ✅ Đạt |

### DN-16 · Mật khẩu đúng nhưng thừa một ký tự ở cuối

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Mật khẩu đúng nhưng thừa một ký tự ở cuối | HTTP 400 hoặc 401 | HTTP 400 · 9990 (Tài khoản hoặc mật khẩu không chính xác) | ✅ Đạt |

### DN-17 · Sai email và sai mật khẩu báo cùng một lỗi

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Sai email và sai mật khẩu báo cùng một lỗi | Không để lộ email nào có tài khoản | Cùng HTTP 400 · 9990 (Tài khoản hoặc mật khẩu không chính xác) | ✅ Đạt |

### DN-18 · Chèn câu lệnh SQL vào email (' OR '1'='1)

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Chèn câu lệnh SQL vào email (' OR '1'='1) | Bị từ chối, không lỗi máy chủ | HTTP 400 · 1002 (Trường 'email' không hợp lệ (INVALID_PARAMETER_VALUE)) | ✅ Đạt |

### DN-19 · Mật khẩu dài 5000 ký tự

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Mật khẩu dài 5000 ký tự | Bị từ chối, không lỗi máy chủ | HTTP 400 · 9990 (Tài khoản hoặc mật khẩu không chính xác) | ✅ Đạt |

### DN-20 · Nền tảng không hợp lệ (platform = NOKIA)

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Nền tảng không hợp lệ (platform = NOKIA) | HTTP 400 | HTTP 400 · 1003 (Dữ liệu JSON gửi lên không đúng định dạng) | ✅ Đạt |

### DK-01 · Đăng ký với thông tin hợp lệ

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Đăng ký với thông tin hợp lệ | Thành công | HTTP 200 · 0000 | ✅ Đạt |

### DK-02 · Email đã tồn tại

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Email đã tồn tại | HTTP 409 | HTTP 409 · USER_ALREADY_EXISTS (Email đã tồn tại trong hệ thống) | ✅ Đạt |

### DK-03 · Email đã tồn tại nhưng viết hoa

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Email đã tồn tại nhưng viết hoa | HTTP 409 | HTTP 409 · USER_ALREADY_EXISTS (Email đã tồn tại trong hệ thống) | ✅ Đạt |

### DK-04 · Email trống

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Email trống | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DK-05 · Mật khẩu trống

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Mật khẩu trống | HTTP 400 | HTTP 400 · 1002 (Trường 'password' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DK-06 · Email sai định dạng

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Email sai định dạng | HTTP 400 | HTTP 400 · 1002 (Trường 'email' không hợp lệ) | ✅ Đạt |

### DK-07 · Mật khẩu 7 ký tự

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Mật khẩu 7 ký tự | HTTP 400 | HTTP 400 · 1002 (Trường 'password' không hợp lệ) | ✅ Đạt |

### DK-08 · Không chọn vai trò

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Không chọn vai trò | HTTP 400 | HTTP 400 · 1002 (Trường 'role' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### DK-09 · Vai trò không hợp lệ (ADMIN)

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Vai trò không hợp lệ (ADMIN) | HTTP 400 | HTTP 400 · 1002 (Trường 'role' không hợp lệ) | ✅ Đạt |

### DK-10 · Đăng nhập khi chưa nhập mã xác thực

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Đăng nhập khi chưa nhập mã xác thực | HTTP 403 | HTTP 403 · USER_NOT_VERIFIED (Tài khoản chưa được kích hoạt) | ✅ Đạt |

### DK-11 · Nhập sai mã xác thực

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Nhập sai mã xác thực | HTTP 400 | HTTP 400 · VERIFICATION_CODE_INVALID (Mã OTP không chính xác hoặc đã hết hiệu lực) | ✅ Đạt |

### DK-12 · Nhập đúng mã xác thực rồi đăng nhập

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Nhập đúng mã xác thực rồi đăng nhập | Thành công | HTTP 200 · 0000 | ✅ Đạt |

### BV-01 · Đăng bài chỉ có chữ

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Đăng bài chỉ có chữ | Thành công, nội dung đúng | Đúng như mong đợi | ✅ Đạt |

### BV-02 · Bài có tiếng Việt, xuống dòng và biểu tượng

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Bài có tiếng Việt, xuống dòng và biểu tượng | Lưu nguyên vẹn | Đúng như mong đợi | ✅ Đạt |

### BV-03 · Bài trống, không chữ không ảnh

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Bài trống, không chữ không ảnh | HTTP 400 | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |

### BV-04 · Bài chỉ có khoảng trắng

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Bài chỉ có khoảng trắng | HTTP 400 | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |

### BV-05 · Không chọn chế độ hiển thị

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Không chọn chế độ hiển thị | HTTP 400 | HTTP 400 · 1002 (Trường 'visibility' không hợp lệ (Visibility cannot be null)) | ✅ Đạt |

### BV-06 · Chế độ hiển thị không hợp lệ

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Chế độ hiển thị không hợp lệ | HTTP 400 | HTTP 400 · 1003 (Dữ liệu JSON gửi lên không đúng định dạng) | ✅ Đạt |

### BV-07 · Chưa đăng nhập mà đăng bài

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Chưa đăng nhập mà đăng bài | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |

### BV-08 · Sinh viên đăng video bài giảng

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Sinh viên đăng video bài giảng | HTTP 403 (chỉ giảng viên) | HTTP 403 · 1009 (Chỉ Giảng viên hoặc Admin mới có quyền đăng video bài giảng) | ✅ Đạt |

### BV-09 · Sửa nội dung bài của mình

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Sửa nội dung bài của mình | Hiện nội dung mới | Đúng như mong đợi | ✅ Đạt |

### BV-10 · Sửa bài thành nội dung trống

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Sửa bài thành nội dung trống | HTTP 400 | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |

### BV-11 · Sửa bài của người khác

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Sửa bài của người khác | HTTP 403 | HTTP 403 · 1009 (Bạn không có quyền sửa bài viết này) | ✅ Đạt |

### BV-12 · Xoá bài của người khác

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Xoá bài của người khác | HTTP 403 | HTTP 403 · 1009 (Chỉ tác giả bài viết hoặc Admin mới có quyền xóa bài viết) | ✅ Đạt |

### BV-13 · Xoá bài của mình rồi mở lại

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Xoá bài của mình rồi mở lại | HTTP 404 | HTTP 404 · 2009 (POST_NOT_FOUND) | ✅ Đạt |

### BV-14 · Xem bài không tồn tại

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Xem bài không tồn tại | HTTP 404 | HTTP 404 · 2009 (POST_NOT_FOUND) | ✅ Đạt |

### BL-01 · SV2 bình luận bài của SV1

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV2 bình luận bài của SV1 | SV1 thấy bình luận | Đúng như mong đợi | ✅ Đạt |

### BL-02 · Trả lời một bình luận

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Trả lời một bình luận | Nằm trong phần trả lời của bình luận đó | Đúng như mong đợi | ✅ Đạt |

### BL-03 · Bình luận trống

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Bình luận trống | HTTP 400 | HTTP 400 · 1002 (Bình luận phải có nội dung chữ hoặc hình ảnh đính kèm) | ✅ Đạt |

### BL-04 · Bình luận chỉ có khoảng trắng

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Bình luận chỉ có khoảng trắng | HTTP 400 | HTTP 400 · 1002 (Bình luận phải có nội dung chữ hoặc hình ảnh đính kèm) | ✅ Đạt |

### BL-05 · Không gửi trường nội dung

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Không gửi trường nội dung | HTTP 400 | HTTP 400 · 1002 (Bình luận phải có nội dung chữ hoặc hình ảnh đính kèm) | ✅ Đạt |

### BL-06 · Bình luận vào bài không tồn tại

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Bình luận vào bài không tồn tại | HTTP 404 | HTTP 404 · 2009 (POST_NOT_FOUND) | ✅ Đạt |

### BL-07 · Bình luận vào bài đã xoá

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Bình luận vào bài đã xoá | HTTP 404 | HTTP 404 · 2009 (POST_NOT_FOUND) | ✅ Đạt |

### BL-08 · Trả lời bình luận không tồn tại

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Trả lời bình luận không tồn tại | HTTP 404 | HTTP 404 · 1012 (Không tìm thấy bình luận cha) | ✅ Đạt |

### BL-09 · Trả lời bình luận của bài khác

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Trả lời bình luận của bài khác | HTTP 400 | HTTP 400 · 1004 (Bình luận cha thuộc một cuộc thảo luận khác) | ✅ Đạt |

### BL-10 · Chưa đăng nhập mà bình luận

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Chưa đăng nhập mà bình luận | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |

### BL-11 · Xoá bình luận của mình

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Xoá bình luận của mình | Không còn trong danh sách | Đúng như mong đợi | ✅ Đạt |

### BL-12 · Xoá bình luận của người khác

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Xoá bình luận của người khác | HTTP 403 | HTTP 403 · 1009 (Bạn không có quyền xóa bình luận này) | ✅ Đạt |

### DX-01 · Gửi phiên 3 câu hỏi hợp lệ

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Gửi phiên 3 câu hỏi hợp lệ | Thành công, trạng thái chờ duyệt | Đúng như mong đợi | ✅ Đạt |

### DX-02 · Câu hỏi lưu đúng nội dung và đáp án đúng

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Câu hỏi lưu đúng nội dung và đáp án đúng | Đáp án đúng là C | Đúng như mong đợi | ✅ Đạt |

### DX-03 · Khai báo câu do AI tạo và câu tự làm

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Khai báo câu do AI tạo và câu tự làm | Lưu đúng nguồn gốc từng câu | Đúng như mong đợi | ✅ Đạt |

### DX-04 · Tiêu đề trống

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Tiêu đề trống | HTTP 400 | HTTP 400 · 1002 (Trường 'title' không hợp lệ (Tiêu đề phiên không được để trống)) | ✅ Đạt |

### DX-05 · Tiêu đề chỉ có khoảng trắng

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Tiêu đề chỉ có khoảng trắng | HTTP 400 | HTTP 400 · 1002 (Trường 'title' không hợp lệ (Tiêu đề phiên không được để trống)) | ✅ Đạt |

### DX-06 · Không chọn lớp học phần

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Không chọn lớp học phần | HTTP 400 | HTTP 400 · 1002 (Trường 'courseClassId' không hợp lệ (ID lớp học phần không được để trống)) | ✅ Đạt |

### DX-07 · Lớp học phần không tồn tại

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Lớp học phần không tồn tại | Bị từ chối | HTTP 404 · 2011 (COURSE_CLASS_NOT_FOUND) | ✅ Đạt |

### DX-08 · Phiên không có câu hỏi

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Phiên không có câu hỏi | HTTP 400 | HTTP 400 · 1002 (Trường 'questions' không hợp lệ (Mỗi phiên đề xuất cần ít nhất 3 câu hỏi)) | ✅ Đạt |

### DX-09 · Phiên chỉ có 2 câu hỏi (tối thiểu 3)

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Phiên chỉ có 2 câu hỏi (tối thiểu 3) | HTTP 400 | HTTP 400 · 1002 (Trường 'questions' không hợp lệ (Mỗi phiên đề xuất cần ít nhất 3 câu hỏi)) | ✅ Đạt |

### DX-10 · Nội dung câu hỏi trống

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Nội dung câu hỏi trống | HTTP 400 | HTTP 400 · 1002 (Trường 'questions[0].content' không hợp lệ (Nội dung câu hỏi không được để trống)) | ✅ Đạt |

### DX-11 · Câu hỏi không có đáp án nào

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Câu hỏi không có đáp án nào | HTTP 400 | HTTP 400 · 1002 (Trường 'questions[1].options' không hợp lệ (Danh sách đáp án không được để trống)) | ✅ Đạt |

### DX-12 · Câu hỏi chỉ có 1 đáp án

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Câu hỏi chỉ có 1 đáp án | HTTP 400 | Server chấp nhận: HTTP 201 · 1000 | ❌ Không đạt |

### DX-13 · Không đánh dấu đáp án đúng

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Không đánh dấu đáp án đúng | HTTP 400 | Server chấp nhận: HTTP 201 · 1000 | ❌ Không đạt |

### DX-14 · Nội dung một đáp án bị trống

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Nội dung một đáp án bị trống | HTTP 400 | Server chấp nhận: HTTP 201 · 1000 | ❌ Không đạt |

### DX-15 · Hai đáp án cùng ký tự A

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Hai đáp án cùng ký tự A | HTTP 400 | Server chấp nhận: HTTP 201 · 1000 | ❌ Không đạt |

### DX-16 · Mức tự tin lớn hơn 4

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Mức tự tin lớn hơn 4 | HTTP 400 | HTTP 400 · 1002 (Trường 'questions[2].confidence' không hợp lệ (must be less than or equal to 4)) | ✅ Đạt |

### DX-17 · Mức tự tin nhỏ hơn 0

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Mức tự tin nhỏ hơn 0 | HTTP 400 | HTTP 400 · 1002 (Trường 'questions[1].confidence' không hợp lệ (must be greater than or equal to 0)) | ✅ Đạt |

### DX-18 · Không khai báo nguồn gốc (tự làm hay AI)

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Không khai báo nguồn gốc (tự làm hay AI) | HTTP 400 | HTTP 400 · 1003 (Dữ liệu JSON gửi lên không đúng định dạng) | ✅ Đạt |

### DX-19 · Chưa đăng nhập mà đề xuất

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Chưa đăng nhập mà đề xuất | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |

### DX-20 · Sửa tiêu đề khi đang chờ duyệt

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Sửa tiêu đề khi đang chờ duyệt | Hiện tiêu đề mới | Đúng như mong đợi | ✅ Đạt |

### DX-21 · Người khác xem phiên đang chờ duyệt

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Người khác xem phiên đang chờ duyệt | Bị từ chối | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |

### DX-22 · Người khác sửa phiên của mình

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Người khác sửa phiên của mình | Bị từ chối | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |

### DX-23 · Người khác xoá phiên của mình

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Người khác xoá phiên của mình | Bị từ chối | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |

### DX-24 · Xoá phiên khi đang chờ duyệt

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Xoá phiên khi đang chờ duyệt | Không còn xem được | HTTP 404 · 2008 (SESSION_NOT_FOUND) | ✅ Đạt |

### DX-25 · Câu hỏi chờ duyệt chưa có trong kho luyện tập

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Câu hỏi chờ duyệt chưa có trong kho luyện tập | Không thấy | Đúng như mong đợi | ✅ Đạt |
