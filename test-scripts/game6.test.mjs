/** Trò 6: đoán câu nào do AI tạo, chỉ mở thứ Bảy. GET /games/prediction/active-session, POST /games/prediction/submit */
import assert from 'node:assert/strict';
import { accepted, call, feature, NONE, realGame, rejected, student2 } from './common.mjs';

const B = await student2();
const { test } = feature('game6', 'Trò 6: phân biệt câu do AI tạo', { users: [B] });
const PATH = '/games/prediction/submit';
const active = B && (await B.api('GET', '/games/prediction/active-session')).data;
const open = () => (active?.questions ? undefined : 'Trò 6 chỉ mở thứ Bảy, hiện chưa có phiên nào');
const submit = (body) => B.api('POST', PATH, body);

test('G6-01', 'Chưa đăng nhập mà xem phiên', 'HTTP 401', async () => rejected(await call('GET', '/games/prediction/active-session'), [401]));
test('G6-02', 'Chưa đăng nhập mà nộp', 'HTTP 401', async () => rejected(await call('POST', PATH, { body: { minigame_session_id: NONE, selected_llm_question_ids: [NONE] } }), [401]));
test('G6-03', 'Không gửi mã phiên', 'HTTP 400', async () => rejected(await submit({ selected_llm_question_ids: [NONE] }), [400]));
test('G6-04', 'Không gửi danh sách câu hỏi', 'HTTP 400', async () => rejected(await submit({ minigame_session_id: NONE }), [400]));
test('G6-05', 'Phiên không tồn tại', 'HTTP 404', async () => rejected(await submit({ minigame_session_id: NONE, selected_llm_question_ids: [NONE] }), [404]));
test('G6-06', 'Ngày không mở thì không trả câu hỏi nào', 'Không có phiên', async () => assert.ok(!active?.questions), () => (open() ? undefined : 'Hôm nay phiên đang mở'));
test('G6-07', 'Phiên đang mở có ít nhất 7 câu', 'Đủ câu, không lộ câu nào do AI tạo', async () => {
  assert.ok(active.questions.length >= 7, `Chỉ có ${active.questions.length} câu`);
  assert.ok(!/llm|"source"/i.test(JSON.stringify(active.questions.map((q) => Object.keys(q)))), 'Lộ nguồn gốc câu hỏi');
}, open);
test('G6-08', 'Nộp hợp lệ rồi nộp lại', 'Lần đầu được nhận, lần sau HTTP 400', async () => {
  const body = { minigame_session_id: active.session_id, selected_llm_question_ids: [active.questions[0].question_id] };
  accepted(await submit(body));
  return rejected(await submit(body), [400]);
}, () => open() ?? realGame());
