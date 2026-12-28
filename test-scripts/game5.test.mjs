/** Trò 5: báo câu hỏi bị lỗi. PUT /questions/{id}/report và /games/error-reports */
import assert from 'node:assert/strict';
import { accepted, call, feature, lecturer, NONE, rejected, rows, sessionTools, student1, student2 } from './common.mjs';

const [A, B, GV] = [await student1(), await student2(), await lecturer()];
const { test, onCleanup } = feature('game5', 'Trò 5: báo câu hỏi lỗi', {
  users: [A, B, GV],
  notes: ['Báo lỗi hợp lệ, giảng viên xác nhận, chủ câu hỏi bị trừ điểm: đã kiểm ở test GA-03 (tests/lecturer-cases.mjs), không lặp lại vì không xoá được phiếu.'],
});
const { newSession } = sessionTools(B, onCleanup);
const report = (id, description, user = A) => user.api('PUT', `/questions/${id}/report`, { description });
/** Câu hỏi [TEST] SV1 đã báo lỗi trước đây, dùng để thử nội dung sai mà không ảnh hưởng câu của người khác. */
const reported = async () => {
  const q = rows(await A.api('GET', '/games/error-reports/mine')).find((x) => x.content.startsWith('[TEST]'));
  assert.ok(q, 'Chưa có câu [TEST] nào đã báo lỗi, chạy GA-03 trước');
  return q.question_id;
};

test('G5-01', 'Chưa đăng nhập mà báo lỗi', 'HTTP 401', async () => rejected(await call('PUT', `/questions/${NONE}/report`, { body: { description: 'x' } }), [401]));
test('G5-02', 'Mô tả lỗi trống', 'HTTP 400', async () => rejected(await report(await reported(), ''), [400]));
test('G5-03', 'Mô tả chỉ có khoảng trắng', 'HTTP 400', async () => rejected(await report(await reported(), '    '), [400]));
test('G5-04', 'Mô tả dài 501 ký tự (tối đa 500)', 'HTTP 400', async () => rejected(await report(await reported(), '[TEST] '.padEnd(501, 'a')), [400]));
test('G5-05', 'Câu hỏi không tồn tại', 'HTTP 404', async () => rejected(await report(NONE, '[TEST]'), [404]));
test('G5-06', 'Báo lỗi câu hỏi chưa được duyệt', 'HTTP 403', async () => {
  const q = (await B.api('GET', await newSession())).data.questions[0];
  return rejected(await report(q.question_id, '[TEST]'), [403]);
});
test('G5-07', 'Xem các phiếu mình đã gửi', 'Có phiếu, biết đã xem xét hay chưa', async () => {
  const l = rows(await A.api('GET', '/games/error-reports/mine'));
  assert.ok(l.length && l.every((x) => typeof x.reviewed === 'boolean'));
  return `${l.length} phiếu`;
});
test('G5-08', 'Người khác không thấy phiếu của mình', 'Không có câu SV1 đã báo', async () => {
  const id = await reported();
  assert.ok(!rows(await B.api('GET', '/games/error-reports/mine')).some((x) => x.question_id === id), 'SV2 thấy phiếu của SV1');
});
test('G5-09', 'Sinh viên xem danh sách phiếu của giảng viên', 'HTTP 403', async () => rejected(await A.api('GET', '/games/error-reports'), [403]));
test('G5-10', 'Sinh viên tự xử lý phiếu', 'HTTP 403', async () => rejected(await A.api('POST', `/games/error-reports/${await reported()}/review`, { report_key: 'khong-co', confirmed: false }), [403]));
test('G5-11', 'Giảng viên xem số phiếu theo trạng thái', 'Có số phiếu chờ, xác nhận, bác bỏ', async () => {
  const r = await GV.api('GET', '/games/error-reports/counts');
  accepted(r);
  const { pending, confirmed, rejected: no } = r.data;
  assert.ok([pending, confirmed, no].every(Number.isInteger));
  return `${pending} chờ, ${confirmed} xác nhận, ${no} bác bỏ`;
});

// Phiếu "sai đáp án" SV1 đã gửi ở test GA-03 và giảng viên đã xác nhận.
test('G5-12', 'Xem lại phiếu báo câu hỏi có đáp án sai', 'Còn đúng nội dung đã báo, trạng thái đã xem xét', async () => {
  const id = await reported();
  const mine = rows(await A.api('GET', '/games/error-reports/mine')).filter((x) => x.question_id === id);
  assert.equal(mine.length, 1);
  assert.match(mine[0].description, /sai đáp án/i);
  assert.equal(mine[0].reviewed, true);
  return `"${mine[0].description}", đã xem xét`;
});
test('G5-13', 'Giảng viên mở phiếu báo sai đáp án', 'Thấy phiếu đã xác nhận, kèm các đáp án để đối chiếu', async () => {
  const r = await GV.api('GET', `/games/error-reports/${await reported()}`);
  accepted(r);
  const found = r.data.reports.find((x) => /sai đáp án/i.test(x.description));
  assert.ok(found, 'Không thấy phiếu');
  assert.equal(found.status, 'CONFIRMED');
  assert.ok(r.data.options.some((o) => o.is_correct), 'Không có đáp án để đối chiếu');
  return `Phiếu ${found.status}, có ${r.data.options.length} đáp án`;
});
test('G5-14', 'Báo lỗi tiếp câu đã được xác nhận là sai', 'HTTP 403 (câu đã ngừng nhận báo lỗi)', async () =>
  rejected(await report(await reported(), '[Sai đáp án] [TEST] Đáp án đúng phải là B'), [403]));
