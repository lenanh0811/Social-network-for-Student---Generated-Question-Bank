/** Đề xuất câu hỏi: /sessions/propose và /sessions/my-submissions */
import assert from 'node:assert/strict';
import { accepted, call, feature, NONE, rejected, rows, sessionTools, student1, student2, T } from './common.mjs';

const [A, B] = [await student1(), await student2()];
const { test, onCleanup } = feature('propose-question', 'Đề xuất câu hỏi', { users: [A, B] });
const { options, question, three, propose, newSession } = sessionTools(B, onCleanup);

const refuse = (id, name, extra) => test(id, name, 'HTTP 400', async () => rejected(await propose(extra), [400]));

test('DX-01', 'Gửi phiên 3 câu hỏi hợp lệ', 'Thành công, trạng thái chờ duyệt', async () => assert.equal((await B.api('GET', await newSession())).data.status, 'PENDING'));
test('DX-02', 'Câu hỏi lưu đúng nội dung và đáp án đúng', 'Đáp án đúng là C', async () => {
  const q = (await B.api('GET', await newSession({ questions: three({ options: options([2]) }) }))).data.questions[0];
  assert.equal(q.content, `${T} Thẻ nào tạo liên kết?`);
  assert.deepEqual(q.options.filter((o) => o.is_correct).map((o) => o.key), ['C']);
});
test('DX-03', 'Khai báo câu do AI tạo và câu tự làm', 'Lưu đúng nguồn gốc từng câu', async () => {
  const path = await newSession({ questions: [question({ content: `${T} AI`, llm_generated: true }), question({ content: `${T} tự làm 1` }), question({ content: `${T} tự làm 2` })] });
  const qs = (await B.api('GET', path)).data.questions;
  const ai = (q) => q.llm_generated === true || q.source === 'LLM';
  assert.deepEqual(qs.filter(ai).map((q) => q.content), [`${T} AI`]);
});
refuse('DX-04', 'Tiêu đề trống', { title: '' });
refuse('DX-05', 'Tiêu đề chỉ có khoảng trắng', { title: '   ' });
refuse('DX-06', 'Không chọn lớp học phần', { course_class_id: undefined });
test('DX-07', 'Lớp học phần không tồn tại', 'Bị từ chối', async () => rejected(await propose({ course_class_id: NONE }), [400, 403, 404]));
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
test('DX-19', 'Chưa đăng nhập mà đề xuất', 'HTTP 401', async () => rejected(await call('POST', '/sessions/propose', { body: { title: T, course_class_id: NONE, questions: three() } }), [401]));
test('DX-20', 'Sửa tiêu đề khi đang chờ duyệt', 'Hiện tiêu đề mới', async () => {
  const path = await newSession();
  accepted(await B.api('PUT', path, { title: `${T} tiêu đề mới` }));
  assert.equal((await B.api('GET', path)).data.title, `${T} tiêu đề mới`);
});
test('DX-21', 'Người khác xem phiên đang chờ duyệt', 'Bị từ chối', async () => rejected(await A.api('GET', await newSession()), [403, 404]));
test('DX-22', 'Người khác sửa phiên của mình', 'Bị từ chối', async () => rejected(await A.api('PUT', await newSession(), { title: T }), [403, 404]));
test('DX-23', 'Người khác xoá phiên của mình', 'Bị từ chối', async () => rejected(await A.api('DELETE', await newSession()), [403, 404]));
test('DX-24', 'Xoá phiên khi đang chờ duyệt', 'Không còn xem được', async () => {
  const path = await newSession();
  accepted(await B.api('DELETE', path));
  return rejected(await B.api('GET', path), [403, 404]);
});
test('DX-25', 'Câu hỏi chờ duyệt chưa có trong kho luyện tập', 'Không thấy', async () => {
  const id = Number((await newSession()).split('/').pop());
  assert.ok(!rows(await A.api('GET', '/sessions/practice-catalog?limit=50')).some((s) => Number(s.session_id) === id), 'Đã lộ ra kho luyện tập');
});
