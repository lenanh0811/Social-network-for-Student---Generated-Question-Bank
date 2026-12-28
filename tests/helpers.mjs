/**
 * Dùng chung cho các test chạy với backend thật: đọc .env, đăng nhập, gọi API, ghi báo cáo.
 *
 * .env: EXPO_PUBLIC_API_URL, EXPO_PUBLIC_WS_URL, SV_1_USER, SV_1_PASS, SV_2_USER, SV_2_PASS,
 *       GV_USER, GV_PASS (tuỳ chọn, tài khoản giảng viên).
 */
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { test } from 'node:test';

/** Biến môi trường của shell được ưu tiên hơn .env. */
export function loadEnv() {
  let text = '';
  try { text = readFileSync(new URL('../.env', import.meta.url), 'utf8'); } catch { /* không có .env */ }
  const file = {};
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) file[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return { ...file, ...process.env };
}

export const env = loadEnv();
export const apiBase = (url = '') => {
  const base = url.replace(/\/+$/, '');
  return !base || base.endsWith('/api/v1') ? base : `${base}/api/v1`;
};
export const API = apiBase(env.EXPO_PUBLIC_API_URL);

// ───────── Gọi API ─────────
const SUCCESS = new Set(['0000', '1000', 'SUCCESS']);
/** Các API không bao giờ được gọi với tài khoản thật. */
const forbidden = (method, path) =>
  /^\/(auth\/)?admin(\/|$)/.test(path) || (method === 'DELETE' && /^\/users\/me(\/|\?|$)/.test(path));

/** Các lần gọi API của bước đang chạy, để ghi Input và Output thực tế vào báo cáo. */
const calls = [];
export const logCall = (method, path, body, result) => calls.push({ method, path, body, result });
const ACCOUNT = { SV_1_USER: '<email SV1>', SV_1_PASS: '<mật khẩu SV1>', SV_2_USER: '<email SV2>', SV_2_PASS: '<mật khẩu SV2>', GV_USER: '<email GV>', GV_PASS: '<mật khẩu GV>' };
/** Viết lại các lần gọi API cho dễ đọc; tài khoản thật được thay bằng tên gọi. */
const describeInput = () => calls.map(({ method, path, body }) => {
  const { device_name: _, ...shown } = body instanceof FormData ? { file: '(tệp)' } : body ?? {};
  let s = `${method} ${path}${body === undefined ? '' : ` ${JSON.stringify(shown)}`}`;
  for (const [key, label] of Object.entries(ACCOUNT)) if (env[key]) s = s.replaceAll(env[key], label);
  return s.length > 420 ? `${s.slice(0, 420)}… (dài ${s.length} ký tự)` : s;
}).join('  →  ');

export async function call(method, path, { token, body } = {}) {
  assert.ok(!forbidden(method, path), `Test không được gọi ${method} ${path}`);
  const isForm = body instanceof FormData;
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined || isForm ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(60_000),
  });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { /* không phải JSON */ }
  const code = json?.code === undefined ? undefined : String(json.code);
  const result = {
    status: res.status, code, data: json?.data ?? null, message: json?.message ?? '',
    ok: res.ok && (code === undefined || SUCCESS.has(code)),
  };
  logCall(method, path, body, result);
  return result;
}

export const show = (r) => `HTTP ${r.status}${r.code ? ` · ${r.code}` : ''}${!r.ok && r.message ? ` (${String(r.message).slice(0, 90)})` : ''}`;
export function accepted(r) {
  assert.ok(r.ok, show(r));
  return show(r);
}
/** Bị từ chối đúng nghĩa: lỗi 4xx. Lỗi 5xx là server hỏng, 429 là quá tải, đều không tính. */
export function rejected(r, statuses) {
  assert.ok(!r.ok, `Server chấp nhận: ${show(r)}`);
  assert.ok(statuses ? statuses.includes(r.status) : r.status >= 400 && r.status < 500 && r.status !== 429, show(r));
  return show(r);
}
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/** Gọi lại `fn` đến khi có giá trị, hoặc hết giờ thì trả undefined. */
export async function waitFor(fn, timeoutMs = 15_000, stepMs = 1000) {
  const end = Date.now() + timeoutMs;
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() > end) return undefined;
    await sleep(stepMs);
  }
}

/** Đăng nhập. Trả null nếu .env không có tài khoản này. */
export async function signIn(name, email, password) {
  if (!email || !password) return null;
  const deviceId = `test-live-${name.toLowerCase()}`;
  const r = await call('POST', '/auth/login', {
    body: { email, password, device_id: deviceId, platform: 'WEB', device_name: 'node-test' },
  });
  assert.ok(r.ok, `Đăng nhập ${name} lỗi: ${show(r)}`);
  const token = r.data.access_token;
  const me = await call('GET', '/users/me', { token });
  assert.ok(me.ok, `Lấy hồ sơ ${name} lỗi: ${show(me)}`);
  return {
    name, token, deviceId, id: Number(me.data.user_id), role: me.data.role,
    api: (method, path, body) => call(method, path, { token, body }),
  };
}

// ───────── Test case & báo cáo ─────────
/** Ném ra trong một test case khi thiếu điều kiện để chạy: ghi "Bỏ qua" kèm lý do, không tính là hỏng. */
export class Skip extends Error {}

/** Không để email, token hay mật khẩu lọt vào báo cáo. */
const secrets = Object.entries(env).filter(([k, v]) => /^(SV_\d+|GV)_(USER|PASS)$/.test(k) && v).map(([, v]) => v);
export const redact = (value) => {
  let s = String(value);
  for (const secret of secrets) s = s.replaceAll(secret, '***');
  return s.replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, '***').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '***');
};

const PASS = '✅ Đạt';
const FAIL = '❌ Không đạt';
const SKIP = '⏭️ Bỏ qua';

/**
 * Bộ test ghi báo cáo theo yêu cầu của đề. Mỗi case gồm nhiều bước: một bước hỏng thì case không đạt,
 * nhưng các bước sau vẫn chạy để thấy đủ các chỗ sai.
 */
/** `io`: in Input, Output mong đợi, Output thực tế của từng bước ra màn hình và báo cáo. */
export function createSuite({ io = false } = {}) {
  const cases = [];
  const cleanups = [];
  /** TEST_ONLY=QB-08,NO-01 hoặc cả nhóm TEST_ONLY=DN: chỉ chạy các test case đó và không ghi đè báo cáo đầy đủ. */
  const only = env.TEST_ONLY?.split(',').map((s) => s.trim());

  function tc(id, requirement, fn, skip) {
    if (only && !only.some((o) => id === o || id.startsWith(`${o}-`))) return;
    test(`${id} ${requirement}`, async (t) => {
      const row = { id, requirement, steps: [], result: PASS, reason: '' };
      cases.push(row);
      const reason = skip?.();
      if (reason) {
        Object.assign(row, { result: SKIP, reason });
        t.skip(reason);
        return;
      }
      const step = async (name, expected, run) => {
        const s = { name, expected, actual: '', result: PASS };
        row.steps.push(s);
        calls.length = 0;
        try {
          const value = await run();
          const last = calls.at(-1)?.result;
          s.actual = redact([io && last && value !== show(last) ? show(last) : '', value ?? 'Đúng như mong đợi'].filter(Boolean).join(' · '));
        } catch (e) {
          Object.assign(s, { actual: redact(e.message.split('\n')[0]), result: FAIL });
          row.result = FAIL;
        }
        if (io) {
          s.input = describeInput();
          console.log(`\n${id} ${name}\n   Input:            ${s.input}\n   Output mong đợi:  ${expected}\n   Output thực tế:   ${s.actual}\n   Kết quả:          ${s.result}`);
        }
      };
      try {
        await fn(step);
      } catch (e) {
        if (e instanceof Skip) {
          Object.assign(row, { result: SKIP, reason: e.message });
          t.skip(e.message);
          return;
        }
        row.steps.push({ name: 'Chuẩn bị dữ liệu', expected: 'Thành công', actual: redact(e.message.split('\n')[0]), result: FAIL });
        row.result = FAIL;
      }
      const failed = row.steps.filter((s) => s.result === FAIL);
      assert.equal(failed.length, 0, failed.map((s) => `${s.name}: ${s.actual}`).join(' | '));
    });
  }

  /** Đăng ký việc dọn dẹp; chạy ngược thứ tự khi xong, kể cả khi test hỏng. */
  const onCleanup = (name, fn) => cleanups.push({ name, fn });
  async function cleanup() {
    const problems = [];
    for (const { name, fn } of cleanups.splice(0).reverse()) {
      try { await fn(); } catch (e) { problems.push(redact(`${name}: ${e.message.split('\n')[0]}`)); }
    }
    return problems;
  }

  function writeReport(file, { title, info = [], problems = [], notes = [] }) {
    const count = (result) => cases.filter((c) => c.result === result).length;
    const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
    if (only) {
      for (const c of cases) {
        console.log(`\n${c.result} ${c.id} · ${c.requirement} ${c.reason}`);
        for (const s of c.steps) console.log(`   ${s.result} ${s.name}: ${s.actual}`);
      }
      if (problems.length) console.log('Chưa dọn được:', problems);
      return;
    }
    const md = [
      `# ${title}`, '',
      `- Thời điểm chạy: ${new Date().toLocaleString('vi-VN')}`,
      `- Backend: ${API}`,
      ...info.map((line) => `- ${line}`),
      `- Tổng: **${cases.length}** · Đạt: **${count(PASS)}** · Không đạt: **${count(FAIL)}** · Bỏ qua: **${count(SKIP)}**`,
      `- Dọn dữ liệu: ${problems.length ? `còn sót ${problems.length} mục (xem cuối báo cáo)` : 'xong'}`,
      '', '## Tóm tắt', '',
      '| Mã | Yêu cầu trong đề | Kết quả | Ghi chú |', '|---|---|---|---|',
      ...cases.map((c) => `| ${c.id} | ${esc(c.requirement)} | ${c.result} | ${esc(c.reason || c.steps.filter((s) => s.result === FAIL).map((s) => s.name).join('; '))} |`),
      '', '## Chi tiết', '',
      ...cases.filter((c) => c.steps.length).flatMap((c) => [
        `### ${c.id} · ${c.requirement}`, '',
        ...(io ? ['| Bước | Input | Output mong đợi | Output thực tế | Kết quả |', '|---|---|---|---|---|'] : ['| Bước | Mong đợi | Thực tế | Kết quả |', '|---|---|---|---|']),
        ...c.steps.map((s) => `| ${esc(s.name)} |${io ? ` ${esc(s.input ?? '')} |` : ''} ${esc(s.expected)} | ${esc(s.actual)} | ${s.result} |`), '',
      ]),
      ...(notes.length ? ['## Kiểm tra thủ công', '', ...notes.map((n) => `- ${n}`), ''] : []),
      ...(problems.length ? ['## Dữ liệu chưa dọn được', '', ...problems.map((p) => `- ${p}`), ''] : []),
    ].join('\n');
    mkdirSync(new URL('./reports/', import.meta.url), { recursive: true });
    writeFileSync(new URL(`./reports/${file}`, import.meta.url), md);
    console.log(`\nBáo cáo: ${`tests/reports/${file}`.replace('tests/reports/../../', '')} (${count(PASS)} đạt, ${count(FAIL)} không đạt, ${count(SKIP)} bỏ qua)`);
  }

  return { tc, onCleanup, cleanup, writeReport };
}
