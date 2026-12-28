# Đề xuất câu hỏi

- Thời điểm chạy: 19:52:24 28/12/2026
- Backend: https://hieudv.id.vn/api/v1
- Tổng: **25** · Đạt: **21** · Không đạt: **4** · Bỏ qua: **0**
- Dọn dữ liệu: xong

## Tóm tắt

| Mã | Yêu cầu trong đề | Kết quả | Ghi chú |
|---|---|---|---|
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

### DX-01 · Gửi phiên 3 câu hỏi hợp lệ

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Gửi phiên 3 câu hỏi hợp lệ | GET /sessions/my-enrolled-course-classes  →  POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự)  →  GET /sessions/my-submissions/1430 | Thành công, trạng thái chờ duyệt | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### DX-02 · Câu hỏi lưu đúng nội dung và đáp án đúng

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Câu hỏi lưu đúng nội dung và đáp án đúng | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":false},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":true},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự)  →  GET /sessions/my-submissions/1431 | Đáp án đúng là C | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### DX-03 · Khai báo câu do AI tạo và câu tự làm

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Khai báo câu do AI tạo và câu tự làm | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt AI","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":true,"confidence":3},{… (dài 1044 ký tự)  →  GET /sessions/my-submissions/1432 | Lưu đúng nguồn gốc từng câu | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### DX-04 · Tiêu đề trống

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Tiêu đề trống | POST /sessions/propose {"title":"","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":false,"confidence":3},{"… (dài 1069 ký tự) | HTTP 400 | HTTP 400 · 1002 (Trường 'title' không hợp lệ (Tiêu đề phiên không được để trống)) | ✅ Đạt |

### DX-05 · Tiêu đề chỉ có khoảng trắng

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Tiêu đề chỉ có khoảng trắng | POST /sessions/propose {"title":"   ","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":false,"confidence":3}… (dài 1072 ký tự) | HTTP 400 | HTTP 400 · 1002 (Trường 'title' không hợp lệ (Tiêu đề phiên không được để trống)) | ✅ Đạt |

### DX-06 · Không chọn lớp học phần

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không chọn lớp học phần | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":false,"confidence":3},{… (dài 1070 ký tự) | HTTP 400 | HTTP 400 · 1002 (Trường 'courseClassId' không hợp lệ (ID lớp học phần không được để trống)) | ✅ Đạt |

### DX-07 · Lớp học phần không tồn tại

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Lớp học phần không tồn tại | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":999999999,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_genera… (dài 1098 ký tự) | Bị từ chối | HTTP 404 · 2011 (COURSE_CLASS_NOT_FOUND) | ✅ Đạt |

### DX-08 · Phiên không có câu hỏi

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Phiên không có câu hỏi | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[]} | HTTP 400 | HTTP 400 · 1002 (Trường 'questions' không hợp lệ (Mỗi phiên đề xuất cần ít nhất 3 câu hỏi)) | ✅ Đạt |

### DX-09 · Phiên chỉ có 2 câu hỏi (tối thiểu 3)

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Phiên chỉ có 2 câu hỏi (tối thiểu 3) | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 765 ký tự) | HTTP 400 | HTTP 400 · 1002 (Trường 'questions' không hợp lệ (Mỗi phiên đề xuất cần ít nhất 3 câu hỏi)) | ✅ Đạt |

### DX-10 · Nội dung câu hỏi trống

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Nội dung câu hỏi trống | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":false,"confidence":3},{"content":"","opt… (dài 979 ký tự) | HTTP 400 | HTTP 400 · 1002 (Trường 'questions[2].content' không hợp lệ (Nội dung câu hỏi không được để trống)) | ✅ Đạt |

### DX-11 · Câu hỏi không có đáp án nào

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Câu hỏi không có đáp án nào | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[],"explanation":"Dữ liệu test","llm_generated":false,"confidence":3},{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[],"explanation":"Dữ liệu test","llm_generated":false,"confidence":3},{"content":"[TEST] my7a1axt Thẻ nào tạo liên… (dài 508 ký tự) | HTTP 400 | HTTP 400 · 1002 (Trường 'questions[0].options' không hợp lệ (Danh sách đáp án không được để trống)) | ✅ Đạt |

### DX-12 · Câu hỏi chỉ có 1 đáp án

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Câu hỏi chỉ có 1 đáp án | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true}],"explanation":"Dữ liệu test","llm_generated":false,"confidence":3},{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true}],"explanation":"Dữ… (dài 649 ký tự) | HTTP 400 | Server chấp nhận: HTTP 201 · 1000 | ❌ Không đạt |

### DX-13 · Không đánh dấu đáp án đúng

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không đánh dấu đáp án đúng | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":false},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fa… (dài 1093 ký tự) | HTTP 400 | Server chấp nhận: HTTP 201 · 1000 | ❌ Không đạt |

### DX-14 · Nội dung một đáp án bị trống

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Nội dung một đáp án bị trống | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":false,"conf… (dài 1066 ký tự) | HTTP 400 | Server chấp nhận: HTTP 201 · 1000 | ❌ Không đạt |

### DX-15 · Hai đáp án cùng ký tự A

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Hai đáp án cùng ký tự A | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"A","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự) | HTTP 400 | Server chấp nhận: HTTP 201 · 1000 | ❌ Không đạt |

### DX-16 · Mức tự tin lớn hơn 4

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mức tự tin lớn hơn 4 | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự) | HTTP 400 | HTTP 400 · 1002 (Trường 'questions[0].confidence' không hợp lệ (must be less than or equal to 4)) | ✅ Đạt |

### DX-17 · Mức tự tin nhỏ hơn 0

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mức tự tin nhỏ hơn 0 | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1093 ký tự) | HTTP 400 | HTTP 400 · 1002 (Trường 'questions[0].confidence' không hợp lệ (must be greater than or equal to 0)) | ✅ Đạt |

### DX-18 · Không khai báo nguồn gốc (tự làm hay AI)

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không khai báo nguồn gốc (tự làm hay AI) | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","confidence":3},{"c… (dài 1024 ký tự) | HTTP 400 | HTTP 400 · 1003 (Dữ liệu JSON gửi lên không đúng định dạng) | ✅ Đạt |

### DX-19 · Chưa đăng nhập mà đề xuất

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Chưa đăng nhập mà đề xuất | POST /sessions/propose {"title":"[TEST] my7a1axt","course_class_id":999999999,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":false,"confidence":3},{"co… (dài 1067 ký tự) | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |

### DX-20 · Sửa tiêu đề khi đang chờ duyệt

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Sửa tiêu đề khi đang chờ duyệt | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự)  →  PUT /sessions/my-submissions/1437 {"title":"[TEST] my7a1axt tiêu đề mới"}  →  GET /sessions/my-submissions/1437 | Hiện tiêu đề mới | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### DX-21 · Người khác xem phiên đang chờ duyệt

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Người khác xem phiên đang chờ duyệt | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự)  →  GET /sessions/my-submissions/1438 | Bị từ chối | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |

### DX-22 · Người khác sửa phiên của mình

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Người khác sửa phiên của mình | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự)  →  PUT /sessions/my-submissions/1439 {"title":"[TEST] my7a1axt"} | Bị từ chối | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |

### DX-23 · Người khác xoá phiên của mình

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Người khác xoá phiên của mình | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự)  →  DELETE /sessions/my-submissions/1440 | Bị từ chối | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |

### DX-24 · Xoá phiên khi đang chờ duyệt

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Xoá phiên khi đang chờ duyệt | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự)  →  DELETE /sessions/my-submissions/1441  →  GET /sessions/my-submissions/1441 | Không còn xem được | HTTP 404 · 2008 (SESSION_NOT_FOUND) | ✅ Đạt |

### DX-25 · Câu hỏi chờ duyệt chưa có trong kho luyện tập

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Câu hỏi chờ duyệt chưa có trong kho luyện tập | POST /sessions/propose {"title":"[TEST] my7a1axt Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1axt Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự)  →  GET /sessions/practice-catalog?limit=50 | Không thấy | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |
