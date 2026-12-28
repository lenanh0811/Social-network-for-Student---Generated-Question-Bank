/**
 * API Quan hệ & Quyền riêng tư — khớp Swagger https://hieudv.id.vn/api/v1/swagger-ui/index.html
 * (07 Friendships, 08 Follows, 09 Blocks, 26 Reports).
 * Gọi qua `api()` dùng chung của nhóm; đổi dữ liệu server ở `adapters.ts`.
 * Không đặt EXPO_PUBLIC_API_URL => chạy trên `relationMock`.
 */
import { api } from '@/api/backend';
import { isMock } from '@/api/http';
import { getAccessToken, onSessionChange } from '@/modules/auth-user/api/client';
import * as A from './adapters';
import { relationMock as mock } from './mock-db';
import type { FriendState, PersonList, Relationship, ReportInput, ReportResult } from './types';

const enc = encodeURIComponent;
/** Mỗi danh sách lấy tối đa 50 (giới hạn của server), đủ cho màn hình hiện tại. */
const PAGE = { limit: 50 };

/** Mock cần biết ai đang đăng nhập nên lấy token hiện tại rồi truyền vào. */
const asMe = <R>(fn: (token: string | null) => R) => async () => fn(await getAccessToken());
const list = (path: string, mockFn: (t: string | null) => PersonList, map: (d: unknown) => PersonList) =>
  api<unknown>('GET', path, { query: PAGE, mock: asMe(mockFn) }).then((d) => (isMock ? (d as PersonList) : map(d)));
const done = () => undefined;

// ───────── Kết bạn (07) ─────────
/** GET /friendships */
export const listFriends = () => list('/friendships', (t) => mock.friends(t), A.toFriends);

/** GET /friendships/requests/received */
export const listReceivedRequests = () => list('/friendships/requests/received', (t) => mock.received(t), A.toReceivedRequests);

/** GET /friendships/requests/sent */
export const listSentRequests = () => list('/friendships/requests/sent', (t) => mock.sent(t), A.toSentRequests);

/**
 * POST /friendships/request — trả trạng thái mới: `outgoing` (đang chờ) hoặc `friends`
 * (người kia đã mời trước nên server tự chấp nhận).
 */
export const sendFriendRequest = (userId: string) =>
  api<unknown>('POST', '/friendships/request', { body: { addressee_id: A.toServerId(userId) }, mock: asMe((t) => mock.request(t, userId)) })
    .then((d): FriendState => A.toRequestState(isMock ? d : (d as { status?: unknown } | undefined)?.status));

/** POST /friendships/accept */
export const acceptFriendRequest = (requesterId: string) =>
  api<unknown>('POST', '/friendships/accept', { body: { requester_id: A.toServerId(requesterId) }, mock: asMe((t) => mock.accept(t, requesterId)) }).then(done);

/** POST /friendships/decline */
export const declineFriendRequest = (requesterId: string) =>
  api<unknown>('POST', '/friendships/decline', { body: { requester_id: A.toServerId(requesterId) }, mock: asMe((t) => mock.decline(t, requesterId)) }).then(done);

/** DELETE /friendships/requests/sent/{receiverId} — rút lời mời kết bạn đã gửi. */
export const cancelFriendRequest = (receiverId: string) =>
  api<unknown>('DELETE', `/friendships/requests/sent/${enc(A.toServerId(receiverId))}`, { mock: asMe((t) => mock.cancel(t, receiverId)) }).then(done);

/** DELETE /friendships/{friendId} */
export const unfriend = (userId: string) =>
  api<unknown>('DELETE', `/friendships/${enc(userId)}`, { mock: asMe((t) => mock.unfriend(t, userId)) }).then(done);

// ───────── Theo dõi (08) ─────────
/** GET /follows/followers */
export const listFollowers = () => list('/follows/followers', (t) => mock.followers(t), A.toFollowers);

/** GET /follows/following */
export const listFollowing = () => list('/follows/following', (t) => mock.following(t), A.toFollowing);

/** POST /follows/{targetUserId} — trả số người theo dõi mới của người đó. */
export const follow = (userId: string) =>
  api<unknown>('POST', `/follows/${enc(userId)}`, { mock: asMe((t) => mock.follow(t, userId)) })
    .then((d) => (isMock ? (d as number) : A.toFollowerCount(d)));

/** DELETE /follows/{targetUserId} — trả số người theo dõi mới của người đó. */
export const unfollow = (userId: string) =>
  api<unknown>('DELETE', `/follows/${enc(userId)}`, { mock: asMe((t) => mock.unfollow(t, userId)) })
    .then((d) => (isMock ? (d as number) : A.toFollowerCount(d)));

// ───────── Chặn (09) ─────────
/** GET /blocks */
export const listBlocked = () => list('/blocks', (t) => mock.blocked(t), A.toBlocked);

let blockedIds: { at: number; ids: Promise<ReadonlySet<string>> } | null = null;
const forgetBlockedIds = () => { blockedIds = null; };
onSessionChange(forgetBlockedIds);
/** ID những người đã chặn. Nhiều bài trên cùng trang dùng chung một lần gọi GET /blocks (nhớ 30 giây). */
export function getBlockedIds() {
  if (!blockedIds || Date.now() - blockedIds.at > 30_000) {
    const ids = listBlocked().then((r) => new Set(r.items.map((p) => p.id)));
    ids.catch(forgetBlockedIds);
    blockedIds = { at: Date.now(), ids };
  }
  return blockedIds.ids;
}

/** POST /blocks/{targetUserId} — server tự huỷ kết bạn và theo dõi 2 chiều. */
export const block = (userId: string) =>
  api<unknown>('POST', `/blocks/${enc(userId)}`, { mock: asMe((t) => mock.block(t, userId)) }).then(forgetBlockedIds);

/** DELETE /blocks/{targetUserId} */
export const unblock = (userId: string) =>
  api<unknown>('DELETE', `/blocks/${enc(userId)}`, { mock: asMe((t) => mock.unblock(t, userId)) }).then(forgetBlockedIds);

// ───────── Thống kê quan hệ ─────────
/**
 * GET /users/{userId}/relationship-stats.
 * `blocked` = tôi đã chặn người đó.
 * `friend_request_status = PENDING` không cho biết ai gửi ⇒ tra thêm danh sách lời mời đã nhận.
 */
export async function getRelationship(userId: string): Promise<Relationship> {
  const d = await api<unknown>('GET', `/users/${enc(userId)}/relationship-stats`, { mock: asMe((t) => mock.stats(t, userId)) });
  if (isMock) return d as Relationship;
  const rel = A.toRelationship(d);
  // Backend trả blocked = true cho cả hai chiều ⇒ chỉ tính là "tôi chặn" khi người đó có trong GET /blocks.
  if (rel.blocked) return { ...rel, blocked: (await getBlockedIds()).has(userId) };
  if (rel.friend !== 'outgoing') return rel;
  const received = await listReceivedRequests().catch(() => null);
  return received?.items.some((p) => p.id === userId) ? { ...rel, friend: 'incoming' } : rel;
}

// ───────── Báo cáo vi phạm (26) ─────────
/** POST /report */
export const report = (p: ReportInput) =>
  api<unknown>('POST', '/report', {
    body: {
      target_type: p.targetType,
      target_id: A.toServerId(p.targetId),
      violation_type: p.violationType,
      description: p.description?.trim() || undefined,
      evidence_keys: p.evidenceKeys?.length ? p.evidenceKeys.slice(0, 1) : undefined,
      evidence_urls: !p.evidenceKeys?.length && p.evidenceUrls?.length ? p.evidenceUrls.slice(0, 1) : undefined,
    },
    mock: asMe((t) => mock.report(t, p)),
  }).then((d): ReportResult => (isMock ? (d as ReportResult) : A.toReportResult(d)));

/**
 * POST /report/evidence — tải 1 ảnh bằng chứng (PNG/JPEG/GIF/WebP, tối đa 5 MiB) vào kho riêng tư.
 * Trả về object key để gửi kèm báo cáo trong 23 giờ (evidence_keys); đây không phải URL xem ảnh.
 */
export async function uploadReportEvidence(file: { uri: string; name: string; mimeType: string; size?: number }) {
  const ALLOWED = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
  if (!ALLOWED.includes(file.mimeType.toLowerCase())) throw new Error('Chỉ nhận ảnh PNG, JPEG, GIF hoặc WebP.');
  if ((file.size ?? 0) > 5 * 1024 * 1024) throw new Error('Ảnh bằng chứng tối đa 5 MB.');
  if (isMock) return { key: `report-evidence/mock/${Date.now()}` };
  const blob = await (await fetch(file.uri)).blob(); // đọc ảnh đã chọn trên máy (blob:/file:), không phải gọi API
  if (blob.size > 5 * 1024 * 1024) throw new Error('Ảnh bằng chứng tối đa 5 MB.');
  const form = new FormData();
  form.append('file', blob, file.name);
  const data = await api<{ key?: string }>('POST', '/report/evidence', { body: form });
  if (!data?.key) throw new Error('Máy chủ không trả về mã ảnh bằng chứng.');
  return { key: data.key };
}
