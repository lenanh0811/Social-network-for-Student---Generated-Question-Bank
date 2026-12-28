/**
 * Các API Trò chuyện còn lại theo Swagger: trạng thái hoạt động, nhóm chat, kho trò chuyện ẩn.
 * Mọi request qua api() chung; dữ liệu chuyển snake_case → camelCase bằng fromApi.
 */
import { api } from '@/api/backend';
import { fromApi } from './adapters';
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

// ───────── Nhóm chat ─────────
/** Vai trò trong nhóm: Tù trưởng (trưởng nhóm), Già làng (phó nhóm), Dân làng (thành viên). */
export type GroupRole = 'chief' | 'village-elder' | 'villager';
export const ROLE_LABEL: Record<GroupRole, string> = { chief: 'Trưởng nhóm', 'village-elder': 'Phó nhóm', villager: 'Thành viên' };
export type GroupMember = { userId: number; fullName: string; avatarUrl?: string | null; frameUrl?: string | null; role: GroupRole; createdAt?: string };
export type GroupCandidate = { userId: number; fullName: string; avatarUrl?: string | null; friend: boolean; following: boolean; follower: boolean };
export type GroupInvitation = { invitationId: number; groupName: string; groupAvatarUrl?: string | null; inviterName?: string; expiresAt?: string };
export type GroupDetail = { conversationId: number; type: string; name: string; avatarUrl?: string | null; members: GroupMember[]; invitedMemberCount?: number };
export type AddMembersResult = {
  addedMembers: GroupMember[];
  failedMembers: { userId: number; fullName: string; reason?: string }[];
  invitedMemberCount: number;
};

/** POST /conversations/group — chọn 2–199 người; bạn bè được thêm thẳng, người theo dõi nhận lời mời. Người tạo là trưởng nhóm. */
export const createGroup = (name: string, memberIds: (string | number)[], avatarUrl?: string) =>
  api<unknown>('POST', '/conversations/group', {
    body: { name: name.trim(), member_ids: ids(memberIds), avatar_url: avatarUrl || undefined },
    mock: () => ({ conversation_id: Date.now(), type: 'GROUP', name: name.trim(), members: [], invited_member_count: 0 }),
  }).then((r) => fromApi<GroupDetail>(r));

/** GET /conversations/group/candidates — bạn bè, người theo dõi và đang theo dõi có thể thêm / mời vào nhóm. */
export const listGroupCandidates = (search?: string, conversationId?: string | number, after?: number) =>
  api<unknown>('GET', '/conversations/group/candidates', {
    query: { search: search?.trim() || undefined, conversation_id: conversationId, after, limit: 30 },
    mock: () => ({ items: [], pagination: { has_next: false } }),
  }).then((r) => fromApi<{ items: GroupCandidate[]; pagination?: { after?: number; hasNext?: boolean } }>(r));

/** GET /conversations/{id}/members */
export const listGroupMembers = (conversationId: string | number) =>
  api<unknown>('GET', `/conversations/${conversationId}/members`, { mock: () => [] }).then((r) => fromApi<GroupMember[]>(r) ?? []);

/** POST /conversations/{id}/members — thêm bạn bè trực tiếp, gửi lời mời cho người theo dõi. */
export const addGroupMembers = (conversationId: string | number, userIds: (string | number)[]) =>
  api<unknown>('POST', `/conversations/${conversationId}/members`, {
    body: { user_ids: ids(userIds) },
    mock: () => ({ added_members: [], failed_members: [], invited_member_count: 0 }),
  }).then((r) => fromApi<AddMembersResult>(r));

/** DELETE /conversations/{id}/members/{userId} — trưởng nhóm xoá phó nhóm / thành viên; phó nhóm chỉ xoá thành viên. */
export const removeGroupMember = (conversationId: string | number, userId: string | number) =>
  api<unknown>('DELETE', `/conversations/${conversationId}/members/${userId}`, { mock: () => null }).then(() => undefined);

/** PUT /conversations/{id}/members/{userId}/role — chỉ trưởng nhóm; chuyển trưởng nhóm thì người cũ thành phó nhóm. */
export const setGroupMemberRole = (conversationId: string | number, userId: string | number, role: GroupRole) =>
  api<unknown>('PUT', `/conversations/${conversationId}/members/${userId}/role`, {
    body: { role: role.toUpperCase().replace('-', '_') },
    mock: () => null,
  }).then(() => undefined);

/** POST /conversations/{id}/leave — trưởng nhóm rời đi có thể chỉ định người kế nhiệm. */
export const leaveGroup = (conversationId: string | number, newChiefId?: string | number) =>
  api<unknown>('POST', `/conversations/${conversationId}/leave`, {
    body: newChiefId ? { new_chief_id: Number(newChiefId) } : {},
    mock: () => ({ conversation_id: Number(conversationId) }),
  }).then(() => undefined);

/** GET /conversations/group/invitations — lời mời vào nhóm còn hiệu lực gửi cho tôi. */
export const listGroupInvitations = () =>
  api<unknown>('GET', '/conversations/group/invitations', {
    query: { limit: 50 },
    mock: () => ({ items: [], pagination: { has_next: false } }),
  }).then((r) => fromApi<{ items: GroupInvitation[] }>(r)?.items ?? []);

/** POST /conversations/group/invitations/{id}/accept — trả về ID hội thoại của nhóm. */
export const acceptGroupInvitation = (invitationId: number) =>
  api<number>('POST', `/conversations/group/invitations/${invitationId}/accept`, { mock: () => Date.now() }).then(Number);

/** DELETE /conversations/group/invitations/{id} — từ chối lời mời. */
export const declineGroupInvitation = (invitationId: number) =>
  api<unknown>('DELETE', `/conversations/group/invitations/${invitationId}`, { mock: () => null }).then(() => undefined);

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
    .then((r) => fromApi<{ items: Conversation[] }>(r)?.items ?? []);

/** PATCH /conversations/{id}/hide — đưa vào kho ẩn (tự tắt thông báo). */
export const hideConversation = (conversationId: string | number) =>
  api<unknown>('PATCH', `/conversations/${conversationId}/hide`, { mock: () => null }).then(() => undefined);

/** PATCH /conversations/{id}/unhide — đưa trở lại danh sách thường. */
export const unhideConversation = (conversationId: string | number) =>
  api<unknown>('PATCH', `/conversations/${conversationId}/unhide`, { mock: () => null }).then(() => undefined);
