import { useEffect, useState } from "react";
import { toConversationItem } from "@/modules/messaging-notification/api/adapters";
import { getPresence } from "@/modules/messaging-notification/api/extra";
import type { ConversationItemData } from "@/modules/messaging-notification/api/types/types";
import { useChatStore } from "@/modules/messaging-notification/store/chat-store";

/** Danh sách cuộc trò chuyện để hiển thị, kèm trạng thái hoạt động của người đối thoại (cập nhật mỗi 30 giây). */
export function useConversationItems(): ConversationItemData[] {
  const conversations = useChatStore((state) => state.conversations);
  const [online, setOnline] = useState<Record<string, boolean>>({});
  const ids = conversations.map((c) => Number(c.conversationId)).sort((a, b) => a - b).join(",");
  useEffect(() => {
    if (!ids) return;
    let alive = true;
    const tick = () => getPresence(ids.split(","))
      .then((list) => { if (alive) setOnline(Object.fromEntries(list.map((p) => [String(p.conversationId), !!p.active]))); })
      .catch(() => undefined);
    void tick();
    const timer = setInterval(tick, 30_000);
    return () => { alive = false; clearInterval(timer); };
  }, [ids]);
  return conversations.map(toConversationItem).map((c) => ({ ...c, online: online[c.id] }));
}
