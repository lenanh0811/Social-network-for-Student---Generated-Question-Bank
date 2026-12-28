# Trò 4: đoán quy mô ngân hàng câu hỏi

- Thời điểm chạy: 19:52:47 28/12/2026
- Backend: https://hieudv.id.vn/api/v1
- Tổng: **7** · Đạt: **6** · Không đạt: **0** · Bỏ qua: **1**
- Dọn dữ liệu: xong

## Tóm tắt

| Mã | Yêu cầu trong đề | Kết quả | Ghi chú |
|---|---|---|---|
| G4-01 | Chưa đăng nhập mà dự đoán | ✅ Đạt |  |
| G4-02 | Không chọn môn học | ✅ Đạt |  |
| G4-03 | Không nhập số dự đoán | ✅ Đạt |  |
| G4-04 | Nhập chữ thay cho số | ✅ Đạt |  |
| G4-05 | Đoán số âm (tối thiểu 0) | ✅ Đạt |  |
| G4-06 | Môn học không tồn tại | ✅ Đạt |  |
| G4-07 | Đoán hợp lệ rồi đoán lại cùng môn | ⏭️ Bỏ qua | Dự đoán gửi rồi không rút lại được, chỉ chạy khi đặt TEST_GAMES=1 |

## Chi tiết

### G4-01 · Chưa đăng nhập mà dự đoán

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Chưa đăng nhập mà dự đoán | POST /games/prediction/bank-size {"subject_id":999999999,"predicted_bank_size":100} | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |

### G4-02 · Không chọn môn học

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không chọn môn học | POST /games/prediction/bank-size {"predicted_bank_size":100} | HTTP 400 | HTTP 400 · 1002 (Trường 'subjectId' không hợp lệ (không được bỏ trống id môn học (subject_id))) | ✅ Đạt |

### G4-03 · Không nhập số dự đoán

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Không nhập số dự đoán | POST /games/prediction/bank-size {"subject_id":999999999} | HTTP 400 | HTTP 400 · 1002 (Trường 'predictedBankSize' không hợp lệ (không được bỏ trống số dự đoán)) | ✅ Đạt |

### G4-04 · Nhập chữ thay cho số

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Nhập chữ thay cho số | POST /games/prediction/bank-size {"subject_id":999999999,"predicted_bank_size":"abc"} | HTTP 400 | HTTP 400 · 1003 (Dữ liệu JSON gửi lên không đúng định dạng) | ✅ Đạt |

### G4-05 · Đoán số âm (tối thiểu 0)

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Đoán số âm (tối thiểu 0) | POST /games/prediction/bank-size {"subject_id":999999999,"predicted_bank_size":-1} | HTTP 400 | HTTP 400 · 1002 (Trường 'predictedBankSize' không hợp lệ (số dự đoán không hợp lệ)) | ✅ Đạt |

### G4-06 · Môn học không tồn tại

| Bước | Input | Output mong đợi | Output thực tế | Kết quả |
|---|---|---|---|---|
| Môn học không tồn tại | POST /games/prediction/bank-size {"subject_id":999999999,"predicted_bank_size":100} | HTTP 404 | HTTP 404 · 1012 (RESOURCE_NOT_FOUND) | ✅ Đạt |

## Kiểm tra thủ công

- Thưởng 3 người đoán gần nhất: phải chờ hết học kỳ.
