/** Đăng nhập: POST /auth/login */
import assert from 'node:assert/strict';
import { accepted, call, env, feature, rejected, RUN, show, student1 } from './common.mjs';

const A = await student1();
const { test } = feature('login', 'Đăng nhập', { users: [A] });

const NOBODY = `khongcothat.${RUN}@example.com`;
const valid = { email: env.SV_1_USER, password: env.SV_1_PASS, device_id: 'test-live-sv1', platform: 'WEB', device_name: 'node-test' };
const login = (extra) => call('POST', '/auth/login', { body: { ...valid, ...extra } });
const without = (key) => { const body = { ...valid }; delete body[key]; return call('POST', '/auth/login', { body }); };

test('DN-01', 'Đúng email và mật khẩu', 'Thành công, có access token', async () => {
  const r = await login();
  accepted(r);
  assert.ok(r.data.access_token, 'Không có access token');
  return show(r);
});
test('DN-02', 'Đăng nhập xong gọi được API cần đăng nhập', 'Lấy được hồ sơ của mình', async () => {
  const me = await call('GET', '/users/me', { token: (await login()).data.access_token });
  accepted(me);
  assert.equal(Number(me.data.user_id), A.id);
});
test('DN-03', 'Phản hồi đăng nhập có đúng vai trò', 'STUDENT', async () => { const r = await login(); assert.equal(r.data.role, 'STUDENT'); return r.data.role; });
test('DN-04', 'Email trống', 'HTTP 400', async () => rejected(await login({ email: '' }), [400]));
test('DN-05', 'Mật khẩu trống', 'HTTP 400', async () => rejected(await login({ password: '' }), [400]));
test('DN-06', 'Email và mật khẩu đều trống', 'HTTP 400', async () => rejected(await login({ email: '', password: '' }), [400]));
test('DN-07', 'Email chỉ có khoảng trắng', 'HTTP 400', async () => rejected(await login({ email: '   ' }), [400]));
test('DN-08', 'Mật khẩu chỉ có khoảng trắng', 'HTTP 400', async () => rejected(await login({ email: NOBODY, password: '   ' }), [400]));
test('DN-09', 'Không gửi trường email', 'HTTP 400', async () => rejected(await without('email'), [400]));
test('DN-10', 'Không gửi trường mật khẩu', 'HTTP 400', async () => rejected(await without('password'), [400]));
test('DN-11', 'Không gửi mã thiết bị (device_id)', 'HTTP 400', async () => rejected(await without('device_id'), [400]));
test('DN-12', 'Email sai định dạng (thiếu @)', 'HTTP 400', async () => rejected(await login({ email: 'sinhvien.example.com' }), [400]));
test('DN-13', 'Email sai định dạng (thiếu tên miền)', 'HTTP 400', async () => rejected(await login({ email: 'sinhvien@' }), [400]));
test('DN-14', 'Email chưa có tài khoản', 'HTTP 400 hoặc 401', async () => rejected(await login({ email: NOBODY }), [400, 401]));
test('DN-15', 'Đúng email, sai mật khẩu', 'HTTP 400 hoặc 401', async () => rejected(await login({ password: 'SaiMatKhau999' }), [400, 401]));
test('DN-16', 'Mật khẩu đúng nhưng thừa một ký tự ở cuối', 'HTTP 400 hoặc 401', async () => rejected(await login({ password: `${valid.password}1` }), [400, 401]));
test('DN-17', 'Sai email và sai mật khẩu báo cùng một lỗi', 'Không để lộ email nào có tài khoản', async () => {
  const [x, y] = [await login({ email: NOBODY, password: 'SaiMatKhau999' }), await login({ password: 'SaiMatKhau999' })];
  rejected(x); rejected(y);
  assert.deepEqual([x.status, x.code, x.message], [y.status, y.code, y.message]);
  return `Cùng ${show(x)}`;
});
test('DN-18', "Chèn câu lệnh SQL vào email (' OR '1'='1)", 'Bị từ chối, không lỗi máy chủ', async () => rejected(await login({ email: "' OR '1'='1", password: "' OR '1'='1" }), [400, 401]));
test('DN-19', 'Mật khẩu dài 5000 ký tự', 'Bị từ chối, không lỗi máy chủ', async () => rejected(await login({ email: NOBODY, password: 'a'.repeat(5000) }), [400, 401, 413]));
test('DN-20', 'Nền tảng không hợp lệ (platform = NOKIA)', 'HTTP 400', async () => rejected(await login({ email: NOBODY, platform: 'NOKIA' }), [400]));
