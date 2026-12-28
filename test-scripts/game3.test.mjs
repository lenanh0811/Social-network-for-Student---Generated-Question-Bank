/**
 * Trò 3: tác giả tự chấm mức tự tin (0 đến 4) cho từng câu hỏi.
 * Không có API riêng: mức tự tin gửi kèm khi đề xuất câu hỏi (trường confidence).
 */
import assert from 'node:assert/strict';
import { feature, rejected, sessionTools, student2 } from './common.mjs';

const B = await student2();
const { test, onCleanup } = feature('game3', 'Trò 3: mức tự tin của tác giả', { users: [B], notes: ['Cộng 0,25 điểm: phải chờ giảng viên duyệt.'] });
const { question, three, propose, newSession } = sessionTools(B, onCleanup);
const saved = async (values) => {
  const path = await newSession({ questions: values.map((confidence) => question({ confidence })) });
  return (await B.api('GET', path)).data.questions.map((q) => q.confidence_score);
};

test('G3-01', 'Chọn mức thấp nhất 0 và cao nhất 4', 'Lưu đúng', async () => assert.deepEqual((await saved([0, 4, 4])).sort(), [0, 4, 4]));
test('G3-02', 'Mỗi câu một mức khác nhau (1, 2, 3)', 'Lưu đúng từng câu', async () => assert.deepEqual((await saved([1, 2, 3])).sort(), [1, 2, 3]));
test('G3-03', 'Mức tự tin 5 (tối đa 4)', 'HTTP 400', async () => rejected(await propose({ questions: three({ confidence: 5 }) }), [400]));
test('G3-04', 'Mức tự tin âm', 'HTTP 400', async () => rejected(await propose({ questions: three({ confidence: -1 }) }), [400]));
test('G3-05', 'Không chọn mức tự tin', 'HTTP 400', async () => rejected(await propose({ questions: three({ confidence: undefined }) }), [400]));
test('G3-06', 'Nhập chữ thay cho số', 'HTTP 400', async () => rejected(await propose({ questions: three({ confidence: 'cao' }) }), [400]));
