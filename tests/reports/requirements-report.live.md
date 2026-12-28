# Kết quả kiểm tra backend theo yêu cầu của đề

- Thời điểm chạy: 12:36:44 28/12/2026
- Backend: https://hieudv.id.vn/api/v1
- Tài khoản: SV1, SV2
- Tổng: **32** · Đạt: **12** · Không đạt: **11** · Bỏ qua: **9**
- Dọn dữ liệu: xong

## Tóm tắt

| Mã | Yêu cầu trong đề | Kết quả | Ghi chú |
|---|---|---|---|
| AU-01 | Đăng nhập đúng thì nhận token, sai thì bị từ chối | ✅ Đạt |  |
| AU-02 | Chưa đăng nhập thì không dùng được API | ✅ Đạt |  |
| AC-01 | Người dùng không tự xoá được tài khoản | ❌ Không đạt | Tìm DELETE /users/me trong Swagger (không gọi thử) |
| PO-01 | Đăng, sửa, xoá bài của mình; không sửa, xoá được bài người khác | ✅ Đạt |  |
| PO-02 | Bài viết tối đa 500 từ | ❌ Không đạt | Đăng bài 501 từ |
| PO-03 | Tối đa 4 ảnh, mỗi ảnh tối đa 4 MB, không nhận ảnh động | ❌ Không đạt | Đăng bài 5 ảnh; Đăng ảnh 4.5 MB; Đăng ảnh động GIF |
| PO-04 | Bài viết chỉ có chế độ công khai | ❌ Không đạt | Đăng bài với visibility FRIENDS; Đăng bài với visibility ONLY_ME |
| CM-01 | Bình luận tối đa 500 từ | ❌ Không đạt | Bình luận 501 từ |
| CM-02 | Chủ bài viết không xoá được bình luận của người khác | ✅ Đạt |  |
| CM-03 | Chủ bình luận không sửa được bình luận | ❌ Không đạt | SV1 gọi PUT /comments/{id} với bình luận của mình |
| RE-01 | Thích, bỏ thích, đếm đúng; chỉ có một cảm xúc là thích | ❌ Không đạt | SV2 gửi cảm xúc LOVE; SV2 gửi cảm xúc WOW |
| RE-02 | Không bày tỏ cảm xúc cho bình luận được | ✅ Đạt |  |
| FE-01 | Bảng tin hiện bài của bạn bè trước, rồi đến người khác, theo thời gian | ❌ Không đạt | SV2 chưa là bạn, đăng bài công khai; SV1 đọc hết bảng tin; So thứ tự bài của bạn bè và người khác |
| SE-01 | Tìm "đội bóng Nam Việt đá" ra bài có "đội bóng Việt Nam đá" | ✅ Đạt |  |
| CH-01 | Chat 1-1 theo thời gian thực, có báo đang nhập và đã đọc | ✅ Đạt |  |
| CH-02 | Chưa cho phép lập nhóm nhiều người cùng chat | ❌ Không đạt | Tìm POST /conversations/group trong Swagger (không gọi thử) |
| FR-01 | Gửi, rút, từ chối, nhận lời mời kết bạn; huỷ kết bạn | ✅ Đạt |  |
| BL-01 | Chặn một người thì hết là bạn bè | ✅ Đạt |  |
| BL-02 | Chặn thì hai người không nhắn tin và không xem trang cá nhân của nhau | ❌ Không đạt | SV1 (người chặn) xem hồ sơ SV2; SV2 (người bị chặn) xem hồ sơ SV1 |
| BL-03 | Người chặn không thấy bình luận cũ của người bị chặn, nhưng bình luận không bị xoá | ❌ Không đạt | SV1 chặn SV2 rồi xem lại |
| BL-04 | Bảng tin không có bài của người bị chặn; bỏ chặn rồi chặn lại được ngay | ✅ Đạt |  |
| QB-01 | Sinh viên đề xuất, sửa, xoá phiên khi chưa được duyệt | ✅ Đạt |  |
| QB-02 | Sinh viên không dùng được chức năng của giảng viên | ✅ Đạt |  |
| QB-03 | Giảng viên không biết câu hỏi do sinh viên tự làm hay do AI | ⏭️ Bỏ qua | Chưa có tài khoản giảng viên (GV_USER, GV_PASS) |
| QB-04 | Giảng viên mở phiên thì sinh viên không sửa được nữa | ⏭️ Bỏ qua | Chưa có tài khoản giảng viên (GV_USER, GV_PASS) |
| QB-05 | Duyệt, từ chối, chốt phiên; sinh viên thấy đúng kết quả và điểm | ⏭️ Bỏ qua | Chưa có tài khoản giảng viên (GV_USER, GV_PASS) |
| QB-06 | Giảng viên chat với AI để sửa câu hỏi, có kiểm định ảo giác | ⏭️ Bỏ qua | Chưa có tài khoản giảng viên (GV_USER, GV_PASS) |
| QB-07 | Tạo đề ngẫu nhiên và theo độ khó, chỉ lấy câu đã duyệt | ⏭️ Bỏ qua | Chưa có tài khoản giảng viên (GV_USER, GV_PASS) |
| GA-01 | MG1: đoán số sinh viên tham gia, mỗi lớp một lần | ⏭️ Bỏ qua | Dự đoán không rút lại được, chỉ chạy khi đặt TEST_GAMES=1 |
| GA-02 | MG2, MG4: gửi dự đoán, không gửi trùng | ⏭️ Bỏ qua | Dự đoán không rút lại được; chưa viết test |
| GA-03 | MG5: báo câu lỗi, giảng viên xác nhận thì điểm hai bên thay đổi | ⏭️ Bỏ qua | Chưa có tài khoản giảng viên (GV_USER, GV_PASS) |
| GA-04 | MG6: mỗi phiên nộp một lần | ⏭️ Bỏ qua | Chỉ mở thứ Bảy, nộp rồi không rút lại được; chưa viết test |

## Chi tiết

### AU-01 · Đăng nhập đúng thì nhận token, sai thì bị từ chối

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Đăng nhập đúng email, mật khẩu | Nhận access token | HTTP 200 · 1000, có access token | ✅ Đạt |
| Đăng nhập sai mật khẩu | Bị từ chối | HTTP 400 · 9990 (Tài khoản hoặc mật khẩu không chính xác) | ✅ Đạt |
| Đăng nhập thiếu mật khẩu | Bị từ chối | HTTP 400 · 1002 (Trường 'password' không hợp lệ (MISSING_REQUIRED_PARAMETER)) | ✅ Đạt |

### AU-02 · Chưa đăng nhập thì không dùng được API

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Gọi GET /users/me không có token | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |
| Gọi GET /users/me với token giả | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |
| Đăng bài không có token | HTTP 401 | HTTP 401 · 9998 (Full authentication is required to access this resource) | ✅ Đạt |

### AC-01 · Người dùng không tự xoá được tài khoản

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Tìm DELETE /users/me trong Swagger (không gọi thử) | Không có API này | Swagger có DELETE /users/me | ❌ Không đạt |

### PO-01 · Đăng, sửa, xoá bài của mình; không sửa, xoá được bài người khác

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV2 xem bài của SV1 | Xem được | HTTP 200 · 1000 | ✅ Đạt |
| SV1 sửa bài | Nội dung đổi | Đúng như mong đợi | ✅ Đạt |
| SV2 sửa bài của SV1 | Bị từ chối | HTTP 403 · 1009 (Bạn không có quyền sửa bài viết này) | ✅ Đạt |
| SV2 xoá bài của SV1 | Bị từ chối | HTTP 403 · 1009 (Chỉ tác giả bài viết hoặc Admin mới có quyền xóa bài viết) | ✅ Đạt |
| SV1 xoá bài | Không xem được nữa | HTTP 404 · 2009 (POST_NOT_FOUND) | ✅ Đạt |

### PO-02 · Bài viết tối đa 500 từ

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Đăng bài 500 từ | Được nhận | HTTP 200 · 1000 | ✅ Đạt |
| Đăng bài 501 từ | Bị từ chối | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |

### PO-03 · Tối đa 4 ảnh, mỗi ảnh tối đa 4 MB, không nhận ảnh động

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Đăng bài 4 ảnh | Được nhận, đủ 4 ảnh | Đúng như mong đợi | ✅ Đạt |
| Đăng bài 5 ảnh | Bị từ chối | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |
| Đăng ảnh 4.5 MB | Bị từ chối | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |
| Đăng ảnh động GIF | Bị từ chối | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |

### PO-04 · Bài viết chỉ có chế độ công khai

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Đăng bài với visibility FRIENDS | Bị từ chối | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |
| Đăng bài với visibility ONLY_ME | Bị từ chối | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |

### CM-01 · Bình luận tối đa 500 từ

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Bình luận 500 từ | Được nhận | HTTP 200 · 1000 | ✅ Đạt |
| Bình luận 501 từ | Bị từ chối | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |

### CM-02 · Chủ bài viết không xoá được bình luận của người khác

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV1 (chủ bài) xoá bình luận của SV2 | Bị từ chối | HTTP 403 · 1009 (Bạn không có quyền xóa bình luận này) | ✅ Đạt |
| SV2 xoá bình luận của mình | Xoá được, không còn trong danh sách | Đúng như mong đợi | ✅ Đạt |

### CM-03 · Chủ bình luận không sửa được bình luận

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV1 gọi PUT /comments/{id} với bình luận của mình | Bị từ chối | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |

### RE-01 · Thích, bỏ thích, đếm đúng; chỉ có một cảm xúc là thích

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV1 và SV2 cùng thích | Số lượt thích là 2 | Đúng như mong đợi | ✅ Đạt |
| SV2 bấm thích lần nữa | Bỏ thích, còn 1 | Đúng như mong đợi | ✅ Đạt |
| SV2 gửi cảm xúc LOVE | Bị từ chối | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |
| SV2 gửi cảm xúc WOW | Bị từ chối | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |

### RE-02 · Không bày tỏ cảm xúc cho bình luận được

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Gửi LIKE vào bình luận | Bị từ chối | HTTP 400 · 1003 (Dữ liệu JSON gửi lên không đúng định dạng) | ✅ Đạt |

### FE-01 · Bảng tin hiện bài của bạn bè trước, rồi đến người khác, theo thời gian

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV2 chưa là bạn, đăng bài công khai; SV1 đọc hết bảng tin | Có bài của SV2 (ở phần sau) | Không thấy bài của người chưa kết bạn sau 20 giây | ❌ Không đạt |
| SV2 đăng bài, SV1 mở bảng tin | Có bài của SV2 | Bài của SV2 ở vị trí 1 trong 15 bài của người dùng | ✅ Đạt |
| So thứ tự bài của bạn bè và người khác | Mọi bài của bạn bè nằm trước | 1/4 bài của bạn bè nằm sau bài của người khác | ❌ Không đạt |
| So thời gian trong từng nhóm | Mới trước, cũ sau | Đúng như mong đợi | ✅ Đạt |

### SE-01 · Tìm "đội bóng Nam Việt đá" ra bài có "đội bóng Việt Nam đá"

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Tìm bằng từ khoá đảo thứ tự | Có bài vừa đăng | Thấy sau 0 giây | ✅ Đạt |

### CH-01 · Chat 1-1 theo thời gian thực, có báo đang nhập và đã đọc

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV1 gửi tin | SV2 nhận ngay qua WebSocket | Nhận sau 255 ms | ✅ Đạt |
| SV2 mở lịch sử chat | Có tin vừa gửi | Đúng như mong đợi | ✅ Đạt |
| SV1 báo đang nhập | SV2 nhận sự kiện | Đúng như mong đợi | ✅ Đạt |
| SV2 báo đã đọc | SV1 nhận sự kiện | Đúng như mong đợi | ✅ Đạt |

### CH-02 · Chưa cho phép lập nhóm nhiều người cùng chat

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| Tìm POST /conversations/group trong Swagger (không gọi thử) | Không có API này | Swagger có POST /conversations/group | ❌ Không đạt |

### FR-01 · Gửi, rút, từ chối, nhận lời mời kết bạn; huỷ kết bạn

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV1 tự kết bạn với mình | Bị từ chối | HTTP 400 · 2304 (Không thể gửi lời mời kết bạn cho chính mình) | ✅ Đạt |
| SV1 gửi lời mời | Lời mời đang chờ | Đúng như mong đợi | ✅ Đạt |
| SV1 rút lời mời | Hết lời mời | Đúng như mong đợi | ✅ Đạt |
| SV1 gửi lại, SV2 từ chối | Không thành bạn | Đúng như mong đợi | ✅ Đạt |
| SV1 gửi lại, SV2 nhận | Thành bạn cả hai phía | Đúng như mong đợi | ✅ Đạt |
| SV1 huỷ kết bạn | Hết là bạn cả hai phía | Đúng như mong đợi | ✅ Đạt |

### BL-01 · Chặn một người thì hết là bạn bè

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV1 chặn SV2 khi đang là bạn | Hết là bạn | Đúng như mong đợi | ✅ Đạt |
| SV1 bỏ chặn | Không tự thành bạn lại | Đúng như mong đợi | ✅ Đạt |

### BL-02 · Chặn thì hai người không nhắn tin và không xem trang cá nhân của nhau

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV1 (người chặn) xem hồ sơ SV2 | Bị từ chối | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |
| SV1 (người chặn) xem bài trên trang SV2 | Bị từ chối hoặc trống | HTTP 403 · 2305 (Không thể xem bài viết của người dùng này do quan hệ chặn) | ✅ Đạt |
| SV2 (người bị chặn) xem hồ sơ SV1 | Bị từ chối | Server chấp nhận: HTTP 200 · 1000 | ❌ Không đạt |
| SV2 (người bị chặn) xem bài trên trang SV1 | Bị từ chối hoặc trống | HTTP 403 · 2305 (Không thể xem bài viết của người dùng này do quan hệ chặn) | ✅ Đạt |
| SV1 nhắn cho SV2 | SV2 không nhận được | Đúng như mong đợi | ✅ Đạt |
| SV2 nhắn cho SV1 | SV1 không nhận được | Đúng như mong đợi | ✅ Đạt |

### BL-03 · Người chặn không thấy bình luận cũ của người bị chặn, nhưng bình luận không bị xoá

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV1 xem bình luận trước khi chặn | Thấy bình luận của SV2 | Đúng như mong đợi | ✅ Đạt |
| SV1 chặn SV2 rồi xem lại | Không thấy bình luận của SV2 | Vẫn thấy | ❌ Không đạt |
| SV1 bỏ chặn rồi xem lại | Thấy lại bình luận và lượt thích | Đúng như mong đợi | ✅ Đạt |

### BL-04 · Bảng tin không có bài của người bị chặn; bỏ chặn rồi chặn lại được ngay

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV1 mở bảng tin trước khi chặn | Có bài của SV2 | Đúng như mong đợi | ✅ Đạt |
| SV1 chặn SV2 rồi mở bảng tin | Không còn bài của SV2 | Đúng như mong đợi | ✅ Đạt |
| SV1 mở thẳng bài của SV2 | Bị từ chối | HTTP 403 · 2305 (Bạn không thể xem bài viết này) | ✅ Đạt |
| SV1 bỏ chặn rồi chặn lại ngay | Chặn được | HTTP 200 · 1000 | ✅ Đạt |

### QB-01 · Sinh viên đề xuất, sửa, xoá phiên khi chưa được duyệt

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV2 đề xuất phiên chỉ có 2 câu | Bị từ chối (tối thiểu 3 câu) | HTTP 400 · 1002 (Trường 'questions' không hợp lệ (Mỗi phiên đề xuất cần ít nhất 3 câu hỏi)) | ✅ Đạt |
| SV2 đề xuất phiên 3 câu | Phiên ở trạng thái chờ duyệt | Đúng như mong đợi | ✅ Đạt |
| SV1 xoá phiên của SV2 | Bị từ chối | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |
| SV2 sửa tiêu đề và câu hỏi | Nội dung đổi | Đúng như mong đợi | ✅ Đạt |
| SV2 xoá phiên | Không xem được nữa | HTTP 404 · 2008 (SESSION_NOT_FOUND) | ✅ Đạt |

### QB-02 · Sinh viên không dùng được chức năng của giảng viên

| Bước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|
| SV2 gọi GET /lecturer/sessions/reviewable | HTTP 403 | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |
| SV2 gọi GET /lecturer/exams/my-exams | HTTP 403 | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |
| SV2 gọi GET /lecturer/course-classes/my-classes | HTTP 403 | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |
| SV2 gọi GET /lecturer/questions/export | HTTP 403 | HTTP 403 · 1009 (ACCESS_DENIED) | ✅ Đạt |

## Kiểm tra thủ công

- MG1: đoán lệch trong khoảng ±5% thì được điểm. Phải chờ kết quả ngày hôm sau.
- MG3: cộng 0,25 điểm. Phải chờ giảng viên duyệt.
- MG4: thưởng 3 người đoán gần nhất. Phải chờ hết kỳ dự đoán.
- PO-03, bài 5 ảnh: slide 23 ghi "không giới hạn số ảnh", slide 27 ghi "tối đa 4 ảnh". Test theo slide 27.
- AC-01 và CH-02 chỉ xem Swagger, không gọi thử API.
- Ảnh tải lên ở PO-03 không có API xoá riêng; Swagger ghi server dọn ảnh khi xoá bài viết.
