# Trò 1: đoán số sinh viên tham gia

- Thời điểm chạy: 19:52:33 28/12/2026
- Backend: https://hieudv.id.vn/api/v1
- Tổng: **10** · Đạt: **9** · Không đạt: **0** · Bỏ qua: **1**
- Dọn dữ liệu: xong

## Tóm tắt

| Mã | Yêu cầu trong đề | Kết quả | Ghi chú |
|---|---|---|---|
| G1-01 | Xem danh sách lớp để dự đoán | ✅ Đạt |  |
| G1-02 | Chưa đăng nhập mà dự đoán | ✅ Đạt |  |
| G1-03 | Không nhập số dự đoán | ✅ Đạt |  |
| G1-04 | Không chọn lớp | ✅ Đạt |  |
| G1-05 | Nhập chữ thay cho số | ✅ Đạt |  |
| G1-06 | Đoán 0 sinh viên (tối thiểu 1) | ✅ Đạt |  |
| G1-07 | Đoán số âm | ✅ Đạt |  |
| G1-08 | Lớp không tồn tại | ✅ Đạt |  |
| G1-09 | Đoán cho lớp mình không học | ✅ Đạt |  |
| G1-10 | Đoán hợp lệ rồi đoán lại cùng lớp | ⏭️ Bỏ qua | Dự đoán gửi rồi không rút lại được, chỉ chạy khi đặt TEST_GAMES=1 |

## Chi tiết

### G1-01 · Xem danh sách lớp để dự đoán

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Xem danh sách lớp để dự đoán | GET /games/prediction/game-1/classes | Có lớp, có trạng thái đã đoán hay chưa | HTTP 200 · 1000 · 2 lớp | ✅ Đạt |

### G1-02 · Chưa đăng nhập mà dự đoán

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Chưa đăng nhập mà dự đoán | POST /games/prediction/participants {"course_class_id":999999999,"predicted_count":5} | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |

### G1-03 · Không nhập số dự đoán

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không nhập số dự đoán | POST /games/prediction/participants {"course_class_id":999999999} | HTTP 400 | HTTP 400 · 1002 (Trường 'predictedCount' không hợp lệ (Số dự đoán không được bỏ trống)) | ✅ Đạt |

### G1-04 · Không chọn lớp

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không chọn lớp | POST /games/prediction/participants {"predicted_count":5} | HTTP 400 | HTTP 400 · 1002 (Trường 'courseClassId' không hợp lệ (Lớp học phần không được bỏ trống)) | ✅ Đạt |

### G1-05 · Nhập chữ thay cho số

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Nhập chữ thay cho số | POST /games/prediction/participants {"course_class_id":999999999,"predicted_count":"abc"} | HTTP 400 | HTTP 400 · 1003 (Dữ liệu JSON gửi lên không đúng định dạng) | ✅ Đạt |

### G1-06 · Đoán 0 sinh viên (tối thiểu 1)

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Đoán 0 sinh viên (tối thiểu 1) | POST /games/prediction/participants {"course_class_id":999999999,"predicted_count":0} | HTTP 400 | HTTP 400 · 1002 (Trường 'predictedCount' không hợp lệ (Số lượng sinh viên dự đoán tối thiểu là 1)) | ✅ Đạt |

### G1-07 · Đoán số âm

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Đoán số âm | POST /games/prediction/participants {"course_class_id":999999999,"predicted_count":-3} | HTTP 400 | HTTP 400 · 1002 (Trường 'predictedCount' không hợp lệ (Số lượng sinh viên dự đoán tối thiểu là 1)) | ✅ Đạt |

### G1-08 · Lớp không tồn tại

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Lớp không tồn tại | POST /games/prediction/participants {"course_class_id":999999999,"predicted_count":5} | HTTP 404 | HTTP 404 · 2011 (Không tìm thấy lớp học phần) | ✅ Đạt |

### G1-09 · Đoán cho lớp mình không học

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Đoán cho lớp mình không học | GET /games/prediction/game-1/classes  →  GET /games/prediction/game-1/classes  →  POST /games/prediction/participants {"course_class_id":304,"predicted_count":5} | HTTP 403 | HTTP 403 · 2012 (Bạn không tham gia lớp học phần này) | ✅ Đạt |

## Kiểm tra thủ công

- Đoán lệch trong ±5% thì được điểm: phải chờ kết quả ngày hôm sau.
