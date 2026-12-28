/**
 * Test chi tiết các chức năng chính: mỗi test case là một tình huống nhập liệu (đúng, trống, sai kiểu, trùng...).
 *
 *   DN đăng nhập · DK đăng ký · BV bài viết · BL bình luận · DX đề xuất câu hỏi
 *
 * Chạy: npm run test:core. Chạy riêng một nhóm: TEST_ONLY=DN npm run test:core (không ghi đè báo cáo).
 * DN, BV, BL, DX chạy với backend thật; dữ liệu tạo ra có tiền tố [TEST] và tự xoá.
 * DK chạy với server giả lập (auth-mock-server.mjs), vì đăng ký là API của quản trị viên, nhóm không được cấp quyền.
 *
 * Kết quả: tests/reports/core-features-report.live.md
 */
import assert from 'node:assert/strict';
import { after } from 'node:test';
import { createAuthMockServer } from './auth-mock-server.mjs';
import { accepted, API, call, createSuite, env, rejected, show, signIn } from './helpers.mjs';

const { tc, onCleanup, cleanup, writeReport } = createSuite();
if (!API) throw new Error('Thiếu EXPO_PUBLIC_API_URL trong .env');
const A = await signIn('SV1', env.SV_1_USER, env.SV_1_PASS);
const B = await signIn('SV2', env.SV_2_USER, env.SV_2_PASS);
const need = () => (!A || !B ? 'Thiếu tài khoản SV1, SV2 trong .env' : undefined);
const RUN = Date.now().toString(36);
const NONE = 999999999; // ID chắc chắn không có
/** Test case một bước: `run` gọi API, `expected` là kết quả mong đợi ghi vào báo cáo. */
const one = (id, name, expected, run, skip = need) => tc(id, name, (step) => step(name, expected, run), skip);

// ═════════ DN: đăng nhập ═════════
const NOBODY = `khongcothat.${RUN}@example.com`;
const valid = { email: env.SV_1_USER, password: env.SV_1_PASS, device_id: 'test-live-sv1', platform: 'WEB', device_name: 'node-test' };
const login = (extra) => call('POST', '/auth/login', { body: { ...valid, ...extra } });
const without = (key) => { const body = { ...valid }; delete body[key]; return call('POST', '/auth/login', { body }); };

one('DN-01', 'Đúng email và mật khẩu', 'Thành công, có access token', async () => {
  const r = await login();
  accepted(r);
  assert.ok(r.data.access_token, 'Không có access token');
  return show(r);
});
one('DN-02', 'Đăng nhập xong gọi được API cần đăng nhập', 'Lấy được hồ sơ của mình', async () => {
  const me = await call('GET', '/users/me', { token: (await login()).data.access_token });
  accepted(me);
  assert.equal(Number(me.data.user_id), A.id);
});
one('DN-03', 'Phản hồi đăng nhập có đúng vai trò', 'STUDENT', async () => { const r = await login(); assert.equal(r.data.role, 'STUDENT'); return r.data.role; });
one('DN-04', 'Email trống', 'HTTP 400', async () => rejected(await login({ email: '' }), [400]));
one('DN-05', 'Mật khẩu trống', 'HTTP 400', async () => rejected(await login({ password: '' }), [400]));
one('DN-06', 'Email và mật khẩu đều trống', 'HTTP 400', async () => rejected(await login({ email: '', password: '' }), [400]));
one('DN-07', 'Email chỉ có khoảng trắng', 'HTTP 400', async () => rejected(await login({ email: '   ' }), [400]));
one('DN-08', 'Mật khẩu chỉ có khoảng trắng', 'HTTP 400', async () => rejected(await login({ email: NOBODY, password: '   ' }), [400]));
one('DN-09', 'Không gửi trường email', 'HTTP 400', async () => rejected(await without('email'), [400]));
one('DN-10', 'Không gửi trường mật khẩu', 'HTTP 400', async () => rejected(await without('password'), [400]));
one('DN-11', 'Không gửi mã thiết bị (device_id)', 'HTTP 400', async () => rejected(await without('device_id'), [400]));
one('DN-12', 'Email sai định dạng (thiếu @)', 'HTTP 400', async () => rejected(await login({ email: 'sinhvien.example.com' }), [400]));
one('DN-13', 'Email sai định dạng (thiếu tên miền)', 'HTTP 400', async () => rejected(await login({ email: 'sinhvien@' }), [400]));
one('DN-14', 'Email chưa có tài khoản', 'HTTP 400 hoặc 401', async () => rejected(await login({ email: NOBODY }), [400, 401]));
one('DN-15', 'Đúng email, sai mật khẩu', 'HTTP 400 hoặc 401', async () => rejected(await login({ password: 'SaiMatKhau999' }), [400, 401]));
one('DN-16', 'Mật khẩu đúng nhưng thừa một ký tự ở cuối', 'HTTP 400 hoặc 401', async () => rejected(await login({ password: `${valid.password}1` }), [400, 401]));
one('DN-17', 'Sai email và sai mật khẩu báo cùng một lỗi', 'Không để lộ email nào có tài khoản', async () => {
  const [x, y] = [await login({ email: NOBODY, password: 'SaiMatKhau999' }), await login({ password: 'SaiMatKhau999' })];
  rejected(x); rejected(y);
  assert.deepEqual([x.status, x.code, x.message], [y.status, y.code, y.message]);
  return `Cùng ${show(x)}`;
});
one('DN-18', "Chèn câu lệnh SQL vào email (' OR '1'='1)", 'Bị từ chối, không lỗi máy chủ', async () => rejected(await login({ email: "' OR '1'='1", password: "' OR '1'='1" }), [400, 401]));
one('DN-19', 'Mật khẩu dài 5000 ký tự', 'Bị từ chối, không lỗi máy chủ', async () => rejected(await login({ email: NOBODY, password: 'a'.repeat(5000) }), [400, 401, 413]));
one('DN-20', 'Nền tảng không hợp lệ (platform = NOKIA)', 'HTTP 400', async () => rejected(await login({ email: NOBODY, platform: 'NOKIA' }), [400]));

// ═════════ DK: đăng ký (server giả lập) ═════════
const mock = createAuthMockServer();
const MOCK = await mock.listen();
const account = { email: `moi.${RUN}@example.com`, password: 'Test1234a', role: 'STUDENT', device_id: 'test-dk' };
const post = async (path, body) => {
  const res = await fetch(MOCK + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const json = await res.json();
  return { status: res.status, code: String(json.code), data: json.data, message: json.message ?? '', ok: res.ok };
};
const register = (extra) => post('/auth/admin/register', { ...account, ...extra });
const other = { email: `khac.${RUN}@example.com` };
const none = () => undefined;
one('DK-01', 'Đăng ký với thông tin hợp lệ', 'Thành công', async () => accepted(await register()), none);
one('DK-02', 'Email đã tồn tại', 'HTTP 409', async () => rejected(await register(), [409]), none);
one('DK-03', 'Email đã tồn tại nhưng viết hoa', 'HTTP 409', async () => rejected(await register({ email: account.email.toUpperCase() }), [409]), none);
one('DK-04', 'Email trống', 'HTTP 400', async () => rejected(await register({ email: '' }), [400]), none);
one('DK-05', 'Mật khẩu trống', 'HTTP 400', async () => rejected(await register({ ...other, password: '' }), [400]), none);
one('DK-06', 'Email sai định dạng', 'HTTP 400', async () => rejected(await register({ email: 'khong-phai-email' }), [400]), none);
one('DK-07', 'Mật khẩu 7 ký tự', 'HTTP 400', async () => rejected(await register({ ...other, password: 'Abc1234' }), [400]), none);
one('DK-08', 'Không chọn vai trò', 'HTTP 400', async () => rejected(await register({ ...other, role: undefined }), [400]), none);
one('DK-09', 'Vai trò không hợp lệ (ADMIN)', 'HTTP 400', async () => rejected(await register({ ...other, role: 'ADMIN' }), [400]), none);
one('DK-10', 'Đăng nhập khi chưa nhập mã xác thực', 'HTTP 403', async () => rejected(await post('/auth/login', { ...valid, email: account.email, password: account.password }), [403]), none);
one('DK-11', 'Nhập sai mã xác thực', 'HTTP 400', async () => rejected(await post('/auth/admin/verify', { email: account.email, verify_code: '000000', device_id: 'test-dk' }), [400]), none);
one('DK-12', 'Nhập đúng mã xác thực rồi đăng nhập', 'Thành công', async () => {
  accepted(await post('/auth/admin/verify', { email: account.email, verify_code: mock.getVerificationCode(account.email), device_id: 'test-dk' }));
  return accepted(await post('/auth/login', { ...valid, email: account.email, password: account.password }));
}, none);

// ═════════ BV: bài viết ═════════
const T = `[TEST] ${RUN}`;
const createPost = async (body, user = A) => {
  const r = await user.api('POST', '/posts', { visibility: 'PUBLIC', ...body });
  const id = r.data?.post_id;
  if (id) onCleanup(`Bài ${id}`, async () => { const d = await user.api('DELETE', `/posts/${id}`); assert.ok(d.ok || d.status === 404, show(d)); });
  return r;
};
const newPost = async (name) => { const r = await createPost({ content: `${T} ${name}` }); accepted(r); return r.data.post_id; };
const contentOf = async (id, user = A) => (await user.api('GET', `/posts/${id}`)).data?.content;

one('BV-01', 'Đăng bài chỉ có chữ', 'Thành công, nội dung đúng', async () => assert.equal(await contentOf(await newPost('chỉ chữ')), `${T} chỉ chữ`));
one('BV-02', 'Bài có tiếng Việt, xuống dòng và biểu tượng', 'Lưu nguyên vẹn', async () => {
  const content = `${T} Đề cương ôn tập\nChương 1: Ngữ nghĩa 📚`;
  const r = await createPost({ content });
  accepted(r);
  assert.equal(await contentOf(r.data.post_id), content);
});
one('BV-03', 'Bài trống, không chữ không ảnh', 'HTTP 400', async () => rejected(await createPost({ content: '' }), [400]));
one('BV-04', 'Bài chỉ có khoảng trắng', 'HTTP 400', async () => rejected(await createPost({ content: '     ' }), [400]));
one('BV-05', 'Không chọn chế độ hiển thị', 'HTTP 400', async () => rejected(await createPost({ content: T, visibility: undefined }), [400]));
one('BV-06', 'Chế độ hiển thị không hợp lệ', 'HTTP 400', async () => rejected(await createPost({ content: T, visibility: 'ABC' }), [400]));
one('BV-07', 'Chưa đăng nhập mà đăng bài', 'HTTP 401', async () => rejected(await call('POST', '/posts', { body: { content: T, visibility: 'PUBLIC' } }), [401]));
one('BV-08', 'Sinh viên đăng video bài giảng', 'HTTP 403 (chỉ giảng viên)', async () => rejected(await createPost({ content: T, post_type: 'LEARNING_VIDEO', subject_id: 1 }), [403]));
one('BV-09', 'Sửa nội dung bài của mình', 'Hiện nội dung mới', async () => {
  const id = await newPost('trước khi sửa');
  accepted(await A.api('PUT', `/posts/${id}`, { content: `${T} đã sửa`, visibility: 'PUBLIC' }));
  assert.equal(await contentOf(id), `${T} đã sửa`);
});
one('BV-10', 'Sửa bài thành nội dung trống', 'HTTP 400', async () => rejected(await A.api('PUT', `/posts/${await newPost('sửa thành trống')}`, { content: '', visibility: 'PUBLIC' }), [400]));
one('BV-11', 'Sửa bài của người khác', 'HTTP 403', async () => rejected(await B.api('PUT', `/posts/${await newPost('của SV1')}`, { content: T, visibility: 'PUBLIC' }), [403]));
one('BV-12', 'Xoá bài của người khác', 'HTTP 403', async () => rejected(await B.api('DELETE', `/posts/${await newPost('của SV1')}`), [403]));
one('BV-13', 'Xoá bài của mình rồi mở lại', 'HTTP 404', async () => {
  const id = await newPost('sẽ xoá');
  accepted(await A.api('DELETE', `/posts/${id}`));
  return rejected(await A.api('GET', `/posts/${id}`), [404]);
});
one('BV-14', 'Xem bài không tồn tại', 'HTTP 404', async () => rejected(await A.api('GET', `/posts/${NONE}`), [404]));

// ═════════ BL: bình luận ═════════
const comment = (post_id, body, user = A) => user.api('POST', '/comments', { target_type: 'POST', target_id: post_id, ...body });
const idOf = (r) => { accepted(r); return r.data.comment_id ?? r.data.id; };
const rows = (r) => { accepted(r); return Array.isArray(r.data) ? r.data : r.data.contents ?? r.data.items ?? []; };
const commentsOf = async (id, parent) => rows(await A.api('GET', `/comments?target_type=POST&target_id=${id}&limit=20${parent ? `&parent_comment_id=${parent}` : ''}`));

one('BL-01', 'SV2 bình luận bài của SV1', 'SV1 thấy bình luận', async () => {
  const post_id = await newPost('bình luận');
  const id = idOf(await comment(post_id, { content: `${T} hay quá` }, B));
  assert.ok((await commentsOf(post_id)).some((c) => c.comment_id === id), 'Không thấy bình luận');
});
one('BL-02', 'Trả lời một bình luận', 'Nằm trong phần trả lời của bình luận đó', async () => {
  const post_id = await newPost('trả lời');
  const parent = idOf(await comment(post_id, { content: `${T} gốc` }, B));
  const id = idOf(await comment(post_id, { content: `${T} trả lời`, parent_comment_id: parent }));
  assert.ok((await commentsOf(post_id, parent)).some((c) => c.comment_id === id), 'Không thấy câu trả lời');
});
one('BL-03', 'Bình luận trống', 'HTTP 400', async () => rejected(await comment(await newPost('trống'), { content: '' }), [400]));
one('BL-04', 'Bình luận chỉ có khoảng trắng', 'HTTP 400', async () => rejected(await comment(await newPost('khoảng trắng'), { content: '    ' }), [400]));
one('BL-05', 'Không gửi trường nội dung', 'HTTP 400', async () => rejected(await comment(await newPost('thiếu nội dung'), {}), [400]));
one('BL-06', 'Bình luận vào bài không tồn tại', 'HTTP 404', async () => rejected(await comment(NONE, { content: T }), [404]));
one('BL-07', 'Bình luận vào bài đã xoá', 'HTTP 404', async () => {
  const id = await newPost('đã xoá');
  accepted(await A.api('DELETE', `/posts/${id}`));
  return rejected(await comment(id, { content: T }), [404]);
});
one('BL-08', 'Trả lời bình luận không tồn tại', 'HTTP 404', async () => rejected(await comment(await newPost('cha sai'), { content: T, parent_comment_id: NONE }), [404]));
one('BL-09', 'Trả lời bình luận của bài khác', 'HTTP 400', async () => {
  const parent = idOf(await comment(await newPost('bài 1'), { content: T }));
  return rejected(await comment(await newPost('bài 2'), { content: T, parent_comment_id: parent }), [400]);
});
one('BL-10', 'Chưa đăng nhập mà bình luận', 'HTTP 401', async () => rejected(await call('POST', '/comments', { body: { target_type: 'POST', target_id: NONE, content: T } }), [401]));
one('BL-11', 'Xoá bình luận của mình', 'Không còn trong danh sách', async () => {
  const post_id = await newPost('xoá bình luận');
  const id = idOf(await comment(post_id, { content: `${T} sẽ xoá` }));
  accepted(await A.api('DELETE', `/comments/${id}`));
  assert.ok(!(await commentsOf(post_id)).some((c) => c.comment_id === id && c.content?.includes('sẽ xoá')), 'Vẫn còn');
});
one('BL-12', 'Xoá bình luận của người khác', 'HTTP 403', async () => {
  const id = idOf(await comment(await newPost('xoá của người khác'), { content: T }));
  return rejected(await B.api('DELETE', `/comments/${id}`), [403]);
});

// ═════════ DX: đề xuất câu hỏi ═════════
const options = (right = [0], n = 4) => [...'ABCDEFGH'].slice(0, n).map((key, i) => ({ key, text: `Đáp án ${key}`, is_correct: right.includes(i) }));
const question = (extra) => ({ content: `${T} Thẻ nào tạo liên kết?`, options: options(), explanation: 'Dữ liệu test', llm_generated: false, confidence: 3, ...extra });
const three = (extra) => [1, 2, 3].map(() => question(extra));
let classId;
const propose = async (extra, user = B) => {
  classId ??= (await B.api('GET', '/sessions/my-enrolled-course-classes')).data?.find((c) => c.can_propose)?.course_class_id;
  assert.ok(classId, 'SV2 không có lớp nào được đề xuất');
  const r = await user.api('POST', '/sessions/propose', { title: `${T} Phiên`, content: 'Dữ liệu test', course_class_id: classId, questions: three(), ...extra });
  const id = r.data?.session_id;
  if (id) onCleanup(`Phiên ${id}`, async () => { const d = await user.api('DELETE', `/sessions/my-submissions/${id}`); assert.ok(d.ok || d.status === 404, show(d)); });
  return r;
};
const newSession = async (extra) => { const r = await propose(extra); accepted(r); return `/sessions/my-submissions/${r.data.session_id}`; };
const refuse = (id, name, extra) => one(id, name, 'HTTP 400', async () => rejected(await propose(extra), [400]));

one('DX-01', 'Gửi phiên 3 câu hỏi hợp lệ', 'Thành công, trạng thái chờ duyệt', async () => assert.equal((await B.api('GET', await newSession())).data.status, 'PENDING'));
one('DX-02', 'Câu hỏi lưu đúng nội dung và đáp án đúng', 'Đáp án đúng là C', async () => {
  const q = (await B.api('GET', await newSession({ questions: three({ options: options([2]) }) }))).data.questions[0];
  assert.equal(q.content, `${T} Thẻ nào tạo liên kết?`);
  assert.deepEqual(q.options.filter((o) => o.is_correct).map((o) => o.key), ['C']);
});
one('DX-03', 'Khai báo câu do AI tạo và câu tự làm', 'Lưu đúng nguồn gốc từng câu', async () => {
  const path = await newSession({ questions: [question({ content: `${T} AI`, llm_generated: true }), question({ content: `${T} tự làm 1` }), question({ content: `${T} tự làm 2` })] });
  const qs = (await B.api('GET', path)).data.questions;
  const ai = (q) => q.llm_generated === true || q.source === 'LLM';
  assert.deepEqual(qs.filter(ai).map((q) => q.content), [`${T} AI`]);
});
refuse('DX-04', 'Tiêu đề trống', { title: '' });
refuse('DX-05', 'Tiêu đề chỉ có khoảng trắng', { title: '   ' });
refuse('DX-06', 'Không chọn lớp học phần', { course_class_id: undefined });
one('DX-07', 'Lớp học phần không tồn tại', 'Bị từ chối', async () => rejected(await propose({ course_class_id: NONE }), [400, 403, 404]));
refuse('DX-08', 'Phiên không có câu hỏi', { questions: [] });
refuse('DX-09', 'Phiên chỉ có 2 câu hỏi (tối thiểu 3)', { questions: three().slice(0, 2) });
refuse('DX-10', 'Nội dung câu hỏi trống', { questions: three({ content: '' }) });
refuse('DX-11', 'Câu hỏi không có đáp án nào', { questions: three({ options: [] }) });
refuse('DX-12', 'Câu hỏi chỉ có 1 đáp án', { questions: three({ options: options([0], 1) }) });
refuse('DX-13', 'Không đánh dấu đáp án đúng', { questions: three({ options: options([]) }) });
refuse('DX-14', 'Nội dung một đáp án bị trống', { questions: three({ options: options().map((o, i) => (i === 3 ? { ...o, text: '' } : o)) }) });
refuse('DX-15', 'Hai đáp án cùng ký tự A', { questions: three({ options: options().map((o, i) => (i === 1 ? { ...o, key: 'A' } : o)) }) });
refuse('DX-16', 'Mức tự tin lớn hơn 4', { questions: three({ confidence: 5 }) });
refuse('DX-17', 'Mức tự tin nhỏ hơn 0', { questions: three({ confidence: -1 }) });
refuse('DX-18', 'Không khai báo nguồn gốc (tự làm hay AI)', { questions: three({ llm_generated: undefined }) });
one('DX-19', 'Chưa đăng nhập mà đề xuất', 'HTTP 401', async () => rejected(await call('POST', '/sessions/propose', { body: { title: T, course_class_id: NONE, questions: three() } }), [401]));
one('DX-20', 'Sửa tiêu đề khi đang chờ duyệt', 'Hiện tiêu đề mới', async () => {
  const path = await newSession();
  accepted(await B.api('PUT', path, { title: `${T} tiêu đề mới` }));
  assert.equal((await B.api('GET', path)).data.title, `${T} tiêu đề mới`);
});
one('DX-21', 'Người khác xem phiên đang chờ duyệt', 'Bị từ chối', async () => rejected(await A.api('GET', await newSession()), [403, 404]));
one('DX-22', 'Người khác sửa phiên của mình', 'Bị từ chối', async () => rejected(await A.api('PUT', await newSession(), { title: T }), [403, 404]));
one('DX-23', 'Người khác xoá phiên của mình', 'Bị từ chối', async () => rejected(await A.api('DELETE', await newSession()), [403, 404]));
one('DX-24', 'Xoá phiên khi đang chờ duyệt', 'Không còn xem được', async () => {
  const path = await newSession();
  accepted(await B.api('DELETE', path));
  return rejected(await B.api('GET', path), [403, 404]);
});
one('DX-25', 'Câu hỏi chờ duyệt chưa có trong kho luyện tập', 'Không thấy', async () => {
  const id = Number((await newSession()).split('/').pop());
  assert.ok(!rows(await A.api('GET', '/sessions/practice-catalog?limit=50')).some((s) => Number(s.session_id) === id), 'Đã lộ ra kho luyện tập');
});

after(async () => {
  const problems = await cleanup();
  await mock.close?.();
  writeReport('core-features-report.live.md', {
    title: 'Kết quả test chi tiết các chức năng chính',
    info: ['Nhóm: DN đăng nhập · DK đăng ký · BV bài viết · BL bình luận · DX đề xuất câu hỏi',
      'DN, BV, BL, DX chạy với backend thật. DK chạy với server giả lập, vì đăng ký là API của quản trị viên'],
    problems,
  });
});
