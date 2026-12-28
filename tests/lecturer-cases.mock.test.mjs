/**
 * Chạy các test case của giảng viên và minigame với server giả lập (npm run test:mock).
 * Mục đích: khi chưa có tài khoản giảng viên vẫn biết test gọi đúng Swagger và chạy hết các bước.
 * Kết quả ở đây KHÔNG phải kết quả của backend thật.
 */
import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { createExamBankMockServer, TOKENS } from './exam-bank-mock-server.mjs';
import { createLecturerCases } from './lecturer-cases.mjs';

const SWAGGER = process.env.SWAGGER_URL ?? 'https://hieudv.id.vn/api/v1/docs/openapi.json';
let spec;
try {
  const res = await fetch(SWAGGER);
  if (res.ok) spec = await res.json();
} catch { /* không có mạng */ }
const skip = !spec && `Không tải được Swagger từ ${SWAGGER}`;

let server;
const user = (token) => ({
  async api(method, path, body) {
    const res = await fetch(`${server.url}${path}`, {
      method, body: body && JSON.stringify(body),
      headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    });
    const json = await res.json();
    // Mock báo sai Swagger bằng [MOCK]: phải dừng ngay, không để nhầm với "bị từ chối" mà test mong đợi.
    if (json.message?.includes('[MOCK]')) throw Object.assign(new Error(json.message), { mock: true });
    return { status: res.status, code: json.code, data: json.data, message: json.message, ok: res.ok };
  },
});
const cases = createLecturerCases({
  A: user(TOKENS.other), B: user(TOKENS.student), GV: user(TOKENS.lecturer), text: (t) => `[TEST] ${t}`, onCleanup: () => {}, patience: 500,
});

before(async () => { if (spec) server = await createExamBankMockServer(spec).listen(); });
after(async () => { await server?.close(); });

for (const id of ['QB-03', 'QB-04', 'QB-06', 'QB-05', 'QB-07', 'GA-02', 'GA-03', 'GA-04']) {
  test(`${id} chạy hết các bước với server giả lập`, { skip }, async () => {
    const failed = [];
    let steps = 0;
    await cases[id](async (name, expected, run) => {
      steps += 1;
      try { await run(); } catch (e) { failed.push(`${name}: ${e.message.split('\n')[0]}`); }
    });
    assert.ok(steps > 0, 'Không có bước nào chạy');
    assert.deepEqual(failed, []);
  });
}
