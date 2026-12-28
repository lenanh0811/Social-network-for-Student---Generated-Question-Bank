import { toConversationItem, toMessageItem } from '../../api/adapters';
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { messageBackground } from "../../theme";
import { useAuth } from "@/context/auth";
import { useChatSocket } from "@/modules/messaging-notification/hooks/use-chat-socket";
import { useChatStore } from "@/modules/messaging-notification/store/chat-store";
import type { DeleteMessageScope } from "@/modules/messaging-notification/api/interfaces/messages.interface";
import type { Id } from "@/modules/messaging-notification/api/realtime/stomp.types";
import type { ConversationItemData, MessageItemData } from "@/modules/messaging-notification/api/types/types";
import { GlassCard } from "@/modules/messaging-notification/components/glass-card";
import { ConversationList } from "@/modules/messaging-notification/components/conversation-list";
import { ChatWindow } from "@/modules/messaging-notification/components/chat-window";
import { createDirectConversation, deleteMessage } from "@/modules/messaging-notification/api/messages";
import type { Person } from "@/modules/relationship-privacy/api/types";
import { getPresence } from "@/modules/messaging-notification/api/extra";
import { ConversationInfoModal, GroupCreateModal } from "@/modules/messaging-notification/components/group-dialogs";
import { GroupInvitations } from "@/modules/messaging-notification/components/group-invitations";
import { HiddenVault } from "@/modules/messaging-notification/components/hidden-vault";
import { hoverBg, smooth } from "@/components/interaction";
import { colors } from "@/theme";

const HEADER_HEIGHT = 56;
const EMPTY_MESSAGES: ReturnType<
  typeof useChatStore.getState
>["messages"][number] = [];
export default function MessageScreen() {
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const [selected, setSelected] = useState<ConversationItemData | null>(null);
  const [starting, setStarting] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const conversationData = useChatStore((state) => state.conversations);
  const rawMessages = useChatStore((state) =>
    selected
      ? (state.messages[Number(selected.id)] ?? EMPTY_MESSAGES)
      : EMPTY_MESSAGES,
  );
  const typing = useChatStore((state) =>
    selected ? state.typing[Number(selected.id)] : null,
  );
  const { sendMessage, sendTyping, connection, error, loadingConversations, loadingMessages, retry, reloadConversations } = useChatSocket(
    selected ? (Number(selected.id) as Id) : null,
  );
  const [dialog, setDialog] = useState<"group" | "info" | "vault" | null>(null);
  const [flash, setFlash] = useState("");

  // Trạng thái hoạt động của người đối thoại (chat 1-1), cập nhật mỗi 30 giây.
  const [online, setOnline] = useState<Record<string, boolean>>({});
  const directIds = conversationData.filter((c) => c.type !== "group").map((c) => Number(c.conversationId)).sort((a, b) => a - b).join(",");
  useEffect(() => {
    if (!directIds) return;
    let alive = true;
    const tick = () => getPresence(directIds.split(","))
      .then((list) => { if (alive) setOnline(Object.fromEntries(list.map((p) => [String(p.conversationId), !!p.active]))); })
      .catch(() => undefined);
    void tick();
    const timer = setInterval(tick, 30_000);
    return () => { alive = false; clearInterval(timer); };
  }, [directIds]);

  const conversations = conversationData.map(toConversationItem).map((c) => (c.type === "group" ? c : { ...c, online: online[c.id] }));
  const current = selected ? { ...selected, ...(conversations.find((c) => c.id === selected.id) ?? {}) } : null;
  /** Mở một hội thoại vừa tạo / vừa tham gia (chưa có trong danh sách thì thêm tạm rồi tải lại). */
  const openConversation = (id: number, name: string, type: "direct" | "group") => {
    const store = useChatStore.getState();
    if (!store.conversations.some((c) => Number(c.conversationId) === id)) {
      store.setConversations([{ conversationId: id, type, displayName: name, displayAvatarUrl: null, lastMessage: null, unreadCount: 0 }, ...store.conversations]);
    }
    setSelected({ id: String(id), name, type });
    void reloadConversations();
  };
  const messages: MessageItemData[] = rawMessages.map(message => toMessageItem(message, user.id));

  const handleSend = (content: string) => {
    if (!selected) return;
    sendMessage({
      conversationId: Number(selected.id),
      content,
      messageType: "text",
      mediaUrls: [],
      replyToMessageId: null,
    });
    sendTyping(Number(selected.id), false);
  };

  /** Bấm một người bạn khi tìm kiếm: tạo (hoặc lấy lại) cuộc trò chuyện 1-1 rồi mở luôn. */
  const startChat = async (person: Person) => {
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
    } catch (e) {
      setStartError(e instanceof Error ? e.message : "Không thể mở cuộc trò chuyện.");
    } finally {
      setStarting(null);
    }
  };

  const handleDelete = async (messageId: string, scope: DeleteMessageScope) => {
    if (!selected) return;
    const conversationId = Number(selected.id);
    await deleteMessage(Number(messageId), scope);
    useChatStore.getState().applyDelete(conversationId, Number(messageId), scope);
  };

  const list = (
    <GlassCard style={isWide ? styles.sidebar : styles.full}>
      <ConversationList
        items={conversations}
        loading={loadingConversations}
        error={
          startError || error || (connection === "disconnected" ? "Đang mất kết nối realtime" : null)
        }
        selectedId={selected?.id}
        onSelect={setSelected}
        onRetry={startError ? () => setStartError(null) : retry}
        onStartChat={startChat}
        startingId={starting}
        headerRight={(
          <View style={{ flexDirection: "row", gap: 6 }}>
            <Pressable onPress={() => setDialog("vault")} accessibilityRole="button" accessibilityLabel="Kho trò chuyện ẩn"
              style={(st) => [styles.iconBtn, smooth, hoverBg(st, { base: colors.secondary })]}>
              <Ionicons name="lock-closed" size={18} color={colors.text} />
            </Pressable>
            <Pressable onPress={() => setDialog("group")} accessibilityRole="button" accessibilityLabel="Tạo nhóm chat"
              style={(st) => [styles.iconBtn, smooth, hoverBg(st, { base: colors.secondary })]}>
              <Ionicons name="people" size={18} color={colors.text} />
            </Pressable>
          </View>
        )}
        top={(
          <>
            {flash ? <Text style={{ color: colors.success, fontWeight: "600", marginBottom: 6 }}>{flash}</Text> : null}
            <GroupInvitations onJoined={(id, name) => openConversation(id, name, "group")} />
          </>
        )}
      />
    </GlassCard>
  );
  const chat = (
    <GlassCard style={isWide ? styles.main : styles.full}>
      <ChatWindow
        conversation={current}
        onOpenInfo={() => setDialog("info")}
        messages={messages}
        loading={loadingMessages}
        onSend={handleSend}
        onDelete={handleDelete}
        onTypingChange={(typingState) =>
          selected && sendTyping(Number(selected.id), typingState)
        }
        typingText={
          typing && typing.isTyping ? `${typing.fullName} đang nhập...` : ""
        }
        onBack={isWide ? undefined : () => setSelected(null)}
      />
    </GlassCard>
  );

  return (
    <LinearGradient colors={messageBackground} style={styles.fill}>
      {/* Hộp thoại chỉ gắn khi mở: không gọi API thừa lúc tải trang, và mỗi lần mở là trạng thái mới. */}
      {dialog === "group" ? (
        <GroupCreateModal visible onClose={() => setDialog(null)}
          onCreated={(id, name, invited) => { setDialog(null); setFlash(invited ? `Đã tạo nhóm "${name}" và gửi ${invited} lời mời.` : `Đã tạo nhóm "${name}".`); openConversation(id, name, "group"); }} />
      ) : null}
      {dialog === "vault" ? <HiddenVault visible onClose={() => setDialog(null)} onOpen={setSelected} onChanged={() => void reloadConversations()} /> : null}
      {current && dialog === "info" ? (
        <ConversationInfoModal key={current.id} conversation={current} visible onClose={() => setDialog(null)}
          onChanged={(msg) => { if (msg) setFlash(msg); void reloadConversations(); }}
          onLeft={() => { setDialog(null); setSelected(null); }} />
      ) : null}
      <View style={[styles.root, { paddingTop: HEADER_HEIGHT + 16 }]}>
        {isWide ? (
          <>
            {list}
            {chat}
          </>
        ) : selected ? (
          chat
        ) : (
          list
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  root: { flex: 1, flexDirection: "row", gap: 16, padding: 16 },
  sidebar: { width: 360 },
  main: { flex: 1 },
  full: { flex: 1 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
});
