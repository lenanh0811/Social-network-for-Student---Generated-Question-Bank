# Trò 2: đoán số câu được duyệt

- Thời điểm chạy: 20:26:21 28/12/2026
- Backend: https://hieudv.id.vn/api/v1
- Tổng: **8** · Đạt: **4** · Không đạt: **0** · Bỏ qua: **4**
- Dọn dữ liệu: xong

## Tóm tắt

| Mã | Yêu cầu trong đề | Kết quả | Ghi chú |
|---|---|---|---|
| G2-01 | Chưa đăng nhập mà dự đoán | ✅ Đạt |  |
| G2-02 | Không chọn phiên | ✅ Đạt |  |
| G2-03 | Nhập chữ thay cho số | ✅ Đạt |  |
| G2-04 | Phiên không tồn tại | ✅ Đạt |  |
| G2-05 | Đoán số âm | ⏭️ Bỏ qua | Dự đoán gửi rồi không rút lại được, chỉ chạy khi đặt TEST_GAMES=1 |
| G2-06 | Đoán nhiều hơn số câu trong phiên | ⏭️ Bỏ qua | Dự đoán gửi rồi không rút lại được, chỉ chạy khi đặt TEST_GAMES=1 |
| G2-07 | Đoán phiên của người khác | ⏭️ Bỏ qua | Dự đoán gửi rồi không rút lại được, chỉ chạy khi đặt TEST_GAMES=1 |
| G2-08 | Đoán hợp lệ rồi đoán lại cùng phiên | ⏭️ Bỏ qua | Dự đoán gửi rồi không rút lại được, chỉ chạy khi đặt TEST_GAMES=1 |

## Chi tiết

### G2-01 · Chưa đăng nhập mà dự đoán

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Chưa đăng nhập mà dự đoán | POST /games/prediction/approved-questions {"session_id":999999999,"predicted_llm_count":1,"predicted_human_count":1} | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |

### G2-02 · Không chọn phiên

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không chọn phiên | POST /games/prediction/approved-questions {"predicted_llm_count":1,"predicted_human_count":2} | HTTP 400 | HTTP 400 · 1002 (Trường 'sessionId' không hợp lệ (session_id (mã phiên) không được bỏ trống)) | ✅ Đạt |

### G2-03 · Nhập chữ thay cho số

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Nhập chữ thay cho số | POST /games/prediction/approved-questions {"predicted_llm_count":"abc","predicted_human_count":2,"session_id":999999999} | HTTP 400 | HTTP 400 · 1003 (Dữ liệu JSON gửi lên không đúng định dạng) | ✅ Đạt |

### G2-04 · Phiên không tồn tại

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Phiên không tồn tại | POST /games/prediction/approved-questions {"predicted_llm_count":1,"predicted_human_count":2,"session_id":999999999} | HTTP 404 | HTTP 404 · 2008 (SESSION_NOT_FOUND) | ✅ Đạt |

## Kiểm tra thủ công

- Đoán đúng thì cộng điểm: phải chờ giảng viên chốt phiên.
