import { api } from '@/api/backend';
import { isMock } from '@/api/http';
import { fromApi, toApi } from './adapters';
import type { DeleteMessageResult, DeleteMessageScope, GetConversationMessagesData, GetConversationsData } from './interfaces/messages.interface';

export function deleteMessage(id: number, scope: DeleteMessageScope) {
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error('Tin nhắn chưa có ID từ máy chủ.');
  if (scope !== 'me' && scope !== 'everyone') throw new Error('Phạm vi xóa không hợp lệ.');
  return api<unknown>('DELETE', '/messages/' + id, {
    body: toApi({ scope }),
  }).then(fromApi<DeleteMessageResult>);
}
export const getConversations = (after?: number) => api<unknown>('GET', '/conversations', {
  query: { limit: 10, after },
}).then(fromApi<GetConversationsData>);
export const getConversationMessages = (conversationId: number, after?: number) =>
  api<unknown>('GET', '/conversations/' + conversationId + '/messages', {
    query: { limit: 100, after },
  }).then(fromApi<GetConversationMessagesData>);

export type DirectConversation = { conversationId: number; name?: string; avatarUrl?: string | null };

/**
 * POST /conversations/direct — mở cuộc trò chuyện 1-1 với một người.
 * Đã có từ trước thì server trả lại cuộc trò chuyện cũ (không tạo trùng).
 */
export const createDirectConversation = (targetUserId: string) => {
  const id = Number(targetUserId);
  if (!isMock && (!Number.isSafeInteger(id) || id <= 0)) throw new Error('Không xác định được người cần nhắn tin.');
  return api<unknown>('POST', '/conversations/direct', {
    body: { target_user_id: id },
    mock: () => ({ conversation_id: Date.now(), type: 'DIRECT' }),
  }).then(fromApi<DirectConversation>);
};
