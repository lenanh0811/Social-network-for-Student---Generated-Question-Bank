# Kết quả test API Quan hệ & Báo cáo vi phạm

- Thời điểm chạy: 12:35:17 28/12/2026
- Môi trường: https://hieudv.id.vn/api/v1
- Tài khoản: A đã đăng nhập, B đã đăng nhập
- Tổng: **44** · Đạt: **42** · Lỗi: **0** · Bỏ qua: **2**

| Mã | Kịch bản | Endpoint | Kết quả mong đợi | Kết quả thực tế | Trạng thái | Thời gian |
|---|---|---|---|---|---|---|
| RL01 | Lấy danh sách bạn bè khi chưa đăng nhập | `GET /friendships` | 401 · 9998 | HTTP 401 · 9998 — Full authentication is required to access this resource | ✅ PASS | 118 ms |
| RL02 | Theo dõi khi chưa đăng nhập | `POST /follows/{id}` | 401 · 9998 | HTTP 401 · 9998 — Full authentication is required to access this resource | ✅ PASS | 142 ms |
| RL03 | Chặn khi chưa đăng nhập | `POST /blocks/{id}` | 401 · 9998 | HTTP 401 · 9998 — Full authentication is required to access this resource | ✅ PASS | 117 ms |
| RL04 | Báo cáo khi chưa đăng nhập | `POST /report` | 401 · 9998 | HTTP 401 · 9998 — Full authentication is required to access this resource | ✅ PASS | 139 ms |
| RL05 | Token giả mạo | `GET /blocks` | 401 · 9998 | HTTP 401 · 9998 — Full authentication is required to access this resource | ✅ PASS | 103 ms |
| RL06 | Danh sách bạn bè | `GET /friendships` | 200, items[] + total_friends | HTTP 200 · 1000; 1 mục, total_friends=1 | ✅ PASS | 187 ms |
| RL07 | Lời mời kết bạn đã nhận | `GET /friendships/requests/received` | 200, items[] + total_pending | HTTP 200 · 1000; 0 mục, total_pending=0 | ✅ PASS | 135 ms |
| RL08 | Lời mời kết bạn đã gửi | `GET /friendships/requests/sent` | 200, items[] + total_sent | HTTP 200 · 1000; 0 mục, total_sent=0 | ✅ PASS | 153 ms |
| RL09 | Người theo dõi tôi | `GET /follows/followers` | 200, items[] + total_followers | HTTP 200 · 1000; 1 mục, total_followers=1 | ✅ PASS | 142 ms |
| RL10 | Người tôi đang theo dõi | `GET /follows/following` | 200, items[] + total_following | HTTP 200 · 1000; 1 mục, total_following=1 | ✅ PASS | 131 ms |
| RL11 | Danh sách đã chặn | `GET /blocks` | 200, items[] + total_blocked | HTTP 200 · 1000; 0 mục, total_blocked=0 | ✅ PASS | 118 ms |
| RL12 | Thống kê quan hệ của chính mình | `GET /users/{id}/relationship-stats` | 200, counts + relationship_with_me | HTTP 200 · 1000; {"followers_count":1,"following_count":1,"friends_count":1} | ✅ PASS | 116 ms |
| RL13 | Thống kê quan hệ user không tồn tại | `GET /users/{id}/relationship-stats` | 404 USER_NOT_FOUND | HTTP 404 · 9995 — USER_NOT_FOUND | ✅ PASS | 114 ms |
| RL14 | Tự theo dõi chính mình | `POST /follows/{id}` | 400 CANNOT_INTERACT_WITH_SELF | HTTP 400 · 2304 — Không thể tự theo dõi chính mình | ✅ PASS | 119 ms |
| RL15 | Tự gửi lời mời cho chính mình | `POST /friendships/request` | 400 CANNOT_INTERACT_WITH_SELF | HTTP 400 · 2304 — Không thể gửi lời mời kết bạn cho chính mình | ✅ PASS | 140 ms |
| RL16 | Tự chặn chính mình | `POST /blocks/{id}` | 400 CANNOT_INTERACT_WITH_SELF | HTTP 400 · 2304 — Không thể tự chặn chính mình | ✅ PASS | 121 ms |
| RL17 | Gửi lời mời thiếu addressee_id | `POST /friendships/request` | 400 · 1002 | HTTP 400 · 1002 — Trường 'addresseeId' không hợp lệ (Vui lòng cung cấp ID ngườ | ✅ PASS | 192 ms |
| RL18 | Theo dõi user không tồn tại | `POST /follows/{id}` | 404 USER_NOT_FOUND | HTTP 404 · 9995 — USER_NOT_FOUND | ✅ PASS | 129 ms |
| RL19 | Chặn user không tồn tại | `POST /blocks/{id}` | 404 USER_NOT_FOUND | HTTP 404 · 9995 — USER_NOT_FOUND | ✅ PASS | 117 ms |
| RL20 | Chấp nhận lời mời không tồn tại | `POST /friendships/accept` | 404 RESOURCE_NOT_FOUND | HTTP 404 · 1012 — Không tìm thấy lời mời kết bạn | ✅ PASS | 128 ms |
| RL21 | A theo dõi B | `POST /follows/{id}` | 200, following=true, new_followers_count | HTTP 200 · 1000; followers của B = 2 | ✅ PASS | 426 ms |
| RL22 | B thấy A đang theo dõi mình (followed_by) | `GET /users/{id}/relationship-stats` | followed_by=true | followed_by=true | ✅ PASS | 115 ms |
| RL23 | A bỏ theo dõi B | `DELETE /follows/{id}` | 200, following=false | HTTP 200 · 1000 | ✅ PASS | 284 ms |
| RL24 | Bỏ theo dõi người chưa theo dõi | `DELETE /follows/{id}` | 404 RESOURCE_NOT_FOUND | HTTP 404 · 1012 — Chưa theo dõi người dùng này | ✅ PASS | 127 ms |
| RL25 | A gửi lời mời kết bạn cho B | `POST /friendships/request` | 200, status=PENDING | HTTP 200 · 1000; status=PENDING | ✅ PASS | 189 ms |
| RL26 | Gửi lại lời mời đang chờ | `POST /friendships/request` | 409 FRIEND_REQUEST_PENDING | HTTP 409 · 2302 — Bạn đã gửi lời mời kết bạn cho người này rồi | ✅ PASS | 112 ms |
| RL27 | Lời mời xuất hiện ở cả 2 phía | `GET /friendships/requests/sent · received` | A.sent có B, B.received có A, stats PENDING | OK | ✅ PASS | 481 ms |
| RL28 | B từ chối lời mời | `POST /friendships/decline` | 200; B.received không còn A | HTTP 200 · 1000 | ✅ PASS | 277 ms |
| RL29 | A mời lại, B chấp nhận | `POST /friendships/accept` | 200, status=ACCEPTED; 2 bên có nhau trong /friendships | HTTP 200 · 1000; status=ACCEPTED | ✅ PASS | 732 ms |
| RL30 | Gửi lời mời khi đã là bạn | `POST /friendships/request` | 409 ALREADY_FRIENDS | HTTP 409 · 2301 — Hai người đã là bạn bè của nhau | ✅ PASS | 123 ms |
| RL31 | Huỷ kết bạn | `DELETE /friendships/{friendId}` | 200; không còn trong /friendships | HTTP 200 · 1000 | ✅ PASS | 367 ms |
| RL32 | Huỷ kết bạn khi chưa là bạn | `DELETE /friendships/{friendId}` | 404 RESOURCE_NOT_FOUND | HTTP 404 · 1012 — Hai người chưa là bạn bè của nhau | ✅ PASS | 137 ms |
| RL33 | Hai người cùng mời nhau => tự thành bạn bè | `POST /friendships/request` | Lời mời thứ 2: 200, status=ACCEPTED | HTTP 200 · 1000; status=ACCEPTED | ✅ PASS | 715 ms |
| RL34 | Kết bạn khác vai trò (SV–GV) | `POST /friendships/request` | 403 ACTION_NOT_ALLOWED | Đặt REL_OTHER_ROLE_ID (user_id khác vai trò) | ⏭️ SKIP | 0 ms |
| RL35 | A chặn B => huỷ kết bạn và theo dõi 2 chiều | `POST /blocks/{id}` | 200, blocked=true; hết bạn bè & theo dõi | HTTP 200 · 1000; bạn bè & theo dõi đã bị huỷ | ✅ PASS | 1143 ms |
| RL36 | Chặn lại người đã chặn | `POST /blocks/{id}` | 409 ALREADY_BLOCKED | HTTP 409 · 2310 — Bạn đã chặn người dùng này rồi | ✅ PASS | 304 ms |
| RL37 | Người bị chặn theo dõi / mời kết bạn | `POST /follows/{id} · /friendships/request` | 403 USER_IS_BLOCKED | follow: HTTP 403 · 2305 — Không thể tương tác do mối quan hệ bị chặn; request: 403 | ✅ PASS | 346 ms |
| RL38 | Bỏ chặn | `DELETE /blocks/{id}` | 200, blocked=false | HTTP 200 · 1000 | ✅ PASS | 332 ms |
| RL39 | Bỏ chặn người chưa chặn | `DELETE /blocks/{id}` | 404 RESOURCE_NOT_FOUND | HTTP 404 · 1012 — Chưa chặn người dùng này | ✅ PASS | 145 ms |
| RL40 | Báo cáo thiếu violation_type | `POST /report` | 400 · 1002 | HTTP 400 · 1002 — Trường 'violationType' không hợp lệ (violation_type không đư | ✅ PASS | 146 ms |
| RL41 | Báo cáo với violation_type không hợp lệ | `POST /report` | 400 | HTTP 400 · 1003 — Dữ liệu JSON gửi lên không đúng định dạng | ✅ PASS | 182 ms |
| RL42 | Tự báo cáo chính mình | `POST /report` | 400 CANNOT_INTERACT_WITH_SELF | HTTP 400 · 2304 — CANNOT_INTERACT_WITH_SELF | ✅ PASS | 139 ms |
| RL43 | Báo cáo user không tồn tại | `POST /report` | 404 USER_NOT_FOUND | HTTP 404 · 2307 — Đối tượng báo cáo không khả dụng. | ✅ PASS | 205 ms |
| RL44 | Báo cáo người dùng hợp lệ | `POST /report` | 201, report_id, status=PENDING | Không gửi báo cáo thật (đặt REL_ALLOW_REPORT=1 để bật) | ⏭️ SKIP | 0 ms |
