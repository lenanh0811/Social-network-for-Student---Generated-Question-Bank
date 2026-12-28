/**
 * npm run test:live — chạy lần lượt các bộ test với backend thật, tài khoản lấy từ .env.
 * Chạy tuần tự vì các bộ cùng thay đổi quan hệ giữa SV1 và SV2.
 */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { API, env } from './helpers.mjs';

if (!API) {
  console.error('Thiếu EXPO_PUBLIC_API_URL trong .env');
  process.exit(1);
}
const childEnv = {
  ...process.env,
  AUTH_API_URL: API, AUTH_TEST_EMAIL: env.SV_1_USER ?? '', AUTH_TEST_PASSWORD: env.SV_1_PASS ?? '',
  REL_API_URL: API, REL_EMAIL_A: env.SV_1_USER ?? '', REL_PASSWORD_A: env.SV_1_PASS ?? '',
  REL_EMAIL_B: env.SV_2_USER ?? '', REL_PASSWORD_B: env.SV_2_PASS ?? '',
};
let failed = false;
for (const file of ['auth-api', 'relationship-api', 'core-features.live', 'requirements.live']) {
  console.log(`\n════ ${file} ════`);
  const path = fileURLToPath(new URL(`./${file}.test.mjs`, import.meta.url));
  failed = spawnSync(process.execPath, ['--test', path], { stdio: 'inherit', env: childEnv }).status !== 0 || failed;
}
process.exit(failed ? 1 : 0);
