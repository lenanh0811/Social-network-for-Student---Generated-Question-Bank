/**
 * Dùng chung cho các file trong test-scripts/: đăng nhập, khai báo test case, dọn dữ liệu, ghi báo cáo.
 *
 * Chạy một chức năng:  node --test test-scripts/login.test.mjs
 * Chạy tất cả:         npm run test:core
 * Báo cáo của mỗi file: test-scripts/reports/<tên>.md
 */
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { after } from 'node:test';
import { API, createSuite, env, show, signIn } from '../tests/helpers.mjs';

export { accepted, API, call, env, logCall, rejected, show } from '../tests/helpers.mjs';

export const RUN = Date.now().toString(36);
export const T = `[TEST] ${RUN}`; // mọi dữ liệu tạo ra đều bắt đầu bằng [TEST]
export const NONE = 999999999; // ID chắc chắn không có

/** SV1, SV2 là sinh viên; GV là giảng viên. Tài khoản lấy từ .env, thiếu thì trả null. */
export const student1 = () => signIn('SV1', env.SV_1_USER, env.SV_1_PASS);
export const student2 = () => signIn('SV2', env.SV_2_USER, env.SV_2_PASS);
export const lecturer = () => signIn('GV', env.GV_USER, env.GV_PASS);

/** Lấy danh sách trong phản hồi, dù backend đặt tên trường là gì. */
export const rows = (r) => {
  assert.ok(r.ok, show(r));
  return Array.isArray(r.data) ? r.data : r.data.contents ?? r.data.items ?? [];
};

/**
 * Tạo bộ test cho một chức năng.
 * `users`: các tài khoản cần có; thiếu tài khoản nào thì bỏ qua test, không tính là hỏng.
 */
export function feature(file, title, { users = [], info = [], notes = [], close } = {}) {
  if (!API) throw new Error('Thiếu EXPO_PUBLIC_API_URL trong .env');
  const suite = createSuite({ io: true });
  const missing = () => (users.some((u) => !u) ? 'Thiếu tài khoản trong .env' : undefined);
  after(async () => {
    const problems = await suite.cleanup();
    await close?.();
    mkdirSync(new URL('./reports/', import.meta.url), { recursive: true });
    suite.writeReport(`../../test-scripts/reports/${file}.md`, { title, info, notes, problems });
  });
  return {
    onCleanup: suite.onCleanup,
    /** Một test case: `run` gọi API, `expected` là kết quả mong đợi. `skip` trả về lý do nếu không chạy. */
    test: (id, name, expected, run, skip) => suite.tc(id, name, (step) => step(name, expected, run), () => missing() ?? skip?.()),
  };
}

/** Dự đoán đã gửi thì không rút lại được, nên chỉ gửi thật khi đặt TEST_GAMES=1. */
export const realGame = () => (env.TEST_GAMES === '1' ? undefined : 'Dự đoán gửi rồi không rút lại được, chỉ chạy khi đặt TEST_GAMES=1');

/** Công cụ tạo phiên đề xuất [TEST], tự xoá khi xong. */
export function sessionTools(user, onCleanup) {
  let classId;
  const options = (right = [0], n = 4) => [...'ABCDEFGH'].slice(0, n).map((key, i) => ({ key, text: `Đáp án ${key}`, is_correct: right.includes(i) }));
  const question = (extra) => ({ content: `${T} Thẻ nào tạo liên kết?`, options: options(), explanation: 'Dữ liệu test', llm_generated: false, confidence: 3, ...extra });
  const three = (extra) => [1, 2, 3].map(() => question(extra));
  const propose = async (extra) => {
    classId ??= (await user.api('GET', '/sessions/my-enrolled-course-classes')).data?.find((c) => c.can_propose)?.course_class_id;
    assert.ok(classId, 'Sinh viên không có lớp nào được đề xuất');
    const r = await user.api('POST', '/sessions/propose', { title: `${T} Phiên`, content: 'Dữ liệu test', course_class_id: classId, questions: three(), ...extra });
    const id = r.data?.session_id;
    if (id) onCleanup(`Phiên ${id}`, async () => { const d = await user.api('DELETE', `/sessions/my-submissions/${id}`); assert.ok(d.ok || d.status === 404, show(d)); });
    return r;
  };
  /** Tạo phiên và trả về đường dẫn API của phiên. */
  const newSession = async (extra) => { const r = await propose(extra); assert.ok(r.ok, show(r)); return `/sessions/my-submissions/${r.data.session_id}`; };
  return { options, question, three, propose, newSession };
}
/** Công cụ tạo bài viết [TEST], tự xoá khi xong. */
export function postTools(user, onCleanup) {
  const createPost = async (body) => {
    const r = await user.api('POST', '/posts', { visibility: 'PUBLIC', ...body });
    const id = r.data?.post_id;
    if (id) onCleanup(`Bài ${id}`, async () => { const d = await user.api('DELETE', `/posts/${id}`); assert.ok(d.ok || d.status === 404, show(d)); });
    return r;
  };
  const newPost = async (name) => { const r = await createPost({ content: `${T} ${name}` }); assert.ok(r.ok, show(r)); return r.data.post_id; };
  return { createPost, newPost };
}
