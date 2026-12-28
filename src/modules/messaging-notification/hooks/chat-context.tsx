import { usePathname } from "expo-router";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Platform } from "react-native";
import { toConversationItem } from "@/modules/messaging-notification/api/adapters";
import { createDirectConversation } from "@/modules/messaging-notification/api/messages";
import type { ConversationItemData } from "@/modules/messaging-notification/api/types/types";
import { useChatStore } from "@/modules/messaging-notification/store/chat-store";
import type { Person } from "@/modules/relationship-privacy/api/types";
import { useChatSocket } from "./use-chat-socket";

type ChatState = ReturnType<typeof useChatSocket> & {
  selected: ConversationItemData | null;
  setSelected: (conversation: ConversationItemData | null) => void;
  /** Tạo (hoặc lấy lại) cuộc trò chuyện 1-1 với một người rồi chọn luôn. Trả về false nếu lỗi. */
  startChat: (person: Person) => Promise<boolean>;
  /** ID người đang được mở cuộc trò chuyện. */
  starting: string | null;
  startError: string | null;
  clearStartError: () => void;
};
const Ctx = createContext<ChatState>(null as never);
export const useChat = () => useContext(Ctx);

/** Tổng số tin nhắn chưa đọc (không tính cuộc trò chuyện đã tắt chuông). */
export const useUnreadMessages = () =>
  useChatStore((state) => state.conversations.reduce((sum, c) => sum + (c.muted ? 0 : c.unreadCount ?? 0), 0));

/**
 * Giữ kết nối chat ở mọi trang sau đăng nhập, để có tin mới là biết ngay.
 * Cuộc trò chuyện chỉ được coi là đang xem khi người dùng ở trang Tin nhắn.
 */
export function ChatProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<ConversationItemData | null>(null);
  const viewing = usePathname().startsWith("/messages");
  const chat = useChatSocket(viewing && selected ? Number(selected.id) : null);
  useTitleCount(useUnreadMessages());
  const [starting, setStarting] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const clearStartError = useCallback(() => setStartError(null), []);
  const startChat = useCallback(async (person: Person) => {
    setStarting(person.id);
    setStartError(null);
    try {
      const created = await createDirectConversation(person.id);
      const id = Number(created.conversationId);
      const store = useChatStore.getState();
      if (!store.conversations.some((c) => Number(c.conversationId) === id)) {
        store.setConversations([
          { conversationId: id, type: "direct", displayName: person.name, displayAvatarUrl: person.avatarUrl ?? null, lastMessage: null, unreadCount: 0 },
          ...store.conversations,
        ]);
      }
      const existing = useChatStore.getState().conversations.find((c) => Number(c.conversationId) === id);
      setSelected(existing ? toConversationItem(existing) : { id: String(id), name: person.name, avatarUrl: person.avatarUrl });
      return true;
    } catch (e) {
      setStartError(e instanceof Error ? e.message : "Không thể mở cuộc trò chuyện.");
      return false;
    } finally {
      setStarting(null);
    }
  }, []);
  return (
    <Ctx.Provider value={{ ...chat, selected, setSelected, startChat, starting, startError, clearStartError }}>
      {children}
    </Ctx.Provider>
  );
}

/** Thêm số tin chưa đọc vào tên thẻ trình duyệt: "(2) Bảng tin". */
function useTitleCount(count: number) {
  useEffect(() => {
    if (Platform.OS !== "web") return undefined;
    const base = () => document.title.replace(/^\(\d+\) /, "");
    const apply = () => {
      const next = count ? `(${count}) ${base()}` : base();
      if (document.title !== next) document.title = next;
    };
    apply();
    // expo-router đặt lại tên thẻ mỗi khi chuyển trang.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => { observer.disconnect(); document.title = base(); };
  }, [count]);
}
