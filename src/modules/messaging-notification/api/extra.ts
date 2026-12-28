/**
 * Các API Trò chuyện còn lại theo Swagger: trạng thái hoạt động, kho trò chuyện ẩn.
 * Mọi request qua api() chung; dữ liệu chuyển snake_case → camelCase bằng fromApi.
 */
import { api } from '@/api/backend';
import { fromApi, withoutGroups } from './adapters';
import type { Conversation } from './interfaces/messages.interface';

const ids = (list: (string | number)[]) => list.map(Number).filter((n) => Number.isSafeInteger(n) && n > 0);

// ───────── Trạng thái hoạt động ─────────
export type Presence = { conversationId: number; active: boolean; observedAt?: number };

/** GET /conversations/presence — trạng thái đang hoạt động của người đối thoại (chỉ chat trực tiếp, tối đa 100 hội thoại). */
export const getPresence = (conversationIds: (string | number)[]) => {
  const list = ids(conversationIds).slice(0, 100);
  if (!list.length) return Promise.resolve([] as Presence[]);
  return api<unknown>('GET', '/conversations/presence', {
    query: { conversation_ids: list.join(',') },
    mock: () => list.map((id) => ({ conversation_id: id, active: id % 2 === 0 })),
  }).then((r) => fromApi<Presence[]>(r) ?? []);
};

// ───────── Kho trò chuyện ẩn ─────────
/** POST /users/me/hidden-chat-pin — đặt PIN 6 số (đổi PIN thì cần PIN cũ). */
export const setHiddenChatPin = (pin: string, oldPin?: string) =>
  api<unknown>('POST', '/users/me/hidden-chat-pin', { body: { pin, old_pin: oldPin || undefined }, mock: () => null }).then(() => undefined);

/** POST /conversations/hidden/unlock — mở kho bằng PIN; quyền mở có hạn (expires_at). */
export const unlockHidden = (pin: string) =>
  api<unknown>('POST', '/conversations/hidden/unlock', { body: { pin }, mock: () => ({ expires_at: new Date(Date.now() + 15 * 60_000).toISOString() }) })
    .then((r) => fromApi<{ expiresAt?: string }>(r));

/** POST /conversations/hidden/lock — khoá kho của phiên hiện tại. */
export const lockHidden = () => api<unknown>('POST', '/conversations/hidden/lock', { mock: () => null }).then(() => undefined);

/** GET /conversations/hidden — danh sách hội thoại ẩn (cần mở khoá trước). */
export const listHiddenConversations = () =>
  api<unknown>('GET', '/conversations/hidden', { query: { limit: 50 }, mock: () => ({ items: [], pagination: { has_next: false } }) })
    .then((r) => withoutGroups(fromApi<{ items: Conversation[] }>(r)?.items ?? []));

/** PATCH /conversations/{id}/hide — đưa vào kho ẩn (tự tắt thông báo). */
export const hideConversation = (conversationId: string | number) =>
  api<unknown>('PATCH', `/conversations/${conversationId}/hide`, { mock: () => null }).then(() => undefined);

/** PATCH /conversations/{id}/unhide — đưa trở lại danh sách thường. */
export const unhideConversation = (conversationId: string | number) =>
  api<unknown>('PATCH', `/conversations/${conversationId}/unhide`, { mock: () => null }).then(() => undefined);
