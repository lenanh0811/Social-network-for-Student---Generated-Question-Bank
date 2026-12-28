/** Trò 1: đoán số sinh viên nộp câu hỏi ngày mai. POST /games/prediction/participants */
import assert from 'node:assert/strict';
import { accepted, call, feature, NONE, realGame, rejected, student1, student2 } from './common.mjs';

const [A, B] = [await student1(), await student2()];
const { test } = feature('game1', 'Trò 1: đoán số sinh viên tham gia', { users: [A, B], notes: ['Đoán lệch trong ±5% thì được điểm: phải chờ kết quả ngày hôm sau.'] });
const PATH = '/games/prediction/participants';
const guess = (body, user = B) => user.api('POST', PATH, body);
const classes = async (user) => { const r = await user.api('GET', '/games/prediction/game-1/classes'); accepted(r); return r.data; };
/** Lớp SV2 học mà SV1 không học. */
const onlyB = async () => { const a = new Set((await classes(A)).map((c) => c.course_class_id)); return (await classes(B)).find((c) => !a.has(c.course_class_id)); };

test('G1-01', 'Xem danh sách lớp để dự đoán', 'Có lớp, có trạng thái đã đoán hay chưa', async () => {
  const l = await classes(B);
  assert.ok(l.length && l.every((c) => typeof c.already_predicted === 'boolean'));
  return `${l.length} lớp`;
});
test('G1-02', 'Chưa đăng nhập mà dự đoán', 'HTTP 401', async () => rejected(await call('POST', PATH, { body: { course_class_id: NONE, predicted_count: 5 } }), [401]));
test('G1-03', 'Không nhập số dự đoán', 'HTTP 400', async () => rejected(await guess({ course_class_id: NONE }), [400]));
test('G1-04', 'Không chọn lớp', 'HTTP 400', async () => rejected(await guess({ predicted_count: 5 }), [400]));
test('G1-05', 'Nhập chữ thay cho số', 'HTTP 400', async () => rejected(await guess({ course_class_id: NONE, predicted_count: 'abc' }), [400]));
test('G1-06', 'Đoán 0 sinh viên (tối thiểu 1)', 'HTTP 400', async () => rejected(await guess({ course_class_id: NONE, predicted_count: 0 }), [400]));
test('G1-07', 'Đoán số âm', 'HTTP 400', async () => rejected(await guess({ course_class_id: NONE, predicted_count: -3 }), [400]));
test('G1-08', 'Lớp không tồn tại', 'HTTP 404', async () => rejected(await guess({ course_class_id: NONE, predicted_count: 5 }), [403, 404]));
test('G1-09', 'Đoán cho lớp mình không học', 'HTTP 403', async () => {
  const cls = await onlyB();
  assert.ok(cls, 'Không có lớp nào chỉ SV2 học');
  return rejected(await guess({ course_class_id: cls.course_class_id, predicted_count: 5 }, A), [403]);
});
test('G1-10', 'Đoán hợp lệ rồi đoán lại cùng lớp', 'Lần đầu được nhận, lần sau HTTP 409', async () => {
  const cls = (await classes(B)).find((c) => !c.already_predicted);
  assert.ok(cls, 'SV2 đã đoán hết các lớp hôm nay');
  const body = { course_class_id: cls.course_class_id, predicted_count: 5 };
  accepted(await guess(body));
  return rejected(await guess(body), [409]);
}, realGame);
