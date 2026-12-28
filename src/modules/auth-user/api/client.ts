/**
 * Service gọi API Authentication & User Management — khớp Swagger
 * https://snsqb.duckdns.org/api/v1/swagger-ui/index.html (/auth/*, /users/*, /devices/*).
 * - Envelope `{ code, message, data }`, thành công khi code = "0000" (chấp nhận thêm "1000", "SUCCESS").
 * - Lỗi validate: HTTP 400, code "1002", data = [{ field, message }]. Chưa đăng nhập/token hỏng: HTTP 401, code "9998".
 * - Tự gắn access token. Frontend KHÔNG đoán hạn token: backend quyết định, khi trả 401 thì refresh rồi thử lại 1 lần (chỉ refresh 1 lần cho nhiều request cùng lúc).
 * - Không đặt EXPO_PUBLIC_API_URL => chạy trên mockDb.
 * Dùng fetch trực tiếp thay vì `call()` vì request refresh không được chờ token provider (tránh vòng lặp).
 */
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { configureApiAuth, configureApiRefresh, getApiBaseUrl, isMock } from '@/api/http';
import type { Role } from '@/types';
import { mock } from './mock-db';
import { storage } from './storage';
import {
  AuthError, type Device, type DeviceInfo, type Gender, type PublicProfile, type RegisterInput, type Session,
  type UpdateProfileInput, type UserProfile,
} from './types';

const SESSION_KEY = 'quizhub.session';
const DEVICE_KEY = 'quizhub.device_id';
const SUCCESS = new Set(['0000', '1000', 'SUCCESS']);

// ───────── Phiên đăng nhập ─────────
let session: Session | null = null;
let refreshing: Promise<Session> | null = null;
const listeners = new Set<(s: Session | null) => void>();

/** Lắng nghe khi phiên thay đổi (đăng nhập/đăng xuất/refresh thất bại). */
export const onSessionChange = (fn: (s: Session | null) => void) => {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
};

async function setSession(s: Session | null) {
  session = s;
  if (s) await storage.set(SESSION_KEY, JSON.stringify(s));
  else await storage.remove(SESSION_KEY);
  listeners.forEach((fn) => fn(s));
}

/** Đọc phiên đã lưu khi mở app. */
export async function restoreSession() {
  try {
    const raw = await storage.get(SESSION_KEY);
    const s = raw ? (JSON.parse(raw) as Session) : null;
    // Chỉ cần access token: phiên thiếu refresh token vẫn dùng được tới khi AT hết hạn (15 phút), thay vì bị đăng xuất ngay khi tải lại trang.
    session = s?.accessToken ? s : null;
  } catch {
    session = null;
  }
  return session;
}

export const clearSession = () => setSession(null);

// ───────── Thiết bị hiện tại ─────────
let deviceId: string | null = null;
/**
 * Web gửi platform DESKTOP thay vì WEB. Lý do: với platform WEB, backend (từ bản mới) KHÔNG trả refresh token trong JSON
 * mà đặt vào cookie HttpOnly SameSite=Strict — cookie này không đi được khi web chạy ở localhost gọi sang domain backend
 * (khác site), nên tải lại trang là mất phiên. Swagger hướng dẫn client chạy local dùng platform non-WEB để nhận AT/RT
 * qua JSON (chế độ tương thích, đang bật). Khi backend tắt chế độ này thì phải chuyển sang luồng cookie / proxy cùng domain.
 */
const PLATFORM = { web: 'DESKTOP', ios: 'IOS', android: 'ANDROID' } as Record<string, string>;

/** Thông tin thiết bị gửi kèm khi đăng nhập (device_id sinh 1 lần rồi lưu lại). */
export async function device(): Promise<DeviceInfo> {
  if (!deviceId) {
    deviceId = await storage.get(DEVICE_KEY);
    if (!deviceId) {
      deviceId = `${Platform.OS}-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
      await storage.set(DEVICE_KEY, deviceId);
    }
  }
  const name = Platform.OS === 'web' ? 'Trình duyệt web' : Constants.deviceName ?? (Platform.OS === 'ios' ? 'iPhone' : 'Điện thoại Android');
  return {
    id: deviceId,
    name,
    platform: PLATFORM[Platform.OS] ?? 'DESKTOP',
    osVersion: Platform.OS === 'web' ? undefined : `${Platform.OS} ${Platform.Version}`,
    appVersion: Constants.expoConfig?.version,
  };
}

// ───────── HTTP ─────────
const sleep = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const baseUrl = () => getApiBaseUrl('api/v1');

/** Tên trường server (camelCase/snake_case) => tên ô trong form. */
const FIELD: Record<string, string> = {
  email: 'email', password: 'password', old_password: 'current', oldPassword: 'current', new_password: 'next', newPassword: 'next',
  full_name: 'fullName', fullName: 'fullName', bio: 'bio', date_of_birth: 'dateOfBirth', dateOfBirth: 'dateOfBirth',
  verify_code: 'code', verifyCode: 'code',
};

async function send<R>(method: string, path: string, body?: unknown, token?: string | null): Promise<R> {
  let res: Response;
  try {
    res = await fetch(`${baseUrl()}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new AuthError('Không kết nối được máy chủ. Kiểm tra mạng và thử lại.', 0, 'NETWORK_ERROR');
  }
  const text = res.status === 204 ? '' : await res.text();
  let json: { code?: unknown; message?: string; data?: unknown } | null = null;
  try { json = text ? JSON.parse(text) : null; } catch { /* không phải JSON (vd: trang lỗi của proxy) */ }
  const code = json && json.code !== undefined ? String(json.code) : undefined;
  if (!res.ok || (code && !SUCCESS.has(code))) {
    const fields = Array.isArray(json?.data)
      ? Object.fromEntries((json.data as { field?: string; message?: string }[])
        .filter((f) => f.field && FIELD[f.field]).map((f) => [FIELD[f.field!], f.message === 'MISSING_REQUIRED_PARAMETER' ? 'Trường này là bắt buộc' : (f.message ?? 'Không hợp lệ')]))
      : undefined;
    const fallback = res.status === 401 ? 'Phiên đăng nhập không hợp lệ' : res.status === 403 ? 'Bạn không có quyền thực hiện thao tác này' : `Lỗi máy chủ (HTTP ${res.status})`;
    throw new AuthError(json?.message || fallback, res.status, code, fields && Object.keys(fields).length ? fields : undefined);
  }
  return (json && 'data' in json ? json.data : json) as R;
}

type RawTokens = { access_token: string; refresh_token?: string };
const toSession = (t: RawTokens, prevRefresh?: string): Session => ({
  accessToken: t.access_token,
  refreshToken: t.refresh_token ?? prevRefresh ?? '',
});

/** Đổi refresh token lấy access token mới (single-flight). Thất bại => xoá phiên. */
export function refreshSession(): Promise<Session> {
  if (!refreshing) {
    const current = session;
    refreshing = (async () => {
      if (!current) throw new AuthError('Bạn chưa đăng nhập', 401, '9998');
      // Không có refresh token thì không thể làm mới: kết thúc phiên để người dùng đăng nhập lại.
      if (!isMock && !current.refreshToken) {
        await setSession(null);
        throw new AuthError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401, '9998');
      }
      try {
        const next = isMock
          ? (await sleep(150), mock.refresh(current.refreshToken))
          : toSession(await send<RawTokens>('POST', '/auth/refresh', { refresh_token: current.refreshToken }), current.refreshToken);
        await setSession(next);
        return next;
      } catch (e) {
        // Chỉ đăng xuất khi server THỰC SỰ từ chối refresh token (400/401/403).
        // Mất mạng, lỗi 5xx, quá tải (429)... chỉ là lỗi tạm thời: giữ phiên để lần sau thử lại.
        if (e instanceof AuthError && [400, 401, 403].includes(e.status)) {
          console.warn('[auth] Đăng xuất vì refresh token bị từ chối:', e.status, e.code, e.message);
          await setSession(null);
        }
        throw e;
      }
    })().finally(() => { refreshing = null; });
  }
  return refreshing;
}

/**
 * Access token hiện tại, dùng chung cho mọi module qua configureApiAuth.
 * Không tự đoán hạn: token hết hạn thì server trả 401 và `api()` / `authed()` sẽ làm mới rồi thử lại.
 * Nếu đang có một lần làm mới dở thì chờ nó xong để dùng token mới.
 */
export async function getAccessToken() {
  if (refreshing) return (await refreshing).accessToken;
  return session?.accessToken ?? null;
}
configureApiAuth(getAccessToken);
/** Cho `api()` dùng chung: khi gặp 401 thì làm mới token qua refreshSession (cùng một nơi giữ quizhub.session). */
configureApiRefresh(async () => {
  try { return (await refreshSession()).accessToken; } catch { return null; }
});

/** Request cần đăng nhập: gặp 401 thì refresh rồi thử lại đúng 1 lần. */
async function authed<R>(method: string, path: string, body: unknown, mockFn: (token: string | null) => R): Promise<R> {
  const run = async (token: string | null) => (isMock ? (await sleep(), mockFn(token)) : send<R>(method, path, body, token));
  const token = await getAccessToken();
  try {
    return await run(token);
  } catch (e) {
    if (!(e instanceof AuthError) || e.status !== 401 || !session) throw e;
    return run((await refreshSession()).accessToken);
  }
}

/**
 * Cho module khác gọi API cần đăng nhập với cùng envelope, mã lỗi (AuthError) và cơ chế refresh token.
 * `mockFn` nhận access token hiện tại để mock xác định người dùng.
 */
export const apiRequest = authed;

/** Request công khai (đăng nhập, refresh...). */
const open = async <R>(method: string, path: string, body: unknown, mockFn: () => R): Promise<R> =>
  isMock ? (await sleep(), mockFn()) : send<R>(method, path, body);

// ───────── Ánh xạ dữ liệu server (snake_case) ─────────
type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === 'string' && v ? v : undefined);
const toRole = (v: unknown): Role => {
  const role = String(v ?? '').toUpperCase();
  if (role === 'LECTURER') return 'lecturer';
  if (role === 'ADMIN') return 'admin';
  return 'student';
};
const toGender = (v: unknown): Gender | undefined => (v === 'MALE' || v === 'FEMALE' ? v : undefined);

export function toUser(u: Raw): UserProfile {
  return {
    id: String(u.user_id ?? u.id ?? ''),
    name: str(u.full_name) ?? str(u.username) ?? str(u.email) ?? 'Người dùng',
    role: toRole(u.role),
    email: str(u.email) ?? '',
    verified: u.verified === undefined ? true : Boolean(u.verified),
    profileCompleted: u.profile_completed === undefined ? undefined : Boolean(u.profile_completed),
    avatarUrl: str(u.avatar_url),
    coverUrl: str(u.cover_url),
    code: str(u.student_lecturer_code),
    faculty: str(u.school_faculty),
    major: str(u.major),
    className: str(u.class_name),
    gender: toGender(u.gender),
    dateOfBirth: str(u.date_of_birth),
    bio: str(u.bio),
    createdAt: str(u.created_at),
    frameUrl: str(u.frame_url),
    hiddenChatPinConfigured: u.hidden_chat_pin_configured === undefined ? undefined : Boolean(u.hidden_chat_pin_configured),
    points: typeof u.gamification_points === 'number' ? u.gamification_points : undefined,
    badgesCount: typeof u.badges_count === 'number' ? u.badges_count : undefined,
  };
}
const toDevice = (d: Raw): Device => ({
  id: String(d.device_id ?? d.user_device_id ?? ''),
  name: str(d.device_name) ?? 'Thiết bị',
  platform: str(d.platform) ?? '',
  osVersion: str(d.os_version),
  appVersion: str(d.app_version),
  lastActiveAt: str(d.last_active_at),
  active: d.is_active === undefined ? true : Boolean(d.is_active),
  current: Boolean(d.is_current_device),
});
const asUser = (u: unknown) => (isMock ? (u as UserProfile) : toUser(u as Raw));

// ───────── /auth ─────────

/** POST /auth/login — lưu phiên, rồi GET /users/me để lấy hồ sơ đầy đủ. */
export async function login(email: string, password: string): Promise<UserProfile> {
  const d = await device();
  const res = await open<{ session: Session; user: UserProfile } | RawTokens>(
    'POST', '/auth/login',
    {
      email: email.trim().toLowerCase(), password, device_id: d.id, platform: d.platform, device_name: d.name,
      os_version: d.osVersion, app_version: d.appVersion, fid: pushToken,
    },
    () => mock.login(email, password, d),
  );
  if ('session' in res) {
    await setSession(res.session);
    return res.user;
  }
  await setSession(toSession(res));
  return getMe();
}

/** POST /auth/email-verification/request — gửi mã xác thực tới email của tài khoản đang đăng nhập. 409 nếu mã cũ còn hiệu lực. */
export const requestEmailVerification = () =>
  authed('POST', '/auth/email-verification/request', undefined, (t) => mock.requestEmailVerification(t)).then(() => undefined);

/** POST /auth/email-verification/confirm — xác nhận email bằng mã 6 số (400 nếu sai/hết hạn). */
export const confirmEmailVerification = (code: string) =>
  authed('POST', '/auth/email-verification/confirm', { verify_code: code }, (t) => mock.confirmEmailVerification(t, code))
    .then(() => undefined);

/**
 * API admin (chưa đăng nhập): server thật không cho tự đăng ký nên chỉ dùng ở chế độ demo (mock).
 * Người dùng thật xác thực email qua requestEmailVerification / confirmEmailVerification sau khi đăng nhập.
 */
export const canSelfRegister = isMock;
const adminOnly = () => { throw new AuthError('Chức năng này chỉ dành cho quản trị viên', 403, 'FORBIDDEN'); };
export const register = async (p: RegisterInput) => {
  const email = p.email.trim().toLowerCase();
  if (!isMock) return adminOnly();
  await sleep();
  mock.register({ ...p, email });
  return { email };
};
export const verify = async (email: string, code: string) => {
  if (!isMock) return adminOnly();
  await sleep();
  mock.verify(email, code);
};
export const resendVerify = async (email: string) => {
  if (!isMock) return adminOnly();
  await sleep();
  mock.resendVerify(email);
};

/** POST /auth/logout — server thu hồi refresh token + FCM token. Luôn xoá phiên cục bộ kể cả khi lỗi. */
export async function logout() {
  try {
    await authed('POST', '/auth/logout', undefined, (t) => mock.logout(t));
  } catch { /* vẫn đăng xuất ở máy */ }
  await setSession(null);
}

/** POST /auth/change-password */
export const changePassword = (current: string, next: string) =>
  authed('POST', '/auth/change-password', { old_password: current, new_password: next }, (t) => mock.changePassword(t, current, next))
    .then(() => undefined);

// ───────── /users ─────────
/** GET /users/me */
export const getMe = () => authed<unknown>('GET', '/users/me', undefined, (t) => mock.getMe(t)).then(asUser);

/** GET /users/{userId} */
export const getUser = (id: string) =>
  authed<unknown>('GET', `/users/${encodeURIComponent(id)}`, undefined, (t) => mock.getUser(t, id))
    .then((u): PublicProfile => asUser(u));

/** PUT /users/me — chỉ gửi các trường Swagger cho phép (full_name, bio, gender, date_of_birth, avatar_url, cover_url). */
export const updateMe = (p: UpdateProfileInput) =>
  authed<unknown>('PUT', '/users/me', {
    full_name: p.fullName.trim(), bio: p.bio ?? '', gender: p.gender, date_of_birth: p.dateOfBirth, avatar_url: p.avatarUrl, cover_url: p.coverUrl,
  }, (t) => mock.updateMe(t, p)).then(asUser);

/**
 * Đổi ảnh đại diện / ảnh bìa. PUT /users/me nhận cả hồ sơ, nên gửi kèm các trường hiện có
 * để không vô tình xoá họ tên, giới thiệu, ngày sinh… của người dùng.
 */
export const updateProfilePhoto = (me: UserProfile, patch: { avatarUrl?: string; coverUrl?: string }) =>
  updateMe({
    fullName: me.name, bio: me.bio, gender: me.gender, dateOfBirth: me.dateOfBirth,
    avatarUrl: patch.avatarUrl ?? me.avatarUrl, coverUrl: patch.coverUrl ?? me.coverUrl,
  });

/** DELETE /users/me — sau đó xoá phiên. */
export async function deleteMe() {
  await authed('DELETE', '/users/me', undefined, (t) => mock.deleteMe(t));
  await setSession(null);
}

// ───────── /devices ─────────
/** GET /devices — data.devices[] */
export const listDevices = () =>
  authed<unknown>('GET', '/devices', undefined, (t) => mock.listDevices(t))
    .then((d) => (isMock ? (d as Device[]) : ((d as { devices?: Raw[] })?.devices ?? []).map(toDevice)));

/** POST /devices/{deviceId}/logout — thu hồi phiên của một thiết bị khác. */
export const logoutDevice = (id: string) =>
  authed('POST', `/devices/${encodeURIComponent(id)}/logout`, undefined, (t) => mock.logoutDevice(t, id)).then(() => undefined);

/** DELETE /devices/{deviceId} — xoá hẳn bản ghi thiết bị. */
export const removeDevice = (id: string) =>
  authed('DELETE', `/devices/${encodeURIComponent(id)}`, undefined, (t) => mock.removeDevice(t, id)).then(() => undefined);

let pushToken: string | undefined;
/**
 * Module thông báo gọi khi có/mất Firebase Installation ID:
 * có FID => POST /devices/fid, mất (tắt thông báo) => POST /devices/fid/unregister.
 */
export async function setPushToken(fid: string | undefined) {
  const prev = pushToken;
  pushToken = fid;
  if (!session) return;
  if (fid) await authed('POST', '/devices/fid', { fid }, (t) => mock.syncFid(t, fid));
  else if (prev) await authed('POST', '/devices/fid/unregister', { fid: prev }, (t) => mock.unregisterFid(t, prev));
}

export { isMock };
