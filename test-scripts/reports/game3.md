# Trò 3: mức tự tin của tác giả

- Thời điểm chạy: 19:52:45 28/12/2026
- Backend: https://hieudv.id.vn/api/v1
- Tổng: **6** · Đạt: **6** · Không đạt: **0** · Bỏ qua: **0**
- Dọn dữ liệu: xong

## Tóm tắt

| Mã | Yêu cầu trong đề | Kết quả | Ghi chú |
|---|---|---|---|
| G3-01 | Chọn mức thấp nhất 0 và cao nhất 4 | ✅ Đạt |  |
| G3-02 | Mỗi câu một mức khác nhau (1, 2, 3) | ✅ Đạt |  |
| G3-03 | Mức tự tin 5 (tối đa 4) | ✅ Đạt |  |
| G3-04 | Mức tự tin âm | ✅ Đạt |  |
| G3-05 | Không chọn mức tự tin | ✅ Đạt |  |
| G3-06 | Nhập chữ thay cho số | ✅ Đạt |  |

## Chi tiết

### G3-01 · Chọn mức thấp nhất 0 và cao nhất 4

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Chọn mức thấp nhất 0 và cao nhất 4 | GET /sessions/my-enrolled-course-classes  →  POST /sessions/propose {"title":"[TEST] my7a1zo2 Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1zo2 Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự)  →  GET /sessions/my-submissions/1443 | Lưu đúng | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### G3-02 · Mỗi câu một mức khác nhau (1, 2, 3)

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mỗi câu một mức khác nhau (1, 2, 3) | POST /sessions/propose {"title":"[TEST] my7a1zo2 Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1zo2 Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự)  →  GET /sessions/my-submissions/1444 | Lưu đúng từng câu | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### G3-03 · Mức tự tin 5 (tối đa 4)

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mức tự tin 5 (tối đa 4) | POST /sessions/propose {"title":"[TEST] my7a1zo2 Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1zo2 Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự) | HTTP 400 | HTTP 400 · 1002 (Trường 'questions[0].confidence' không hợp lệ (must be less than or equal to 4)) | ✅ Đạt |

### G3-04 · Mức tự tin âm

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mức tự tin âm | POST /sessions/propose {"title":"[TEST] my7a1zo2 Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1zo2 Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1093 ký tự) | HTTP 400 | HTTP 400 · 1002 (Trường 'questions[1].confidence' không hợp lệ (must be greater than or equal to 0)) | ✅ Đạt |

### G3-05 · Không chọn mức tự tin

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không chọn mức tự tin | POST /sessions/propose {"title":"[TEST] my7a1zo2 Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1zo2 Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1045 ký tự) | HTTP 400 | HTTP 400 · 1002 (Trường 'questions[0].confidence' không hợp lệ (Mức độ tự tin không được để trống)) | ✅ Đạt |

### G3-06 · Nhập chữ thay cho số

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Nhập chữ thay cho số | POST /sessions/propose {"title":"[TEST] my7a1zo2 Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a1zo2 Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1102 ký tự) | HTTP 400 | HTTP 400 · 1003 (Dữ liệu JSON gửi lên không đúng định dạng) | ✅ Đạt |

## Kiểm tra thủ công

- Cộng 0,25 điểm: phải chờ giảng viên duyệt.
