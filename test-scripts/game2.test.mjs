/** Trò 2: tác giả đoán số câu AI và câu tự làm của mình được duyệt. POST /games/prediction/approved-questions */
import { accepted, call, feature, NONE, realGame, rejected, sessionTools, student1, student2 } from './common.mjs';

const [A, B] = [await student1(), await student2()];
const { test, onCleanup } = feature('game2', 'Trò 2: đoán số câu được duyệt', { users: [A, B], notes: ['Đoán đúng thì cộng điểm: phải chờ giảng viên chốt phiên.'] });
const { question, newSession } = sessionTools(B, onCleanup);
const PATH = '/games/prediction/approved-questions';
const guess = (body, user = B) => user.api('POST', PATH, { predicted_llm_count: 1, predicted_human_count: 2, ...body });
/** Phiên của SV2 có 1 câu AI và 2 câu tự làm. */
const session = async () => Number((await newSession({ questions: [question({ llm_generated: true }), question(), question()] })).split('/').pop());

test('G2-01', 'Chưa đăng nhập mà dự đoán', 'HTTP 401', async () => rejected(await call('POST', PATH, { body: { session_id: NONE, predicted_llm_count: 1, predicted_human_count: 1 } }), [401]));
test('G2-02', 'Không chọn phiên', 'HTTP 400', async () => rejected(await guess({ session_id: undefined }), [400]));
test('G2-03', 'Nhập chữ thay cho số', 'HTTP 400', async () => rejected(await guess({ session_id: NONE, predicted_llm_count: 'abc' }), [400]));
test('G2-04', 'Phiên không tồn tại', 'HTTP 404', async () => rejected(await guess({ session_id: NONE }), [404]));
test('G2-05', 'Đoán số âm', 'Bị từ chối', async () => rejected(await guess({ session_id: await session(), predicted_llm_count: -1 }), [400]), realGame);
test('G2-06', 'Đoán nhiều hơn số câu trong phiên', 'Bị từ chối', async () => rejected(await guess({ session_id: await session(), predicted_human_count: 99 }), [400]), realGame);
test('G2-07', 'Đoán phiên của người khác', 'Bị từ chối', async () => rejected(await guess({ session_id: await session() }, A), [403, 404]), realGame);
test('G2-08', 'Đoán hợp lệ rồi đoán lại cùng phiên', 'Lần đầu được nhận, lần sau HTTP 409', async () => {
  const session_id = await session();
  accepted(await guess({ session_id }));
  return rejected(await guess({ session_id }), [409]);
}, realGame);
