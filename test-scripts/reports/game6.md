# Trò 6: phân biệt câu do AI tạo

- Thời điểm chạy: 19:53:01 28/12/2026
- Backend: https://hieudv.id.vn/api/v1
- Tổng: **8** · Đạt: **6** · Không đạt: **0** · Bỏ qua: **2**
- Dọn dữ liệu: xong

## Tóm tắt

| Mã | Yêu cầu trong đề | Kết quả | Ghi chú |
|---|---|---|---|
| G6-01 | Chưa đăng nhập mà xem phiên | ✅ Đạt |  |
| G6-02 | Chưa đăng nhập mà nộp | ✅ Đạt |  |
| G6-03 | Không gửi mã phiên | ✅ Đạt |  |
| G6-04 | Không gửi danh sách câu hỏi | ✅ Đạt |  |
| G6-05 | Phiên không tồn tại | ✅ Đạt |  |
| G6-06 | Ngày không mở thì không trả câu hỏi nào | ✅ Đạt |  |
| G6-07 | Phiên đang mở có ít nhất 7 câu | ⏭️ Bỏ qua | Trò 6 chỉ mở thứ Bảy, hiện chưa có phiên nào |
| G6-08 | Nộp hợp lệ rồi nộp lại | ⏭️ Bỏ qua | Trò 6 chỉ mở thứ Bảy, hiện chưa có phiên nào |

## Chi tiết

### G6-01 · Chưa đăng nhập mà xem phiên

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Chưa đăng nhập mà xem phiên | GET /games/prediction/active-session | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |

### G6-02 · Chưa đăng nhập mà nộp

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Chưa đăng nhập mà nộp | POST /games/prediction/submit {"minigame_session_id":999999999,"selected_llm_question_ids":[999999999]} | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |

### G6-03 · Không gửi mã phiên

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không gửi mã phiên | POST /games/prediction/submit {"selected_llm_question_ids":[999999999]} | HTTP 400 | HTTP 400 · 1002 (Trường 'minigameSessionId' không hợp lệ (thiếu mã phiên game 6 (minigame_session_id))) | ✅ Đạt |

### G6-04 · Không gửi danh sách câu hỏi

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không gửi danh sách câu hỏi | POST /games/prediction/submit {"minigame_session_id":999999999} | HTTP 400 | HTTP 400 · 1002 (Trường 'selectedLlmQuestionIds' không hợp lệ (thiếu danh sách câu hỏi đã chọn)) | ✅ Đạt |

### G6-05 · Phiên không tồn tại

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Phiên không tồn tại | POST /games/prediction/submit {"minigame_session_id":999999999,"selected_llm_question_ids":[999999999]} | HTTP 404 | HTTP 404 · 1012 (RESOURCE_NOT_FOUND) | ✅ Đạt |

### G6-06 · Ngày không mở thì không trả câu hỏi nào

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Ngày không mở thì không trả câu hỏi nào |  | Không có phiên | Đúng như mong đợi | ✅ Đạt |
