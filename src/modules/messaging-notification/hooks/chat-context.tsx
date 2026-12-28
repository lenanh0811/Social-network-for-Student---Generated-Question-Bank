import { usePathname } from "expo-router";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Platform } from "react-native";
import type { ConversationItemData } from "@/modules/messaging-notification/api/types/types";
import { useChatStore } from "@/modules/messaging-notification/store/chat-store";
import { useChatSocket } from "./use-chat-socket";

type ChatState = ReturnType<typeof useChatSocket> & {
  selected: ConversationItemData | null;
  setSelected: (conversation: ConversationItemData | null) => void;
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
  return <Ctx.Provider value={{ ...chat, selected, setSelected }}>{children}</Ctx.Provider>;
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
