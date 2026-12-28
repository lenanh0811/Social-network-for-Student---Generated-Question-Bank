import { api } from '@/api/backend';
import { fromApi } from './adapters';
import type { Pagination } from "@/modules/messaging-notification/api/interfaces/messages.interface";

export interface NotificationItem {
  notificationId: string; type: string; title: string; body: string;
  iconUrl?: string | null; readAt?: string | null; createdAt: string;
  target?: { type: string; targetId: string; url?: string | null } | null;
  actor?: { userId: string; fullName: string; avatarUrl?: string | null; frameUrl?: string | null } | null;
  metadata?: {
    confirmedQuestions?: { questionId: string; subjectName: string; questionSnippet: string; points: number }[];
    /** ID bình luận phát sinh thông báo (NEW_COMMENT, COMMENT_REPLY). */
    source?: string | number;
    parentCommentId?: string | number;
  } | null;
}
export interface NotificationsPage {
  items: NotificationItem[]; pagination: Pagination; unreadCount: number;
}
export function getNotifications(after?: number, limit = 20) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new Error("Số thông báo mỗi trang phải từ 1 đến 50.");
  if (after !== undefined && (!Number.isSafeInteger(after) || after <= 0)) throw new Error("Con trỏ thông báo không hợp lệ.");
  return api<unknown>('GET', '/notifications', {
    query: { limit, after },
  }).then((raw) => {
    const page = fromApi<NotificationsPage>(raw);
    return { ...page, items: page.items.map(item => ({
      ...item, notificationId: String(item.notificationId),
      actor: item.actor ? { ...item.actor, userId: String(item.actor.userId) } : item.actor,
      target: item.target ? { ...item.target, targetId: String(item.target.targetId) } : item.target,
      metadata: item.metadata ? { ...item.metadata, confirmedQuestions: item.metadata.confirmedQuestions?.map(q => ({ ...q, questionId: String(q.questionId) })) } : item.metadata,
    })) };
  });
}

/** POST /notifications/{id}/read — đánh dấu một thông báo đã đọc; server trả lại số chưa đọc còn lại. */
export function markNotificationRead(id: string) {
  return api<unknown>('POST', `/notifications/${encodeURIComponent(id)}/read`, {
    mock: () => ({ notification_id: Number(id), read_at: new Date().toISOString(), unread_count: 0, read: true }),
  }).then((raw) => fromApi<{ readAt?: string | null; unreadCount?: number }>(raw));
}

/** POST /notifications/read-all — đánh dấu tất cả thông báo của tôi là đã đọc. */
export function markAllNotificationsRead() {
  return api<unknown>('POST', '/notifications/read-all', { mock: () => null });
}
