# Trò 5: báo câu hỏi lỗi

- Thời điểm chạy: 19:53:31 28/12/2026
- Backend: https://hieudv.id.vn/api/v1
- Tổng: **14** · Đạt: **14** · Không đạt: **0** · Bỏ qua: **0**
- Dọn dữ liệu: xong

## Tóm tắt

| Mã | Yêu cầu trong đề | Kết quả | Ghi chú |
|---|---|---|---|
| G5-01 | Chưa đăng nhập mà báo lỗi | ✅ Đạt |  |
| G5-02 | Mô tả lỗi trống | ✅ Đạt |  |
| G5-03 | Mô tả chỉ có khoảng trắng | ✅ Đạt |  |
| G5-04 | Mô tả dài 501 ký tự (tối đa 500) | ✅ Đạt |  |
| G5-05 | Câu hỏi không tồn tại | ✅ Đạt |  |
| G5-06 | Báo lỗi câu hỏi chưa được duyệt | ✅ Đạt |  |
| G5-07 | Xem các phiếu mình đã gửi | ✅ Đạt |  |
| G5-08 | Người khác không thấy phiếu của mình | ✅ Đạt |  |
| G5-09 | Sinh viên xem danh sách phiếu của giảng viên | ✅ Đạt |  |
| G5-10 | Sinh viên tự xử lý phiếu | ✅ Đạt |  |
| G5-11 | Giảng viên xem số phiếu theo trạng thái | ✅ Đạt |  |
| G5-12 | Xem lại phiếu báo câu hỏi có đáp án sai | ✅ Đạt |  |
| G5-13 | Giảng viên mở phiếu báo sai đáp án | ✅ Đạt |  |
| G5-14 | Báo lỗi tiếp câu đã được xác nhận là sai | ✅ Đạt |  |

## Chi tiết

### G5-01 · Chưa đăng nhập mà báo lỗi

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Chưa đăng nhập mà báo lỗi | PUT /questions/999999999/report {"description":"x"} | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |

### G5-02 · Mô tả lỗi trống

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mô tả lỗi trống | GET /games/error-reports/mine  →  PUT /questions/1645/report {"description":""} | HTTP 400 | HTTP 400 · 1002 (Trường 'description' không hợp lệ (must not be blank)) | ✅ Đạt |

### G5-03 · Mô tả chỉ có khoảng trắng

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mô tả chỉ có khoảng trắng | GET /games/error-reports/mine  →  PUT /questions/1645/report {"description":"    "} | HTTP 400 | HTTP 400 · 1002 (Trường 'description' không hợp lệ (must not be blank)) | ✅ Đạt |

### G5-04 · Mô tả dài 501 ký tự (tối đa 500)

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Mô tả dài 501 ký tự (tối đa 500) | GET /games/error-reports/mine  →  PUT /questions/1645/report {"description":"[TEST] aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa… (dài 546 ký tự) | HTTP 400 | HTTP 400 · 1002 (Trường 'description' không hợp lệ (size must be between 0 and 500)) | ✅ Đạt |

### G5-05 · Câu hỏi không tồn tại

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Câu hỏi không tồn tại | PUT /questions/999999999/report {"description":"[TEST]"} | HTTP 404 | HTTP 404 · 2001 (QUESTION_NOT_FOUND) | ✅ Đạt |

### G5-06 · Báo lỗi câu hỏi chưa được duyệt

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Báo lỗi câu hỏi chưa được duyệt | GET /sessions/my-enrolled-course-classes  →  POST /sessions/propose {"title":"[TEST] my7a2sra Phiên","content":"Dữ liệu test","course_class_id":3,"questions":[{"content":"[TEST] my7a2sra Thẻ nào tạo liên kết?","options":[{"key":"A","text":"Đáp án A","is_correct":true},{"key":"B","text":"Đáp án B","is_correct":false},{"key":"C","text":"Đáp án C","is_correct":false},{"key":"D","text":"Đáp án D","is_correct":false}],"explanation":"Dữ liệu test","llm_generated":fal… (dài 1090 ký tự)  →  GET /sessions/my-submissions/1446  →  PUT /questions/1805/report {"description":"[TEST]"} | HTTP 403 | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |

### G5-07 · Xem các phiếu mình đã gửi

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Xem các phiếu mình đã gửi | GET /games/error-reports/mine | Có phiếu, biết đã xem xét hay chưa | HTTP 200 · 1000 · 3 phiếu | ✅ Đạt |

### G5-08 · Người khác không thấy phiếu của mình

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Người khác không thấy phiếu của mình | GET /games/error-reports/mine  →  GET /games/error-reports/mine | Không có câu SV1 đã báo | HTTP 200 · 1000 · Đúng như mong đợi | ✅ Đạt |

### G5-09 · Sinh viên xem danh sách phiếu của giảng viên

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Sinh viên xem danh sách phiếu của giảng viên | GET /games/error-reports | HTTP 403 | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |

### G5-10 · Sinh viên tự xử lý phiếu

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Sinh viên tự xử lý phiếu | GET /games/error-reports/mine  →  POST /games/error-reports/1645/review {"report_key":"khong-co","confirmed":false} | HTTP 403 | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |

### G5-11 · Giảng viên xem số phiếu theo trạng thái

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Giảng viên xem số phiếu theo trạng thái | GET /games/error-reports/counts | Có số phiếu chờ, xác nhận, bác bỏ | HTTP 200 · 1000 · 4 chờ, 8 xác nhận, 3 bác bỏ | ✅ Đạt |

### G5-12 · Xem lại phiếu báo câu hỏi có đáp án sai

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Xem lại phiếu báo câu hỏi có đáp án sai | GET /games/error-reports/mine  →  GET /games/error-reports/mine | Còn đúng nội dung đã báo, trạng thái đã xem xét | HTTP 200 · 1000 · "[TEST] Câu này sai đáp án my75w2vt", đã xem xét | ✅ Đạt |

### G5-13 · Giảng viên mở phiếu báo sai đáp án

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Giảng viên mở phiếu báo sai đáp án | GET /games/error-reports/mine  →  GET /games/error-reports/1645 | Thấy phiếu đã xác nhận, kèm các đáp án để đối chiếu | HTTP 200 · 1000 · Phiếu CONFIRMED, có 4 đáp án | ✅ Đạt |

### G5-14 · Báo lỗi tiếp câu đã được xác nhận là sai

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Báo lỗi tiếp câu đã được xác nhận là sai | GET /games/error-reports/mine  →  PUT /questions/1645/report {"description":"[Sai đáp án] [TEST] Đáp án đúng phải là B"} | HTTP 403 (câu đã ngừng nhận báo lỗi) | HTTP 403 · 2901 (Câu hỏi này đã ngừng nhận báo lỗi.) | ✅ Đạt |

## Kiểm tra thủ công

- Báo lỗi hợp lệ, giảng viên xác nhận, chủ câu hỏi bị trừ điểm: đã kiểm ở test GA-03 (tests/lecturer-cases.mjs), không lặp lại vì không xoá được phiếu.
