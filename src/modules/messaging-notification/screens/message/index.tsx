import { toMessageItem } from '../../api/adapters';
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '@/components/text';
import { useAuth } from "@/context/auth";
import { useChat } from "@/modules/messaging-notification/hooks/chat-context";
import { useConversationItems } from "@/modules/messaging-notification/hooks/use-conversation-items";
import { useChatStore } from "@/modules/messaging-notification/store/chat-store";
import type { DeleteMessageScope } from "@/modules/messaging-notification/api/interfaces/messages.interface";
import type { MessageItemData } from "@/modules/messaging-notification/api/types/types";
import { GlassCard } from "@/modules/messaging-notification/components/glass-card";
import { ConversationList } from "@/modules/messaging-notification/components/conversation-list";
import { ChatWindow } from "@/modules/messaging-notification/components/chat-window";
import { deleteMessage } from "@/modules/messaging-notification/api/messages";
import { ConversationInfoModal } from "@/modules/messaging-notification/components/conversation-info";
import { HiddenVault } from "@/modules/messaging-notification/components/hidden-vault";
import { WIDE_BREAKPOINT } from '@/components/sections';
import { SidePanel } from '@/components/side-panel-layout';
import { smooth, hoverFill } from '@/components/interaction';
import { colors } from "@/theme";

const HEADER_HEIGHT = 56;
const EMPTY_MESSAGES: ReturnType<
  typeof useChatStore.getState
>["messages"][number] = [];
export default function MessageScreen() {
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;
  const { selected, setSelected, startChat, starting, startError, clearStartError, sendMessage, sendTyping, connection, error, loadingConversations, loadingMessages, retry, reloadConversations } = useChat();
  const conversations = useConversationItems();
  // Rời trang thì bỏ chọn: lần sau vào chỉ thấy danh sách, tin mới không tự thành đã đọc.
  useFocusEffect(useCallback(() => () => setSelected(null), [setSelected]));
  const rawMessages = useChatStore((state) =>
    selected
      ? (state.messages[Number(selected.id)] ?? EMPTY_MESSAGES)
      : EMPTY_MESSAGES,
  );
  const typing = useChatStore((state) =>
    selected ? state.typing[Number(selected.id)] : null,
  );
  const [dialog, setDialog] = useState<"info" | "vault" | null>(null);
  const [flash, setFlash] = useState("");

  const current = selected ? { ...selected, ...(conversations.find((c) => c.id === selected.id) ?? {}) } : null;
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

  const handleDelete = async (messageId: string, scope: DeleteMessageScope) => {
    if (!selected) return;
    const conversationId = Number(selected.id);
    await deleteMessage(Number(messageId), scope);
    useChatStore.getState().applyDelete(conversationId, Number(messageId), scope);
  };

  const list = (
      <ConversationList
        items={conversations}
        loading={loadingConversations}
        error={
          startError || error || (connection === "disconnected" ? "Đang mất kết nối realtime" : null)
        }
        selectedId={selected?.id}
        onSelect={setSelected}
        onRetry={startError ? clearStartError : retry}
        onStartChat={startChat}
        startingId={starting}
        headerRight={(
          <Pressable onPress={() => setDialog("vault")} accessibilityRole="button" accessibilityLabel="Kho trò chuyện ẩn"
            style={(st) => [styles.iconBtn, smooth, hoverFill(st, colors.secondary)]}>
            <Ionicons name="lock-closed" size={18} color={colors.text} />
          </Pressable>
        )}
        top={flash ? <Text style={{ color: colors.success, fontWeight: "600", marginBottom: 6 }}>{flash}</Text> : null}
      />
  );
  const chat = (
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
  );

  return (
    <View style={[styles.fill, { backgroundColor: colors.bg }]}>
      {/* Hộp thoại chỉ gắn khi mở: không gọi API thừa lúc tải trang, và mỗi lần mở là trạng thái mới. */}
      {dialog === "vault" ? <HiddenVault visible onClose={() => setDialog(null)} onOpen={setSelected} onChanged={() => void reloadConversations()} /> : null}
      {current && dialog === "info" ? (
        <ConversationInfoModal key={current.id} conversation={current} visible onClose={() => setDialog(null)}
          onHidden={(msg) => { setFlash(msg); setDialog(null); setSelected(null); void reloadConversations(); }} />
      ) : null}
      {isWide ? (
        // Như Messenger: cột trái liền mép (giống Bạn bè, Đóng góp…), khung chat trắng chiếm phần còn lại.
        <View style={styles.wide}>
          <SidePanel scroll={false}>{list}</SidePanel>
          <View style={[styles.main, { paddingTop: HEADER_HEIGHT }]}>{chat}</View>
        </View>
      ) : (
        <View style={[styles.root, { paddingTop: HEADER_HEIGHT + 16 }]}>
          <GlassCard style={styles.full}>{selected ? chat : list}</GlassCard>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  root: { flex: 1, flexDirection: "row", gap: 16, padding: 16 },
  wide: { flex: 1, flexDirection: "row" },
  main: { flex: 1, backgroundColor: colors.card, paddingHorizontal: 16, paddingBottom: 16 },
  full: { flex: 1 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
});
