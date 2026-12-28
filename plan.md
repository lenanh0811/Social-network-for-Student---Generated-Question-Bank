# Kế hoạch hoàn thiện project

Cập nhật: 28/12/2026. Đọc cùng [QUY_UOC.md](QUY_UOC.md). Xong mỗi giai đoạn thì cập nhật checklist yêu cầu trong [features.md](features.md).

## 1. Phạm vi

Thầy yêu cầu nhóm làm hai phần, backend đã có sẵn:

1. **Frontend** gọi vào backend.
2. **Test script** kiểm tra backend có hợp lý, đúng đắn và thoả mãn yêu cầu hay không.

**Không làm trang Admin.** Swagger ghi rõ cho nhóm sinh viên: "Không gọi các API dành cho admin".

### Quyết định đã chốt

- Đề (mục 3) và backend khác nhau thì **frontend làm theo đề**, còn test script ghi lại điểm khác nhau đó.
- Không cho sửa bình luận và không cho người dùng tự xoá tài khoản, dù backend có API.
- Màu sắc chỉ khai báo trong `src/theme.ts`.

Nguyên tắc đầu tiên khác với câu "Backend là nguồn đúng, không phải slide" trong QUY_UOC.md, nên cần sửa câu đó (việc 1.7). Tên trường và định dạng dữ liệu vẫn theo Swagger.

### Thứ tự

| Giai đoạn | Nội dung | Ưu tiên |
|---|---|---|
| 0 | Chuẩn bị | Bắt buộc, làm trước |
| 1 | Sửa lỗi và bỏ phần trái đề | Bắt buộc |
| 2 | Test script | Bắt buộc |
| 3 | Bổ sung chức năng còn thiếu | Bắt buộc |
| 4 | Thống nhất giao diện và dọn code | Nên có |
| 5 | Thông báo đẩy và phần nâng cao | Nếu còn thời gian |
| 6 | Chuẩn bị bảo vệ | Bắt buộc |

Giai đoạn 2 có thể làm song song với giai đoạn 1 và 3.

## 2. Giai đoạn 0: Chuẩn bị

- [x] **0.1** Commit các thay đổi đang dở trên nhánh `ui/facebook-consistency` và gộp vào `main`.
- [x] **0.2** Hai tài khoản sinh viên trong `.env` đều đăng nhập được vào backend.
- [x] **0.3** Có tài khoản giảng viên (`GV_USER`, `GV_PASS`). Tài khoản này không phụ trách lớp 171146 của SV1, SV2, nên đã tạo lớp `TESTNHOM02` (IT4409) và thêm SV2 vào. Tài khoản dùng chung với nhóm khác: không mở, duyệt phiên của lớp khác.
- [x] **0.4** Dùng server `hieudv.id.vn` cho cả app, test, tài liệu và `vercel.json`.
- [ ] **0.5** Điền người phụ trách vào bảng ở mục 9.

## 3. Giai đoạn 1: Sửa lỗi và bỏ phần trái đề

- [x] **1.1 Cảnh báo trùng không hiện đoạn trích.** Đổi `matched_snipet` thành `matched_snippet` trong `src/modules/exam-bank/api/adapters.ts` và `tests/exam-bank-mock-server.mjs`.
  *Xong khi:* `npm run test:exam-bank` đạt 7/7 (hiện 3/7). Nếu còn lỗi khác thì sửa tiếp.
- [x] **1.2 Chỉ giữ "Thích".** Bỏ Yêu thích, Wow và bảng chọn cảm xúc trong `reaction-button.tsx`, `reaction-icon.tsx`; chỉnh phần tổng kết trong `post-card.tsx`.
  *Xong khi:* bấm để thích, bấm lại để bỏ; chỉ hiện tổng số lượt.
- [x] **1.3 Bài viết chỉ công khai.** Bỏ chọn đối tượng ở `create-post/index.tsx`, `post-menu.tsx`, `post-card.tsx`; xoá `audience-picker.tsx`. Bài mới luôn gửi `visibility: PUBLIC`; sửa bài cũ thì giữ chế độ xem đang có, để không làm lộ bài riêng tư.
- [x] **1.4 Bỏ chat nhóm.** Gỡ tạo nhóm, thành viên, lời mời trong `screens/message/index.tsx`, `group-dialogs.tsx`, `group-invitations.tsx`, `api/extra.ts`. `group-dialogs.tsx` có thể chứa cả phần dùng cho chat 1-1, cần kiểm tra trước khi xoá.
  *Xong khi:* chat 1-1 và kho chat ẩn vẫn chạy; hội thoại nhóm cũ không hiện trong danh sách.
- [x] **1.5 Không cho sửa bình luận.** Bỏ nút sửa ở `comment-bubble.tsx`, `inline-comments.tsx`, `comment-section.tsx` và hàm `updateComment`. Giữ nút xoá bình luận của mình.
- [x] **1.6 Không cho tự xoá tài khoản.** Bỏ `DeleteAccount` trong `edit-profile/index.tsx` và hàm `deleteMe`. Giữ `deletion-notice.tsx` để ai đã lỡ yêu cầu xoá vẫn huỷ được.
- [x] **1.7** Sửa câu nguyên tắc trong QUY_UOC.md theo mục 1.

## 4. Giai đoạn 2: Test script

Kết quả chạy với backend thật ngày 28/12:

| Bộ test | Đạt | Không đạt | Bỏ qua | Báo cáo |
|---|---|---|---|---|
| Theo yêu cầu của đề (bảng 4.2) | 12 | 11 | 9 | [requirements-report.live.md](tests/reports/requirements-report.live.md) |
| Tài khoản | 28 | 1 | 10 | [auth-api-report.live.md](tests/reports/auth-api-report.live.md) |
| Quan hệ | 42 | 0 | 2 | [relationship-api-report.live.md](tests/reports/relationship-api-report.live.md) |

- `npm run test:live`: chạy cả ba bộ với backend thật. Lệnh báo lỗi khi backend khác đề, đó là kết quả đúng.
- `npm run test:mock`: chạy với server giả lập (98/98 đạt).
- `TEST_ONLY=NO-01,QB-08 npm run test:requirements`: chỉ chạy vài test case, không ghi đè báo cáo.

Sau lần chạy đó, bộ "Theo yêu cầu của đề" có thêm 5 test case (NO-01, NO-02, SE-02, QB-08, GA-05). Đã chạy riêng ngày 28/12: 4 đạt, 1 không đạt (NO-01). Bảng trên sẽ cập nhật ở lần chạy đầy đủ tiếp theo.

Cả 37 test case đều đã viết xong. Chưa chạy được với backend thật:

- **QB-03, 04, 05, 07, GA-03:** đạt trên backend thật ngày 28/12, chạy bằng `TEST_LECTURER=1 npm run test:requirements`. Mỗi lần chạy để lại một phiên đã chốt và 3 đề thi `[TEST]`, không xoá được.
- **QB-06:** chưa có kết quả, vì dịch vụ AI của backend báo hết lượt (HTTP 503, mã 2101). Test ghi "Bỏ qua"; chạy lại khi dịch vụ có lượt: `TEST_LECTURER=1 TEST_ONLY=QB-06 npm run test:requirements`.
- **GA-01, GA-02, GA-04:** dự đoán không rút lại được, chạy bằng `TEST_GAMES=1 npm run test:requirements`. GA-04 chỉ chạy được thứ Bảy.

### 4.1 Hạ tầng

- [x] **2.1** Tạo `tests/helpers.mjs` dùng chung: đọc `.env`, đăng nhập, gọi API, ghi báo cáo.
- [x] **2.2** Thêm `GV_USER`, `GV_PASS`. Chưa có thì các test giảng viên ghi "Bỏ qua", không tính là đạt.
- [x] **2.3** Thêm lệnh `npm run test:live` chạy tất cả với backend thật và `npm run test:mock` chạy với server giả lập.
- [x] **2.4** Báo cáo gồm: mã, yêu cầu trong đề, các bước, mong đợi, thực tế, kết quả. Không ghi mật khẩu, token hay email vào báo cáo.

Quy tắc an toàn khi chạy với backend thật:

- Không gọi `/admin/*`, `/auth/admin/*` hay `DELETE /users/me`.
- Dữ liệu tạo ra có tiền tố `[TEST]` và được dọn sau khi chạy, nếu API cho phép.
- Khôi phục trạng thái đã đổi (kết bạn, chặn, mật khẩu).
- Dự đoán minigame thường chỉ gửi được một lần, nên chạy riêng và có chủ đích.

### 4.2 Test case theo yêu cầu

SV1, SV2: hai sinh viên. GV: giảng viên.

| Mã | Yêu cầu cần kiểm tra | Tài khoản |
|---|---|---|
| AU-01 | Đăng nhập đúng nhận token; sai mật khẩu, thiếu trường thì bị từ chối | SV1 |
| AU-02 | Không có token hoặc token giả thì trả 401 | Không cần |
| AC-01 | Người dùng không tự xoá được tài khoản (chỉ xem Swagger) | Không cần |
| PO-01 | Đăng, sửa, xoá bài của mình; không sửa hay xoá được bài người khác | SV1, SV2 |
| PO-02 | Bài 500 từ được nhận, 501 từ bị từ chối | SV1 |
| PO-03 | Bài 4 ảnh được nhận, 5 ảnh bị từ chối; từ chối ảnh trên 4 MB và ảnh động | SV1 |
| PO-04 | Bài chỉ có chế độ công khai | SV1 |
| CM-01 | Bình luận 500 từ được nhận, 501 từ bị từ chối | SV1 |
| CM-02 | Chủ bài không xoá được bình luận của người khác | SV1, SV2 |
| CM-03 | Không sửa được bình luận | SV1 |
| RE-01 | Thích, bỏ thích, đếm đúng số lượt; chỉ nhận LIKE | SV1, SV2 |
| RE-02 | Không thả cảm xúc vào bình luận | SV1 |
| FR-01 | Gửi, rút, nhận, từ chối lời mời; huỷ kết bạn; không tự kết bạn với mình | SV1, SV2 |
| BL-01 | Chặn thì tự huỷ kết bạn | SV1, SV2 |
| BL-02 | Chặn thì hai bên không nhắn tin và không xem được trang cá nhân của nhau | SV1, SV2 |
| BL-03 | Người chặn không thấy bình luận cũ của người bị chặn; bỏ chặn thì thấy lại | SV1, SV2 |
| BL-04 | Bảng tin không có bài của người bị chặn; bỏ chặn rồi chặn lại được ngay | SV1, SV2 |
| CH-01 | Tin nhắn 1-1 đến người nhận theo thời gian thực, có báo đang nhập và đã đọc | SV1, SV2 |
| CH-02 | Không có chat nhóm (chỉ xem Swagger) | Không cần |
| SE-01 | Tìm "đội bóng Nam Việt đá" ra bài "đội bóng Việt Nam đá" | SV1 |
| FE-01 | Bảng tin ưu tiên bạn bè, rồi đến người khác, theo thời gian | SV1, SV2 |
| SE-02 | Lưu và xoá được lịch sử tìm kiếm | SV1 |
| NO-01 | Có thông báo khi người khác bình luận, thích bài của mình; đánh dấu được đã đọc | SV1, SV2 |
| NO-02 | Bật, tắt được thông báo đẩy theo loại | SV1 |
| QB-01 | Sinh viên đề xuất, sửa, xoá phiên khi chưa được duyệt | SV2 |
| QB-02 | Sinh viên gọi API giảng viên thì trả 403 | SV2 |
| QB-03 | Phản hồi cho giảng viên không chứa nguồn gốc câu hỏi (tự làm hay AI) | SV2, GV |
| QB-04 | Giảng viên mở phiên thì sinh viên không sửa được nữa | SV2, GV |
| QB-05 | Duyệt, từ chối, chốt phiên; sinh viên thấy đúng kết quả và điểm | SV2, GV |
| QB-06 | Chat với AI để sửa câu hỏi, có kết quả kiểm định ảo giác | GV |
| QB-07 | Tạo đề ngẫu nhiên và theo độ khó, chỉ lấy câu đã duyệt | GV |
| QB-08 | Luyện tập: chưa trả lời thì không lộ đáp án; xem được thống kê và đánh giá | SV1 |
| GA-01 | MG1: đoán số sinh viên tham gia, mỗi lớp một lần | SV2 |
| GA-02 | MG2, MG4: gửi dự đoán, không gửi trùng | SV1, SV2 |
| GA-03 | MG5: báo câu lỗi; giảng viên xác nhận thì điểm hai bên thay đổi | SV1, SV2, GV |
| GA-04 | MG6: xem ít nhất 7 câu, mỗi phiên nộp một lần (chỉ mở thứ Bảy) | SV2 |
| GA-05 | Bảng xếp hạng đúng thứ tự, tìm được người, xem lại được dự đoán của mình | SV1 |

Luật tính điểm chỉ có kết quả sau này (±5% của MG1, +0,25 của MG3, top 3 của MG4) khó kiểm tra tự động. Ghi là "kiểm tra thủ công" trong báo cáo.

### 4.3 Các điểm backend khác đề

Giữ nguyên kết quả "Không đạt" trong báo cáo, không sửa test cho đạt.

| Test | Đề yêu cầu | Backend thật |
|---|---|---|
| BL-02 | Chặn thì không xem được trang cá nhân của nhau | Vẫn trả hồ sơ cho cả hai bên. Bài viết thì đã ẩn |
| BL-03 | Người chặn không thấy bình luận cũ của người bị chặn | Vẫn thấy |
| FE-01 | Bạn bè trước, rồi đến người khác | Không trả bài của người chưa kết bạn; bài bạn bè cũ nằm sau tin của người khác |
| PO-02, CM-01 | Tối đa 500 từ | Nhận 501 từ |
| PO-03 | Tối đa 4 ảnh, 4 MB, không ảnh động | Nhận 5 ảnh, ảnh 4,5 MB và GIF |
| PO-04 | Chỉ có chế độ công khai | Nhận `FRIENDS` và `ONLY_ME` |
| RE-01 | Chỉ có "Thích" | Nhận `LOVE` và `WOW` |
| NO-01 | Báo khi có người thích bài viết của bạn (slide 26) | Không có thông báo trong `GET /notifications`, Swagger cũng không có loại này. Chưa rõ có gửi qua thông báo đẩy không |
| CM-03 | Không sửa được bình luận | Sửa được. Đề cũng liệt kê API này ở mục 5, nên đề tự mâu thuẫn |
| AC-01 | Không tự xoá tài khoản | Swagger có `DELETE /users/me` (không gọi thử) |
| CH-02 | Không có chat nhóm | Swagger có `POST /conversations/group` (không gọi thử) |
| Kiểm tra tay | Swagger: `active` cho biết người đối thoại đang hoạt động | `GET /conversations/presence` trả `false` dù người đó đang kết nối chat |
| BV-03, BV-04, BV-10 | Không có trong đề | Nhận bài viết trống, bài chỉ có khoảng trắng, sửa bài thành trống |
| DX-12 đến DX-15 | Không có trong đề | Nhận câu hỏi chỉ có 1 đáp án, không có đáp án đúng, đáp án trống, hai đáp án cùng ký tự. Giao diện đã chặn đáp án trống |
| Chat | Tin đến theo thời gian thực | Khoảng một nửa số kết nối WebSocket được chấp nhận nhưng không nhận được sự kiện nào. Giao diện hỏi lại mỗi 4 giây để bù |
| TC23 | Không có trong đề | Gửi họ tên toàn khoảng trắng thì báo thành công, dù tên không đổi |

*Xong khi:* mọi dòng trong bảng 4.2 có kết quả Đạt, Không đạt, hoặc Bỏ qua kèm lý do.

## 5. Giai đoạn 3: Bổ sung chức năng còn thiếu

Đã thử trên trình duyệt với backend thật ngày 28/12, trừ các mục có ghi "Chưa thử".

- [x] **3.1 Phát video.** Dùng thẻ `<video>` có sẵn của trình duyệt nên không cần thêm thư viện.
  Đã phát thử cả 5 video trên backend bằng Google Chrome ngày 28/12: có hình, có tiếng, toàn màn hình được.
- [x] **3.2 Xem ảnh toàn màn hình.** Bấm vào ảnh để phóng to; chuyển ảnh bằng nút hoặc phím mũi tên, đóng bằng Esc.
- [x] **3.3 "Xem thêm" cho bài dài** (trên 400 ký tự hoặc 5 dòng). Mở ra rồi thì không thu lại được, đúng theo đề.
- [x] **3.4 Báo cáo bài ở trang chi tiết.** Có mục báo cáo với bài của người khác.
- [x] **3.5 Ảnh trong câu hỏi.** Sinh viên chọn tối đa 4 ảnh khi đề xuất; ảnh hiện ở màn chi tiết, luyện tập, duyệt, MG6. Giảng viên chỉ xem được ảnh khi sửa câu hỏi, vì API sửa không có trường ảnh.
  *Chưa thử:* các màn của giảng viên (0.3).
- [x] **3.6 Báo mất mạng.** Có thanh thông báo khi mất mạng, tự ẩn khi có lại. Lỗi kết nối dùng chung một câu tiếng Việt trong `src/api/http.ts`.
- [x] **3.7 Lưu tạm bảng tin.** Hiện dữ liệu lần trước ngay khi mở, rồi tải bản mới ở nền. Xoá khi đăng xuất.
- [x] **3.8 Mật khẩu không có ký tự đặc biệt.** App chỉ nhận chữ không dấu và số, từ 8 ký tự.
  *Chưa thử:* backend có nhận mật khẩu dạng này không, vì phải đổi mật khẩu thật.
- [x] **3.9 Trang video bài giảng.** Màn `/videos`, lọc theo môn học.
- [x] **3.10 Ghi chú của giảng viên trên bài viết.** Có chỗ hiện ghi chú và chỗ nhập cho giảng viên phụ trách.
  *Chưa thử:* lưu thật bằng tài khoản giảng viên (0.3). Mới thử với phản hồi giả lập.
- [x] **3.11 Làm mới và tải thêm ở bảng tin.** Cuộn gần cuối thì tự tải thêm. Trên web dùng nút "Làm mới".
- [x] **3.12 Báo có bài mới.** Kiểm tra mỗi 60 giây, hiện nút "Có N bài viết mới" ở đầu bảng tin.
- [x] **3.13 Ẩn trang cá nhân khi đã chặn nhau.** Backend vẫn trả hồ sơ (BL-02) nên app tự ẩn ở cả hai phía. Chỉ người chặn thấy nút "Bỏ chặn".
- [x] **3.14 Ẩn bình luận của người mình đã chặn.** Backend vẫn trả về (BL-03) nên app tự ẩn; bỏ chặn thì hiện lại. Số đếm bình luận vẫn là số của backend.

## 6. Giai đoạn 4: Thống nhất giao diện và dọn code

- [x] **4.1 Xoá file cũ không còn dùng** trong `src/modules/social-score/`:
  - `screens/`: `FeedScreen.tsx`, `CreatePostScreen.tsx`, `SearchScreen.tsx`, `PostScreen.tsx`, `PostRouteScreen.tsx`
  - `components/`: `PostCard.tsx`, `CommentSection.tsx`, `MediaUpload.tsx`

  Cẩn thận khi xoá: các file đang dùng có tên gần giống (`post-card.tsx`, `comment-section.tsx`, `media-upload.tsx`).
- [x] **4.2 Gỡ `axios`** khỏi `package.json`.
- [x] **4.3 Đưa màu về `src/theme.ts`.** Không còn mã màu nào nằm ngoài file này. Tên đặt theo công dụng (`onPrimary`, `scrim`, `tint`…); màu môn học, trò chơi, huy hiệu, xếp hạng là các bảng riêng trong cùng file.
- [x] **4.4 Thống nhất thành phần.** Bảng tin và trang chi tiết dùng chung một phần bình luận (`inline-comments.tsx`); hai trang cá nhân dùng chung `user-post-list.tsx`. Màn chờ, báo lỗi, màn trống ở các trang chính dùng `Loading`, `ErrorBox`, `Empty`.
- [x] **4.5 Thống nhất chữ.** Viết "Xoá", "Huỷ", "Khoá", "Tuỳ" (dấu đặt ở nguyên âm cuối).
- [x] **4.6 Sửa lỗi lint.** Còn 0 lỗi, 0 cảnh báo.
- [x] **4.7 Thống nhất khung trang, cỡ chữ, bo góc** (làm bổ sung ngày 28/12, vì đợt đầu mới gom màu và thành phần).
  - 25 trang con trước đây có header riêng, nay dùng chung thanh trên cùng và cột trái. Trang mới khai báo ở `src/components/sections.ts`.
  - Chữ dùng `Text` ở `src/components/text.tsx`, cỡ lấy từ `font` trong `theme.ts` (lint báo lỗi nếu dùng `Text` của react-native).
  - Mọi chỗ bấm được đều có hiệu ứng khi rê chuột; nút biểu tượng trên thanh trên cùng hiện thêm nhãn tên.
  - Nút ôm vừa chữ; chỉ trải hết chiều ngang ở trang đăng nhập và hộp thoại.
  - Nút bấm, nút chọn, ô tìm kiếm bo tròn; ô nhập bo 8px; thẻ bo 12px (`radius` trong `theme.ts`).
  - Đang soạn đề xuất mà bấm sang trang khác thì app hỏi lại trước khi bỏ.
  - Hộp thoại, câu hỏi xác nhận và thông báo nhanh dùng chung `src/components/dialog.tsx` và `feedback.tsx`; không còn hộp thoại của trình duyệt (lint chặn `alert`, `confirm`).
  - Trang tin nhắn dùng cột trái giống các trang khác; ô tìm kiếm dùng chung `src/components/search-field.tsx`.
  - Nút lưu/gửi của biểu mẫu nằm ở chân trang; trạng thái trống nằm trong thẻ; nút lọc đang chọn có nền xanh rõ hơn.
  - Form đề xuất báo trước khi chưa đủ 3 câu hỏi, vì backend từ chối phiên ít hơn 3 câu.
  - *Còn lại:* xem các trang giảng viên với dữ liệu thật (cần tài khoản giảng viên, 0.3).

Sửa thêm trong lúc làm:

- Trang chi tiết bài viết chỉ tải 20 bình luận đầu; nay có "Xem thêm bình luận".
- Trang cá nhân chỉ hiện trang bài đầu tiên; nay có "Xem thêm bài viết".
- Ở bảng tin, gửi bình luận khi chưa mở danh sách thì các bình luận cũ bị che mất.
- Menu "…" của bài viết và bình luận mở ra ngoài màn hình khi nằm sát đáy.

*Xong khi:* `npx tsc --noEmit` và `npm run lint` không có lỗi; tìm mã màu trong `src/` chỉ còn `theme.ts`. Đã đạt ngày 28/12.

## 7. Giai đoạn 5: Thông báo đẩy và phần nâng cao

- [ ] **5.1 Thông báo đẩy.** Cần cấu hình Firebase khớp với backend, nên hỏi thầy trước. Backend nhận mã thiết bị ở `POST /devices/fid`; hàm `setPushToken` đã viết nhưng chưa được gọi.
- [ ] **5.2 Báo đăng nhập từ thiết bị khác.** Swagger chưa mô tả loại thông báo này. Hỏi thầy, hoặc tạm so sánh danh sách `GET /devices`.
- [ ] **5.3 Âm thanh thông báo:** tắt, mặc định, giọng nói. Swagger chỉ có bật/tắt nên lựa chọn giọng nói phải lưu trên máy.

## 8. Giai đoạn 6: Chuẩn bị bảo vệ

- [x] **6.1** Chạy lại `npm run test:live` ngày 28/12: kết quả giống lần trước (bảng ở mục 4). Có tài khoản giảng viên thì chạy lại lần nữa.
- [ ] **6.2** Tập demo theo [docs/kich-ban-demo.md](docs/kich-ban-demo.md).
  *Đã chạy thử tự động:* phần của SV1 và SV2 (kết bạn, bài viết, chat, chặn, luyện tập). *Còn lại:* phần giảng viên (0.3), và cả nhóm tập nói.
- [ ] **6.3** Chuẩn bị dữ liệu demo. Backend đã có sẵn video bài giảng và ít nhất 20 bộ câu hỏi để luyện tập. *Còn lại:* một phiên do nhóm đề xuất và giảng viên duyệt (0.3).
- [x] **6.4** Demo ở `http://localhost:3000` bằng `npm run dev`. Backend từ chối (403) tên miền Vercel chưa đăng ký.
- [ ] **6.5** README đã có cách chạy, cách test. *Còn lại:* nhóm điền tên vào bảng phân công (0.5).

Lỗi phát hiện khi tập demo, đã sửa:

- Trên trang cá nhân của người khác, menu "…" bị hàng tab đè lên nên không bấm được "Chặn".
- Khi một người thu hồi tin nhắn, người kia vẫn thấy tin cho tới khi tải lại trang.

Backend sẽ bỏ cách đăng nhập mà app đang dùng sau đợt bảo vệ. Không cần đổi bây giờ, nhưng nếu đăng nhập đột nhiên lỗi thì kiểm tra điểm này trước (banner đầu trang Swagger).

## 9. Phân công

| Phần | Việc | Người phụ trách |
|---|---|---|
| Phần dùng chung | 0.1, 1.7, 3.6, 4.2, 4.3 | |
| Tài khoản | 1.6, 3.8, 4.6, 5.2, 5.3 | |
| Mạng xã hội, quan hệ | 1.2, 1.3, 1.5, 3.1–3.4, 3.7, 3.9–3.14, 4.1, 4.4 | |
| Nhắn tin, thông báo | 1.4, 5.1 | |
| Ngân hàng câu hỏi | 1.1, 3.5 | |
| Test script | 2.1–2.4 và bảng 4.2 | |

Mỗi người đưa màu (4.3) và chữ (4.5) về chuẩn chung trong module của mình.

## 10. Câu cần hỏi thầy

1. Xin tài khoản giảng viên cho nhóm (0.3).
2. Test script nộp dạng code là đủ, hay cần thêm bảng test case (Excel/Word)?
3. Nhóm có cần làm thông báo đẩy không? Nếu có thì xin cấu hình Firebase.
4. Slide 48 có nhắc tải lên file câu hỏi `.zip`. Nhóm có phải làm không, và API nào nhận file này?
5. Minigame 3: đề yêu cầu đoán mức độ yêu thích của bạn học với 10 câu hỏi, còn app đang dùng mức tự tin lúc đề xuất. Nhóm làm theo cách nào?
6. `GET /conversations/presence` luôn trả `active: false` khi nhóm thử, dù người kia đang kết nối. Điều kiện nào thì được tính là đang hoạt động?
7. Nếu cần demo bằng link Vercel, xin thầy thêm tên miền của nhóm vào danh sách được phép.
