/** Trò 4: đoán số câu trong ngân hàng của một môn khi hết kỳ. POST /games/prediction/bank-size */
import assert from 'node:assert/strict';
import { accepted, call, feature, NONE, realGame, rejected, student2 } from './common.mjs';

const B = await student2();
const { test } = feature('game4', 'Trò 4: đoán quy mô ngân hàng câu hỏi', { users: [B], notes: ['Thưởng 3 người đoán gần nhất: phải chờ hết học kỳ.'] });
const PATH = '/games/prediction/bank-size';
const guess = (body) => B.api('POST', PATH, body);

test('G4-01', 'Chưa đăng nhập mà dự đoán', 'HTTP 401', async () => rejected(await call('POST', PATH, { body: { subject_id: NONE, predicted_bank_size: 100 } }), [401]));
test('G4-02', 'Không chọn môn học', 'HTTP 400', async () => rejected(await guess({ predicted_bank_size: 100 }), [400]));
test('G4-03', 'Không nhập số dự đoán', 'HTTP 400', async () => rejected(await guess({ subject_id: NONE }), [400]));
test('G4-04', 'Nhập chữ thay cho số', 'HTTP 400', async () => rejected(await guess({ subject_id: NONE, predicted_bank_size: 'abc' }), [400]));
test('G4-05', 'Đoán số âm (tối thiểu 0)', 'HTTP 400', async () => rejected(await guess({ subject_id: NONE, predicted_bank_size: -1 }), [400]));
test('G4-06', 'Môn học không tồn tại', 'HTTP 404', async () => rejected(await guess({ subject_id: NONE, predicted_bank_size: 100 }), [404]));
test('G4-07', 'Đoán hợp lệ rồi đoán lại cùng môn', 'Lần đầu được nhận, lần sau HTTP 409', async () => {
  const history = (await B.api('GET', '/games/my-predictions?limit=50')).data.contents;
  const guessed = new Set(history.filter((p) => p.game_type === 'GAME_4_SUBJECT_BANK_SIZE').map((p) => p.target_id));
  const subject = (await B.api('GET', '/subjects')).data.find((s) => !guessed.has(s.subject_id));
  assert.ok(subject, 'SV2 đã đoán hết các môn');
  const body = { subject_id: subject.subject_id, predicted_bank_size: 100 };
  accepted(await guess(body));
  return rejected(await guess(body), [409]);
}, realGame);
