# Checklist yêu cầu của thầy

Cập nhật: 28/12/2026. Lấy từ slide đề bài, đối chiếu với code sau khi xong phần làm được của giai đoạn 6. Các việc cần làm nằm trong [plan.md](plan.md).

## 1. Cách đọc

| Ký hiệu | Nghĩa |
|---|---|
| ✅ | Code đã có và đúng đề |
| ⚠️ | Mới làm một phần, hoặc đang trái đề |
| 🧪 | Do backend hoặc lúc chạy thật quyết định, phải test mới biết |
| ❌ | Chưa có |

- **✅ chỉ nói về code.** Đọc code thấy có, chưa có nghĩa là đã chạy đúng với backend.
- **Đã thử thật:** ghi ngày khi đã dùng thử chức năng đó và thấy đúng, bằng test gọi thẳng `hieudv.id.vn` hoặc chạy app trên trình duyệt. Còn ☐ là chưa thử hoặc backend chưa đạt, không có nghĩa là chức năng bị lỗi.
- **Plan / Test:** số việc và mã test case trong plan.md. "Chưa có" nghĩa là plan.md chưa có việc này.

## 2. Tổng kết

| Nhóm | ✅ | ⚠️ | 🧪 | ❌ | Tổng | Đã thử thật |
|---|---|---|---|---|---|---|
| A. Tài khoản | 10 | 1 | 0 | 1 | 12 | 8 |
| B. Bài viết và bảng tin | 22 | 1 | 0 | 0 | 23 | 19 |
| C. Bình luận | 6 | 0 | 0 | 0 | 6 | 6 |
| D. Bạn bè, theo dõi, chặn | 10 | 0 | 0 | 0 | 10 | 9 |
| E. Nhắn tin và thông báo | 6 | 1 | 0 | 1 | 8 | 6 |
| F. Ngân hàng câu hỏi | 14 | 0 | 0 | 1 | 15 | 4 |
| G. Minigame | 7 | 1 | 0 | 0 | 8 | 1 |
| H. Yêu cầu chung của giao diện | 6 | 0 | 1 | 0 | 7 | 6 |
| I. Test script và hồ sơ nộp | 1 | 1 | 0 | 1 | 3 | 0 |
| **Tổng** | **82** | **5** | **1** | **4** | **92** | **59** |

Đã dùng thử và thấy đúng: **59/92**. Còn 23 mục đã có code (✅) nhưng chưa thử:

| Lý do chưa thử | Mục |
|---|---|
| Cần tài khoản giảng viên (việc 0.3) | B12, B15, F3, F4, F8–F15, G5, I1 |
| Thử thì thay đổi dữ liệu thật, không hoàn tác được: đổi mật khẩu, gửi báo cáo, gửi dự đoán minigame, mua vật phẩm | A4, A5, B20, D10, G1, G2, G4, G6, G8 |

Chưa có việc tương ứng trong plan.md: A12, B16. Chờ thầy trả lời: F6, G3 (mục 10 của plan.md).

## 3. Cập nhật sau mỗi giai đoạn

1. Tìm các dòng có số việc vừa xong ở cột Plan.
2. Đổi tình trạng, thay phần "còn thiếu" bằng link tới code mới.
3. Chạy thử hoặc chạy test với backend thật. Đúng thì ghi ✅ và ngày vào cột cuối; sai thì ghi rõ lỗi ở cột ghi chú.
4. Sửa lại bảng tổng kết. Số dòng trong link có thể lệch khi code thay đổi, nên kiểm tra lại link của file vừa sửa.

## 4. Checklist

### A. Tài khoản

| Mã | Yêu cầu | Slide | Tình trạng | Bằng chứng | Còn thiếu / ghi chú | Plan | Test | Đã thử thật |
|---|---|---|---|---|---|---|---|---|
| A1 | Đăng nhập bằng email trường | 23, 49 | ✅ | [màn đăng nhập](src/modules/auth-user/screens/login/index.tsx#L33)<br>[gọi API](src/modules/auth-user/api/client.ts#L252) | Đã thử API với 2 tài khoản sinh viên | – | AU-01 | ✅ 28/12 |
| A2 | Đăng xuất | 49 | ✅ | [nút đăng xuất](src/components/top-bar.tsx#L187)<br>[gọi API](src/modules/auth-user/api/client.ts#L304) | – | – | TC38 | ✅ 28/12 |
| A3 | Tự làm mới phiên đăng nhập | 49 | ✅ | [refreshSession](src/modules/auth-user/api/client.ts#L135) | – | – | TC17 | ✅ 28/12 |
| A4 | Đổi mật khẩu | 49 | ✅ | [màn đổi mật khẩu](src/modules/auth-user/screens/change-password/index.tsx#L33)<br>[gọi API](src/modules/auth-user/api/client.ts#L312) | – | – | – | ☐ |
| A5 | Mật khẩu không chứa ký tự đặc biệt | 23 | ✅ | [checkPassword](src/modules/auth-user/api/validate.ts#L8) | Chưa thử backend có nhận mật khẩu dạng này không, vì phải đổi mật khẩu thật | 3.8 | – | ☐ |
| A6 | Kiểm tra email bằng regex trước khi gửi | 35, 39 | ✅ | [EMAIL_RE](src/modules/auth-user/api/validate.ts#L2)<br>[dùng khi đăng nhập](src/modules/auth-user/screens/login/index.tsx#L27) | Đã thử 3 email sai: báo lỗi ngay, không gọi mạng | – | – | ✅ 28/12 |
| A7 | Không có tự đăng ký, giảng viên tạo tài khoản | 49, 70 | ✅ | [chỉ mở ở chế độ demo](src/modules/auth-user/api/client.ts#L283)<br>[chặn trang đăng ký](src/app/(auth)/register.tsx#L7) | Gõ thẳng `/register` cũng về trang đăng nhập | – | – | ✅ 28/12 |
| A8 | Màn đăng nhập không lưu nhiều tài khoản | 28 | ✅ | [danh sách tài khoản mẫu chỉ có ở chế độ demo](src/modules/auth-user/screens/login/index.tsx#L70) | Đã thử: đăng xuất xong, ô email trống và không hiện tài khoản cũ | – | – | ✅ 28/12 |
| A9 | Xem và đăng xuất từng thiết bị | 50 | ✅ | [màn thiết bị](src/modules/auth-user/screens/devices/index.tsx#L41)<br>[gọi API](src/modules/auth-user/api/client.ts#L348) | – | – | TC29, TC34, TC35 | ✅ 28/12 |
| A10 | Báo sớm khi tài khoản đăng nhập trên thiết bị khác | 26, 36 | ❌ | – | Mới có danh sách thiết bị, chưa có thông báo | 5.2 | – | ☐ |
| A11 | Người dùng không tự xoá tài khoản | 29 | ✅ | [màn sửa hồ sơ không còn mục xoá tài khoản](src/modules/auth-user/screens/edit-profile/index.tsx#L20) | App không có chức năng này, nhưng backend vẫn có API tự xoá | 1.6 | AC-01 | ✅ 28/12 |
| A12 | Mã hoá dữ liệu riêng tư | 35 | ⚠️ | [nơi lưu phiên đăng nhập](src/modules/auth-user/api/storage.web.ts#L7) | Phiên đăng nhập lưu trong `localStorage` của trình duyệt, chưa mã hoá | Chưa có | – | ☐ |

### B. Bài viết và bảng tin

| Mã | Yêu cầu | Slide | Tình trạng | Bằng chứng | Còn thiếu / ghi chú | Plan | Test | Đã thử thật |
|---|---|---|---|---|---|---|---|---|
| B1 | Đăng bài, tối đa 500 từ | 23 | ✅ | [kiểm tra số từ](src/modules/social-score/screens/create-post/index.tsx#L46)<br>[gọi API](src/modules/social-score/api/social-api.ts#L190) | App đã chặn; backend thì không: vẫn nhận bài 501 từ | – | PO-01, PO-02 | ✅ 28/12 |
| B2 | Tối đa 4 ảnh mỗi bài | 23, 27 | ✅ | [kiểm tra số ảnh](src/modules/social-score/components/media-upload.tsx#L52) | App đã chặn; backend thì không: vẫn nhận bài 5 ảnh | – | PO-03 | ✅ 28/12 |
| B3 | Ảnh tối đa 4 MB, không nhận ảnh động | 27 | ✅ | [giới hạn dung lượng](src/modules/social-score/api/social-api.ts#L33)<br>[chặn GIF](src/modules/social-score/api/social-api.ts#L400) | App đã chặn; backend thì không: vẫn nhận ảnh 4,5 MB và GIF | – | PO-03 | ✅ 28/12 |
| B4 | Sửa, xoá bài của mình | 27 | ✅ | [menu của chủ bài](src/modules/social-score/components/post-menu.tsx#L53)<br>[sửa](src/modules/social-score/api/social-api.ts#L212)<br>[xoá](src/modules/social-score/api/social-api.ts#L235) | – | – | PO-01 | ✅ 28/12 |
| B5 | Về trang phù hợp sau khi đăng, sửa, xoá | 27 | ✅ | [sau khi đăng](src/app/create.tsx#L5)<br>[sau khi sửa](src/modules/social-score/screens/post/index.tsx#L52)<br>[sau khi xoá](src/modules/social-score/screens/post-route/index.tsx#L31) | Đăng, sửa, xoá đều về đúng trang; bài vừa xoá ẩn khỏi danh sách ngay | – | – | ✅ 28/12 |
| B6 | Bài viết chỉ có chế độ công khai | 23 | ✅ | [luôn gửi PUBLIC](src/modules/social-score/api/social-api.ts#L202) | Backend vẫn nhận chế độ bạn bè, chỉ mình tôi. Sửa bài cũ thì giữ chế độ xem đang có, để không làm lộ bài riêng tư | 1.3 | PO-04 | ✅ 28/12 |
| B7 | Chỉ có một cảm xúc là "Thích" | 25 | ✅ | [nút Thích](src/modules/social-score/components/reaction-button.tsx#L8)<br>[thích, bỏ thích](src/modules/social-score/components/post-card.tsx#L41) | Backend vẫn nhận LOVE, WOW | 1.2 | RE-01 | ✅ 28/12 |
| B8 | Thấy số lượt thích, không xem được danh sách người thích | 26 | ✅ | [chỉ hiện số lượt](src/modules/social-score/components/post-card.tsx#L114) | Bấm vào số lượt thích không mở gì | – | – | ✅ 28/12 |
| B9 | Bài dài có "Xem thêm", mở rồi không thu lại | 28 | ✅ | [ExpandableText](src/modules/social-score/components/expandable-text.tsx#L12) | – | 3.3 | – | ✅ 28/12 |
| B10 | Xem ảnh toàn màn hình như Facebook | 27 | ✅ | [xem ảnh lớn](src/components/image-viewer.tsx#L10) | – | 3.2 | – | ✅ 28/12 |
| B11 | Ảnh hiển thị căn giữa | 28 | ✅ | [cắt ảnh quanh tâm](src/components/image-grid.tsx#L23) | – | – | – | ✅ 28/12 |
| B12 | Giảng viên đăng video bài giảng | 27, 56 | ✅ | [chọn loại bài video](src/modules/social-score/screens/create-post/index.tsx#L25)<br>[tải video theo phần](src/modules/social-score/components/media-upload.tsx#L71) | – | – | – | ☐ |
| B13 | Xem video trong bài | 27 | ✅ | [trình phát video](src/components/video-player.web.tsx#L5)<br>[trong bài viết](src/modules/social-score/components/post-card.tsx#L82) | Đã phát thử cả 5 video bằng Google Chrome | 3.1 | – | ✅ 28/12 |
| B14 | Trang danh sách video bài giảng | 56 | ✅ | [màn video](src/modules/social-score/screens/videos/index.tsx#L19) | Lọc được theo môn học | 3.9 | – | ✅ 28/12 |
| B15 | Ghi chú của giảng viên trên bài viết | 56 | ✅ | [hiện và sửa ghi chú](src/modules/social-score/components/lecturer-note.tsx#L12)<br>[gọi API](src/modules/social-score/api/social-api.ts#L243) | Đã thấy ghi chú thật trên bảng tin; chưa thử viết ghi chú vì chưa có tài khoản giảng viên | 3.10 | – | ☐ |
| B16 | Bảng tin ưu tiên bạn bè, rồi người khác, theo thời gian | 25 | ⚠️ | [getFeed](src/modules/social-score/api/social-api.ts#L131)<br>[test](tests/reports/requirements-report.live.md#L138) | Backend chưa đạt: không trả bài của người chưa kết bạn; bài bạn bè cũ nằm sau tin của người khác | Chưa có | FE-01 | ☐ |
| B17 | Kéo xuống để làm mới, kéo lên để tải thêm | 35 | ✅ | [nút làm mới](src/modules/social-score/screens/feed/index.tsx#L63)<br>[tự tải thêm](src/modules/social-score/screens/feed/index.tsx#L61) | Trên web làm mới bằng nút thay cho kéo xuống | 3.11 | – | ✅ 28/12 |
| B18 | Báo có bài mới trên bảng tin | 58 | ✅ | [kiểm tra bài mới](src/modules/social-score/screens/feed/index.tsx#L52) | Kiểm tra mỗi 60 giây | 3.12 | – | ✅ 28/12 |
| B19 | Lưu tạm bảng tin | 35 | ✅ | [đọc bản lưu](src/modules/social-score/screens/feed/index.tsx#L25)<br>[xoá khi đăng xuất](src/context/auth.tsx#L64) | Xoá khi đăng xuất | 3.7 | – | ✅ 28/12 |
| B20 | Báo cáo bài viết của người khác | 24 | ✅ | [mục báo cáo](src/modules/social-score/components/post-menu.tsx#L60)<br>[gọi API](src/modules/relationship-privacy/api/client.ts#L120)<br>[ở trang chi tiết](src/modules/social-score/screens/post/index.tsx#L83) | Đã mở được màn báo cáo, chưa gửi thử | 3.4 | – | ☐ |
| B21 | Tìm kiếm bài viết, người dùng; lịch sử tìm kiếm | 29, 58 | ✅ | [màn tìm kiếm](src/modules/social-score/screens/search/index.tsx#L65)<br>[từ khoá đã lưu](src/modules/social-score/components/search-box.tsx#L63) | Đã thử đủ 6 loại kết quả, lưu và xoá lịch sử tìm kiếm | – | SE-02 | ✅ 28/12 |
| B22 | Tìm đúng cả khi đảo thứ tự từ ("đội bóng Nam Việt đá") | 29 | ✅ | [search](src/modules/social-score/api/social-api.ts#L320)<br>[test](tests/reports/requirements-report.live.md#L147) | Backend trả đúng bài | – | SE-01 | ✅ 28/12 |
| B23 | Không có gắn thẻ người khác | 28 | ✅ | – | Tìm "mention", "gắn thẻ" trong `src/` không có kết quả; gõ @ không hiện gợi ý | – | – | ✅ 28/12 |

### C. Bình luận

| Mã | Yêu cầu | Slide | Tình trạng | Bằng chứng | Còn thiếu / ghi chú | Plan | Test | Đã thử thật |
|---|---|---|---|---|---|---|---|---|
| C1 | Viết bình luận, tối đa 500 từ | 23 | ✅ | [kiểm tra số từ](src/modules/social-score/components/inline-comments.tsx#L65)<br>[gọi API](src/modules/social-score/api/social-api.ts#L272) | App đã chặn; backend thì không: vẫn nhận bình luận 501 từ | – | CM-01 | ✅ 28/12 |
| C2 | Chỉ gồm chữ, link, biểu tượng cảm xúc | 26 | ✅ | [chỉ gửi nội dung chữ](src/modules/social-score/components/inline-comments.tsx#L71) | Link chưa bấm được, đề không bắt buộc | – | – | ✅ 28/12 |
| C3 | Không sửa được bình luận | 25 | ✅ | [menu chỉ có Xoá](src/modules/social-score/components/comment-bubble.tsx#L57) | App không có nút sửa, nhưng backend vẫn cho sửa | 1.5 | CM-03 | ✅ 28/12 |
| C4 | Chủ bài không xoá được bình luận của người khác | 25 | ✅ | [chỉ chủ bình luận thấy nút xoá](src/modules/social-score/components/inline-comments.tsx#L102) | – | – | CM-02 | ✅ 28/12 |
| C5 | Không thả cảm xúc vào bình luận | 26 | ✅ | [bình luận chỉ có nút xoá](src/modules/social-score/components/comment-bubble.tsx#L18) | – | – | RE-02 | ✅ 28/12 |
| C6 | Xem hết bình luận của bài | 23, 57 | ✅ | [bảng tin có tải thêm](src/modules/social-score/components/inline-comments.tsx#L48)<br>[trang chi tiết mở sẵn, tải thêm được](src/modules/social-score/components/inline-comments.tsx#L48) | – | 4.4 | – | ✅ 28/12 |

### D. Bạn bè, theo dõi, chặn

| Mã | Yêu cầu | Slide | Tình trạng | Bằng chứng | Còn thiếu / ghi chú | Plan | Test | Đã thử thật |
|---|---|---|---|---|---|---|---|---|
| D1 | Gửi, rút, nhận, từ chối lời mời kết bạn | 60 | ✅ | [gửi](src/modules/relationship-privacy/api/client.ts#L39)<br>[nhận](src/modules/relationship-privacy/api/client.ts#L44)<br>[từ chối](src/modules/relationship-privacy/api/client.ts#L48)<br>[màn Bạn bè](src/modules/relationship-privacy/screens/friends/index.tsx#L91) | – | – | FR-01 | ✅ 28/12 |
| D2 | Huỷ kết bạn | 60 | ✅ | [hộp xác nhận](src/modules/relationship-privacy/components/relationship-panel.tsx#L95) | – | – | FR-01 | ✅ 28/12 |
| D3 | Theo dõi, bỏ theo dõi, xem thống kê | 61 | ✅ | [theo dõi](src/modules/relationship-privacy/api/client.ts#L67)<br>[bỏ theo dõi](src/modules/relationship-privacy/api/client.ts#L72)<br>[thống kê](src/modules/relationship-privacy/api/client.ts#L107) | – | – | RL21–RL24 | ✅ 28/12 |
| D4 | Chặn, bỏ chặn, chặn lại bất cứ lúc nào | 24, 62 | ✅ | [nút chặn](src/modules/relationship-privacy/components/relationship-panel.tsx#L141)<br>[danh sách đã chặn](src/modules/relationship-privacy/screens/blocked-users/index.tsx#L25)<br>[gọi API](src/modules/relationship-privacy/api/client.ts#L94) | – | – | BL-04 | ✅ 28/12 |
| D5 | Chặn thì tự huỷ kết bạn | 24 | ✅ | [gọi API chặn](src/modules/relationship-privacy/api/client.ts#L94)<br>[test](tests/reports/requirements-report.live.md#L179) | Backend xử lý | – | BL-01 | ✅ 28/12 |
| D6 | Chặn thì không nhắn tin được cho nhau | 24 | ✅ | [mở chat](src/modules/messaging-notification/api/messages.ts#L33)<br>[test](tests/reports/requirements-report.live.md#L186) | Backend xử lý | – | BL-02 | ✅ 28/12 |
| D7 | Chặn thì không xem được trang cá nhân của nhau | 24 | ✅ | [màn trang cá nhân](src/modules/auth-user/screens/user-profile/index.tsx#L53)<br>[test](tests/reports/requirements-report.live.md#L186) | App tự ẩn ở cả hai phía; backend chưa đạt: vẫn trả hồ sơ | 3.13 | BL-02 | ✅ 28/12 |
| D8 | Người chặn không thấy bình luận, lượt thích cũ; dữ liệu không bị xoá | 24 | ✅ | [lọc bình luận](src/modules/social-score/components/inline-comments.tsx#L94)<br>[test](tests/reports/requirements-report.live.md#L197) | App tự ẩn bình luận; backend chưa đạt: vẫn trả về. Lượt thích chỉ hiện tổng số nên không lộ tên | 3.14 | BL-03 | ✅ 28/12 |
| D9 | Bảng tin không có bài của người đã chặn | 25 | ✅ | [getFeed](src/modules/social-score/api/social-api.ts#L131)<br>[test](tests/reports/requirements-report.live.md#L205) | Backend xử lý | – | BL-04 | ✅ 28/12 |
| D10 | Báo cáo người dùng | 62 | ✅ | [mục báo cáo](src/modules/relationship-privacy/components/relationship-panel.tsx#L144)<br>[gọi API](src/modules/relationship-privacy/api/client.ts#L120) | – | – | – | ☐ |

### E. Nhắn tin và thông báo

| Mã | Yêu cầu | Slide | Tình trạng | Bằng chứng | Còn thiếu / ghi chú | Plan | Test | Đã thử thật |
|---|---|---|---|---|---|---|---|---|
| E1 | Chat 1-1 theo thời gian thực | 32, 39, 64 | ✅ | [gửi tin](src/modules/messaging-notification/hooks/use-chat-socket.ts#L321)<br>[kênh nhận](src/modules/messaging-notification/api/realtime/stomp.config.ts#L17)<br>[mở chat](src/modules/messaging-notification/api/messages.ts#L33)<br>[báo tin mới](src/modules/messaging-notification/components/message-popup.tsx#L17) | Ở trang nào cũng có số tin chưa đọc, bảng đoạn chat (xem mà không thành đã đọc) và khung báo tin mới. Đóng web thì chưa báo được (E7) | – | CH-01 | ✅ 28/12 |
| E2 | Báo đang nhập | 39, 64 | ✅ | [hiện "đang nhập"](src/modules/messaging-notification/screens/message/index.tsx#L102)<br>[kênh gửi](src/modules/messaging-notification/api/realtime/stomp.config.ts#L16) | – | – | CH-01 | ✅ 28/12 |
| E3 | Báo đã đọc | 64 | ✅ | [sendRead](src/modules/messaging-notification/hooks/use-chat-socket.ts#L57)<br>[kênh gửi](src/modules/messaging-notification/api/realtime/stomp.config.ts#L15) | – | – | CH-01 | ✅ 28/12 |
| E4 | Không có chat nhóm | 25, 27 | ✅ | [lọc bỏ nhóm cũ](src/modules/messaging-notification/api/adapters.ts#L28)<br>[bỏ qua tin nhắn nhóm](src/modules/messaging-notification/hooks/use-chat-socket.ts#L138) | Backend vẫn có API tạo nhóm. Đã thử với tài khoản đang có nhóm: app không hiện nhóm | 1.4 | CH-02 | ✅ 28/12 |
| E5 | Danh sách thông báo, đánh dấu đã đọc | 65 | ✅ | [bảng thông báo](src/modules/messaging-notification/components/notification-popover.tsx#L26)<br>[đọc một](src/modules/messaging-notification/api/notifications.ts#L38)<br>[đọc tất cả](src/modules/messaging-notification/api/notifications.ts#L43) | Đã thử đọc một, đọc tất cả. Backend không tạo thông báo khi có người thích bài (NO-01) | – | NO-01 | ✅ 28/12 |
| E6 | Bật, tắt thông báo đẩy theo loại | 29, 65 | ✅ | [màn cài đặt](src/modules/auth-user/screens/push-settings/index.tsx#L51)<br>[gọi API](src/modules/auth-user/api/extra.ts#L151) | Lưu được lên backend; chỉ có tác dụng khi đã có thông báo đẩy (dòng dưới) | – | NO-02 | ✅ 28/12 |
| E7 | Nhận thông báo đẩy | 26, 32 | ❌ | – | Hàm [setPushToken](src/modules/auth-user/api/client.ts#L360) chưa được gọi | 5.1 | – | ☐ |
| E8 | Âm thanh: tắt, mặc định, giọng nói | 29 | ⚠️ | [bật/tắt âm thanh](src/modules/auth-user/screens/push-settings/index.tsx#L74) | Chưa có lựa chọn giọng nói | 5.3 | – | ☐ |

### F. Ngân hàng câu hỏi

| Mã | Yêu cầu | Slide | Tình trạng | Bằng chứng | Còn thiếu / ghi chú | Plan | Test | Đã thử thật |
|---|---|---|---|---|---|---|---|---|
| F1 | Sinh viên đề xuất câu hỏi | 30, 51 | ✅ | [form đề xuất](src/modules/exam-bank/screens/submission-form/index.tsx#L81)<br>[gọi API](src/modules/exam-bank/api/client.ts#L31) | Mỗi phiên cần ít nhất 3 câu, form báo trước khi thiếu | – | QB-01 | ✅ 28/12 |
| F2 | Khai báo câu tự làm hay do AI tạo | 30 | ✅ | [chọn nguồn gốc](src/modules/exam-bank/components/question-editor.tsx#L35)<br>[gửi lên](src/modules/exam-bank/api/adapters.ts#L102) | Backend lưu đúng nguồn của từng câu | – | – | ✅ 28/12 |
| F3 | Giảng viên không thấy nguồn gốc câu hỏi | 30 | ✅ | [màn duyệt không bật showSource](src/modules/exam-bank/screens/review-session/index.tsx#L113) | Cần kiểm tra backend cũng không trả về | – | QB-03 | ☐ |
| F4 | Sinh viên sửa, xoá phiên khi chưa duyệt | 51 | ✅ | [sửa](src/modules/exam-bank/screens/submission-form/index.tsx#L80)<br>[xoá](src/modules/exam-bank/screens/submission-detail/index.tsx#L26) | Đã thử sửa, xoá khi chờ duyệt. Chưa thử khi giảng viên đã mở phiên | – | QB-01, QB-04 | ☐ |
| F5 | Ảnh trong câu hỏi | 38 | ✅ | [chọn ảnh](src/modules/exam-bank/components/question-images.tsx#L14)<br>[gửi lên](src/modules/exam-bank/api/adapters.ts#L101) | Đã thử đề xuất, sửa, luyện tập. Chưa thử màn của giảng viên | 3.5 | – | ✅ 28/12 |
| F6 | Tải lên file câu hỏi .zip | 48 | ❌ | – | Chưa có trong app, chưa rõ có bắt buộc không, nên hỏi thầy | Hỏi thầy (câu 4) | – | ☐ |
| F7 | Luyện tập: trả lời, xem thống kê, đánh giá | 51 | ✅ | [trả lời](src/modules/exam-bank/screens/session-questions/index.tsx#L122)<br>[thống kê](src/modules/exam-bank/api/client.ts#L81)<br>[đánh giá](src/modules/exam-bank/screens/question-detail/index.tsx#L146) | Đã trả lời, xem thống kê và đánh giá trên câu hỏi thử | – | QB-08 | ✅ 28/12 |
| F8 | Giảng viên xem phiên chờ duyệt | 31, 52 | ✅ | [hàng chờ](src/modules/exam-bank/screens/review-queue/index.tsx#L21)<br>[gọi API](src/modules/exam-bank/api/client.ts#L103) | – | – | QB-05 | ☐ |
| F9 | Giảng viên duyệt, từ chối, chốt phiên | 31, 52 | ✅ | [duyệt](src/modules/exam-bank/screens/review-session/index.tsx#L82)<br>[từ chối](src/modules/exam-bank/screens/review-session/index.tsx#L68)<br>[chốt](src/modules/exam-bank/screens/review-session/index.tsx#L54) | – | – | QB-05 | ☐ |
| F10 | Giảng viên sửa câu hỏi | 31, 52 | ✅ | [màn sửa](src/modules/exam-bank/screens/question-edit/index.tsx#L39)<br>[gọi API](src/modules/exam-bank/api/client.ts#L130) | – | – | QB-05 | ☐ |
| F11 | Chat với AI để sửa câu hỏi | 31, 53 | ✅ | [gửi yêu cầu](src/modules/exam-bank/screens/question-ai/index.tsx#L61)<br>[áp dụng](src/modules/exam-bank/screens/question-ai/index.tsx#L76) | – | – | QB-06 | ☐ |
| F12 | Cảnh báo AI sai kiến thức (ảo giác) | 32, 38 | ✅ | [khung cảnh báo](src/modules/exam-bank/screens/question-ai/index.tsx#L111) | – | – | QB-06 | ☐ |
| F13 | Cảnh báo câu hỏi trùng | 32, 38 | ✅ | [bảng câu trùng](src/modules/exam-bank/screens/review-session/duplicate-panel.tsx#L21)<br>[đoạn trích](src/modules/exam-bank/api/adapters.ts#L214) | – | 1.1 | – | ☐ |
| F14 | Tạo đề ngẫu nhiên hoặc có chủ đích | 31, 55 | ✅ | [ngẫu nhiên / theo độ khó](src/modules/exam-bank/screens/exam-generate/index.tsx#L115)<br>[gọi API](src/modules/exam-bank/api/client.ts#L209) | – | – | QB-07 | ☐ |
| F15 | Xem lại, xuất đề và ngân hàng câu hỏi | 55 | ✅ | [xuất đề](src/modules/exam-bank/screens/exam-detail/index.tsx#L33)<br>[xuất ngân hàng](src/modules/exam-bank/screens/exams/index.tsx#L84) | – | – | – | ☐ |

### G. Minigame

| Mã | Yêu cầu | Slide | Tình trạng | Bằng chứng | Còn thiếu / ghi chú | Plan | Test | Đã thử thật |
|---|---|---|---|---|---|---|---|---|
| G1 | MG1: đoán số người tham gia | 30, 54 | ✅ | [Mg1](src/modules/exam-bank/screens/games/number-games.tsx#L38)<br>[gọi API](src/modules/exam-bank/api/client.ts#L166) | Luật ±5% do backend tính | – | GA-01 | ☐ |
| G2 | MG2: đoán số câu của mình được duyệt | 30, 54 | ✅ | [Mg2](src/modules/exam-bank/screens/games/number-games.tsx#L71)<br>[gọi API](src/modules/exam-bank/api/client.ts#L169) | – | – | GA-02 | ☐ |
| G3 | MG3: đoán mức độ yêu thích của bạn học với 10 câu trong phiên, đúng từ 50% thì +0,25 | 30 | ⚠️ | [Mg3](src/modules/exam-bank/screens/games/other-games.tsx#L27) | App dùng mức tự tin (0–4) lúc đề xuất, khác cách chơi trong đề. Nên hỏi thầy | Hỏi thầy (câu 5) | – | ☐ |
| G4 | MG4: đoán quy mô ngân hàng, lấy top 3 | 30, 54 | ✅ | [Mg4](src/modules/exam-bank/screens/games/number-games.tsx#L102)<br>[gọi API](src/modules/exam-bank/api/client.ts#L172) | Top 3 do backend tính | – | GA-02 | ☐ |
| G5 | MG5: báo câu lỗi, giảng viên xác nhận | 30 | ✅ | [báo lỗi](src/modules/exam-bank/components/report-question.tsx#L43)<br>[giảng viên xử lý](src/modules/exam-bank/screens/error-report-detail/index.tsx#L75) | – | – | GA-03 | ☐ |
| G6 | MG6: tìm câu do AI tạo, mỗi phiên một lần | 30, 54 | ✅ | [Mg6](src/modules/exam-bank/screens/games/other-games.tsx#L82)<br>[gọi API](src/modules/exam-bank/api/client.ts#L191) | Chỉ mở thứ Bảy | – | GA-04 | ☐ |
| G7 | Bảng xếp hạng, lịch sử dự đoán | 54 | ✅ | [xếp hạng](src/modules/exam-bank/screens/games/index.tsx#L187)<br>[lịch sử](src/modules/exam-bank/screens/games/index.tsx#L150) | Khớp với dữ liệu backend | – | GA-05 | ✅ 28/12 |
| G8 | Cửa hàng vật phẩm, trang bị (tuỳ chọn) | 66 | ✅ | [màn cửa hàng](src/modules/auth-user/screens/shop/index.tsx#L64)<br>[mua](src/modules/auth-user/api/extra.ts#L96)<br>[trang bị](src/modules/auth-user/api/extra.ts#L117) | – | – | – | ☐ |

### H. Yêu cầu chung của giao diện

| Mã | Yêu cầu | Slide | Tình trạng | Bằng chứng | Còn thiếu / ghi chú | Plan | Test | Đã thử thật |
|---|---|---|---|---|---|---|---|---|
| H1 | Màn chờ và báo lỗi, có nút thử lại | 35 | ✅ | [Loading](src/components/loading.tsx#L4)<br>[ErrorBox](src/components/error-box.tsx#L8) | Đã giả lập lỗi mạng ở 5 trang: có báo lỗi, bấm "Thử lại" là tải được | – | – | ✅ 28/12 |
| H2 | Kiểm tra dữ liệu nhập trước, rồi mới gọi mạng | 35, 36 | ✅ | [đăng nhập](src/modules/auth-user/screens/login/index.tsx#L27)<br>[đăng bài](src/modules/social-score/screens/create-post/index.tsx#L46) | Để trống khi đăng nhập, bài 501 từ: báo lỗi, không gọi mạng | – | – | ✅ 28/12 |
| H3 | Báo lỗi kết nối rõ ràng, thống nhất | 35, 36 | ✅ | [câu báo lỗi chung](src/api/http.ts#L38) | – | 3.6 | – | ✅ 28/12 |
| H4 | Báo sớm khi mất mạng | 36 | ✅ | [màn chat có báo](src/modules/messaging-notification/screens/message/index.tsx#L74)<br>[thanh báo mất mạng](src/components/network-banner.tsx#L8) | – | 3.6 | – | ✅ 28/12 |
| H5 | Hiệu ứng chuyển động như Facebook | 35 | ✅ | [hiệu ứng rê chuột](src/components/interaction.ts#L40)<br>[menu mờ dần](src/modules/social-score/components/post-menu.tsx#L74) | Đã rà các trang chính bằng script | – | – | ✅ 28/12 |
| H6 | Mã màu nằm trong một file duy nhất | 37 | ✅ | [theme.ts](src/theme.ts#L1) | Tìm mã màu trong `src/` chỉ còn `theme.ts` | 4.3 | – | ✅ 28/12 |
| H8 | Không bị treo, thoát đột ngột | 35 | 🧪 | – | Cần chạy thử tay toàn bộ app với backend thật | 6.2 | – | ☐ |

### I. Test script và hồ sơ nộp

| Mã | Yêu cầu | Slide | Tình trạng | Bằng chứng | Còn thiếu / ghi chú | Plan | Test | Đã thử thật |
|---|---|---|---|---|---|---|---|---|
| I1 | Test script kiểm tra backend | Lời thầy | ✅ | [theo yêu cầu của đề](tests/requirements.live.test.mjs#L215)<br>[giảng viên, minigame](tests/lecturer-cases.mjs#L30)<br>[tài khoản](tests/auth-api.test.mjs#L155)<br>[quan hệ](tests/relationship-api.test.mjs#L219)<br>[câu hỏi (giả lập)](tests/exam-bank-api.test.mjs#L43) | Đã viết đủ 37 test case. 9 test của giảng viên và minigame chưa chạy với backend thật (I2) | 2.1–2.3 | Bảng 4.2 | ☐ |
| I2 | Báo cáo kết quả test với backend thật | Lời thầy | ⚠️ | [theo yêu cầu: 12 đạt, 11 không đạt, 9 bỏ qua](tests/reports/requirements-report.live.md#L1)<br>[tài khoản: 28 đạt, 1 không đạt, 10 bỏ qua](tests/reports/auth-api-report.live.md#L1)<br>[quan hệ: 42 đạt, 2 bỏ qua](tests/reports/relationship-api-report.live.md#L1) | Chưa có kết quả cho giảng viên và minigame | 2.4 | – | ☐ |
| I3 | Báo cáo có phân công công việc và link GitHub | 18 | ❌ | – | README đã có link GitHub; bảng phân công còn trống | 0.5, 6.5 | – | ☐ |

## 5. Không làm

| Yêu cầu | Slide | Lý do |
|---|---|---|
| Trang Admin | 29 | Swagger ghi nhóm sinh viên không gọi API dành cho admin |
| Mọi phần dành cho điện thoại: demo trên điện thoại thật, chọn âm báo, nút đóng app, chụp ảnh trong app, biểu tượng cảm xúc bằng ký tự đặc biệt | 18, 26–28 | Chỉ dành cho lớp IT4788. Nhóm học IT4409 và làm web trên máy tính |
| Dung lượng file cài nhỏ | 37 | Nhóm làm web, không có file cài |
| Sửa bình luận | 57 | Đề mâu thuẫn, nhóm chọn theo slide 25 |
| Ảnh trong bình luận | 140 | Đề mâu thuẫn, nhóm theo slide 26 |
