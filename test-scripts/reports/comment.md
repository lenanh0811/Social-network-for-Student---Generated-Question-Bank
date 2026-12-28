# Bình luận

- Thời điểm chạy: 19:51:57 28/12/2026
- Backend: https://hieudv.id.vn/api/v1
- Tổng: **12** · Đạt: **12** · Không đạt: **0** · Bỏ qua: **0**
- Dọn dữ liệu: xong

## Tóm tắt

| Mã | Yêu cầu trong đề | Kết quả | Ghi chú |
|---|---|---|---|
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

## Chi tiết

### BL-01 · SV2 bình luận bài của SV1

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| SV2 bình luận bài của SV1 | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a0rxi bình luận"}  →  POST /comments {"target_type":"POST","target_id":1888,"content":"[TEST] my7a0rxi hay quá"}  →  GET /comments?target_type=POST&target_id=1888&limit=20 | SV1 thấy bình luận | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### BL-02 · Trả lời một bình luận

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Trả lời một bình luận | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a0rxi trả lời"}  →  POST /comments {"target_type":"POST","target_id":1889,"content":"[TEST] my7a0rxi gốc"}  →  POST /comments {"target_type":"POST","target_id":1889,"content":"[TEST] my7a0rxi trả lời","parent_comment_id":1566}  →  GET /comments?target_type=POST&target_id=1889&limit=20&parent_comment_id=1566 | Nằm trong phần trả lời của bình luận đó | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### BL-03 · Bình luận trống

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Bình luận trống | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a0rxi trống"}  →  POST /comments {"target_type":"POST","target_id":1890,"content":""} | HTTP 400 | HTTP 400 · 1002 (Bình luận phải có nội dung chữ hoặc hình ảnh đính kèm) | ✅ Đạt |

### BL-04 · Bình luận chỉ có khoảng trắng

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Bình luận chỉ có khoảng trắng | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a0rxi khoảng trắng"}  →  POST /comments {"target_type":"POST","target_id":1891,"content":"    "} | HTTP 400 | HTTP 400 · 1002 (Bình luận phải có nội dung chữ hoặc hình ảnh đính kèm) | ✅ Đạt |

### BL-05 · Không gửi trường nội dung

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không gửi trường nội dung | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a0rxi thiếu nội dung"}  →  POST /comments {"target_type":"POST","target_id":1892} | HTTP 400 | HTTP 400 · 1002 (Bình luận phải có nội dung chữ hoặc hình ảnh đính kèm) | ✅ Đạt |

### BL-06 · Bình luận vào bài không tồn tại

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Bình luận vào bài không tồn tại | POST /comments {"target_type":"POST","target_id":999999999,"content":"[TEST] my7a0rxi"} | HTTP 404 | HTTP 404 · 2009 (POST_NOT_FOUND) | ✅ Đạt |

### BL-07 · Bình luận vào bài đã xoá

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Bình luận vào bài đã xoá | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a0rxi đã xoá"}  →  DELETE /posts/1893  →  POST /comments {"target_type":"POST","target_id":1893,"content":"[TEST] my7a0rxi"} | HTTP 404 | HTTP 404 · 2009 (POST_NOT_FOUND) | ✅ Đạt |

### BL-08 · Trả lời bình luận không tồn tại

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Trả lời bình luận không tồn tại | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a0rxi cha sai"}  →  POST /comments {"target_type":"POST","target_id":1894,"content":"[TEST] my7a0rxi","parent_comment_id":999999999} | HTTP 404 | HTTP 404 · 1012 (Không tìm thấy bình luận cha) | ✅ Đạt |

### BL-09 · Trả lời bình luận của bài khác

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Trả lời bình luận của bài khác | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a0rxi bài 1"}  →  POST /comments {"target_type":"POST","target_id":1895,"content":"[TEST] my7a0rxi"}  →  POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a0rxi bài 2"}  →  POST /comments {"target_type":"POST","target_id":1896,"content":"[TEST] my7a0rxi","parent_comment_id":1568} | HTTP 400 | HTTP 400 · 1004 (Bình luận cha thuộc một cuộc thảo luận khác) | ✅ Đạt |

### BL-10 · Chưa đăng nhập mà bình luận

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Chưa đăng nhập mà bình luận | POST /comments {"target_type":"POST","target_id":999999999,"content":"[TEST] my7a0rxi"} | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |

### BL-11 · Xoá bình luận của mình

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Xoá bình luận của mình | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a0rxi xoá bình luận"}  →  POST /comments {"target_type":"POST","target_id":1897,"content":"[TEST] my7a0rxi sẽ xoá"}  →  DELETE /comments/1569  →  GET /comments?target_type=POST&target_id=1897&limit=20 | Không còn trong danh sách | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### BL-12 · Xoá bình luận của người khác

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Xoá bình luận của người khác | POST /posts {"visibility":"PUBLIC","content":"[TEST] my7a0rxi xoá của người khác"}  →  POST /comments {"target_type":"POST","target_id":1898,"content":"[TEST] my7a0rxi"}  →  DELETE /comments/1570 | HTTP 403 | HTTP 403 · 1009 (Bạn không có quyền xóa bình luận này) | ✅ Đạt |
