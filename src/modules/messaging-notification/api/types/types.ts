export type ConversationItemData = {
  id: string;
  name: string;
  avatarUrl?: string | null;
  lastMessage?: string;
  time?: string;
  unreadCount?: number;
  type?: "direct" | "group";
  memberCount?: number;
  /** Người đối thoại đang hoạt động (chỉ chat 1-1, GET /conversations/presence). */
  online?: boolean;
};

export type MessageItemData = {
  id: string;
  content: string;
  mine: boolean;
  time?: string;
  pending?: boolean;
  failed?: boolean;
  revoked?: boolean;
};
