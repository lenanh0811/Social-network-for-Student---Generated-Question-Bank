# Bài viết

- Thời điểm chạy: 19:52:09 28/12/2026
- Backend: https://hieudv.id.vn/api/v1
- Tổng: **14** · Đạt: **11** · Không đạt: **3** · Bỏ qua: **0**
- Dọn dữ liệu: xong

## Tóm tắt

| Mã | Yêu cầu trong đề | Kết quả | Ghi chú |
|---|---|---|---|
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

## Chi tiết

### BV-01 · Đăng bài chỉ có chữ

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Đăng bài chỉ có chữ | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a11r7 chỉ chữ"}  →  GET /posts/1899 | Thành công, nội dung đúng | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### BV-02 · Bài có tiếng Việt, xuống dòng và biểu tượng

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Bài có tiếng Việt, xuống dòng và biểu tượng | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a11r7 Đề cương ôn tập\nChương 1: Ngữ nghĩa 📚"}  →  GET /posts/1900 | Lưu nguyên vẹn | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### BV-03 · Bài trống, không chữ không ảnh

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Bài trống, không chữ không ảnh | POST /posts {"visibility":"PUBLIC","content":""} | HTTP 400 | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |

### BV-04 · Bài chỉ có khoảng trắng

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Bài chỉ có khoảng trắng | POST /posts {"visibility":"PUBLIC","content":"     "} | HTTP 400 | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |

### BV-05 · Không chọn chế độ hiển thị

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không chọn chế độ hiển thị | POST /posts {"content":"[TEST] my7a11r7"} | HTTP 400 | HTTP 400 · 1002 (Trường 'visibility' không hợp lệ (Visibility cannot be null)) | ✅ Đạt |

### BV-06 · Chế độ hiển thị không hợp lệ

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Chế độ hiển thị không hợp lệ | POST /posts {"visibility":"ABC","content":"[TEST] my7a11r7"} | HTTP 400 | HTTP 400 · 1003 (Dữ liệu JSON gửi lên không đúng định dạng) | ✅ Đạt |

### BV-07 · Chưa đăng nhập mà đăng bài

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Chưa đăng nhập mà đăng bài | POST /posts {"content":"[TEST] my7a11r7","visibility":"PUBLIC"} | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |

### BV-08 · Sinh viên đăng video bài giảng

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Sinh viên đăng video bài giảng | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a11r7","post_type":"LEARNING_VIDEO","subject_id":1} | HTTP 403 (chỉ giảng viên) | HTTP 403 · 1009 (Chỉ Giảng viên hoặc Admin mới có quyền đăng video bài giảng) | ✅ Đạt |

### BV-09 · Sửa nội dung bài của mình

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Sửa nội dung bài của mình | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a11r7 trước khi sửa"}  →  PUT /posts/1903 {"content":"[TEST] my7a11r7 đã sửa","visibility":"PUBLIC"}  →  GET /posts/1903 | Hiện nội dung mới | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### BV-10 · Sửa bài thành nội dung trống

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Sửa bài thành nội dung trống | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a11r7 sửa thành trống"}  →  PUT /posts/1904 {"content":"","visibility":"PUBLIC"} | HTTP 400 | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |

### BV-11 · Sửa bài của người khác

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Sửa bài của người khác | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a11r7 của SV1"}  →  PUT /posts/1905 {"content":"[TEST] my7a11r7","visibility":"PUBLIC"} | HTTP 403 | HTTP 403 · 1009 (Bạn không có quyền sửa bài viết này) | ✅ Đạt |

### BV-12 · Xoá bài của người khác

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Xoá bài của người khác | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a11r7 của SV1"}  →  DELETE /posts/1906 | HTTP 403 | HTTP 403 · 1009 (Chỉ tác giả bài viết hoặc Admin mới có quyền xóa bài viết) | ✅ Đạt |

### BV-13 · Xoá bài của mình rồi mở lại

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Xoá bài của mình rồi mở lại | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a11r7 sẽ xoá"}  →  DELETE /posts/1907  →  GET /posts/1907 | HTTP 404 | HTTP 404 · 2009 (POST_NOT_FOUND) | ✅ Đạt |

### BV-14 · Xem bài không tồn tại

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Xem bài không tồn tại | GET /posts/999999999 | HTTP 404 | HTTP 404 · 2009 (POST_NOT_FOUND) | ✅ Đạt |
