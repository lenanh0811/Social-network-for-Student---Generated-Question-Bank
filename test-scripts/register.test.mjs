/**
 * Đăng ký: POST /auth/admin/register
 * Chạy với server giả lập (tests/auth-mock-server.mjs), vì trên backend thật đây là API của quản trị viên.
 */
import { createAuthMockServer } from '../tests/auth-mock-server.mjs';
import { accepted, feature, logCall, rejected, RUN } from './common.mjs';

const mock = createAuthMockServer();
const MOCK = await mock.listen();
const { test } = feature('register', 'Đăng ký', { close: () => mock.close(), info: ['Chạy với server giả lập, không phải backend thật: đăng ký là API của quản trị viên'] });

const account = { email: `moi.${RUN}@example.com`, password: 'Test1234a', role: 'STUDENT', device_id: 'test-dk' };
const post = async (path, body) => {
  const res = await fetch(MOCK + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const json = await res.json();
  const result = { status: res.status, code: String(json.code), data: json.data, message: json.message ?? '', ok: res.ok };
  logCall('POST', path, body, result);
  return result;
};
const register = (extra) => post('/auth/admin/register', { ...account, ...extra });
const other = { email: `khac.${RUN}@example.com` };
test('DK-01', 'Đăng ký với thông tin hợp lệ', 'Thành công', async () => accepted(await register()));
test('DK-02', 'Email đã tồn tại', 'HTTP 409', async () => rejected(await register(), [409]));
test('DK-03', 'Email đã tồn tại nhưng viết hoa', 'HTTP 409', async () => rejected(await register({ email: account.email.toUpperCase() }), [409]));
test('DK-04', 'Email trống', 'HTTP 400', async () => rejected(await register({ email: '' }), [400]));
test('DK-05', 'Mật khẩu trống', 'HTTP 400', async () => rejected(await register({ ...other, password: '' }), [400]));
test('DK-06', 'Email sai định dạng', 'HTTP 400', async () => rejected(await register({ email: 'khong-phai-email' }), [400]));
test('DK-07', 'Mật khẩu 7 ký tự', 'HTTP 400', async () => rejected(await register({ ...other, password: 'Abc1234' }), [400]));
test('DK-08', 'Không chọn vai trò', 'HTTP 400', async () => rejected(await register({ ...other, role: undefined }), [400]));
test('DK-09', 'Vai trò không hợp lệ (ADMIN)', 'HTTP 400', async () => rejected(await register({ ...other, role: 'ADMIN' }), [400]));
test('DK-10', 'Đăng nhập khi chưa nhập mã xác thực', 'HTTP 403', async () => rejected(await post('/auth/login', { email: account.email, password: account.password, device_id: 'test-dk', platform: 'WEB' }), [403]));
test('DK-11', 'Nhập sai mã xác thực', 'HTTP 400', async () => rejected(await post('/auth/admin/verify', { email: account.email, verify_code: '000000', device_id: 'test-dk' }), [400]));
test('DK-12', 'Nhập đúng mã xác thực rồi đăng nhập', 'Thành công', async () => {
  accepted(await post('/auth/admin/verify', { email: account.email, verify_code: mock.getVerificationCode(account.email), device_id: 'test-dk' }));
  return accepted(await post('/auth/login', { email: account.email, password: account.password, device_id: 'test-dk', platform: 'WEB' }));
});
