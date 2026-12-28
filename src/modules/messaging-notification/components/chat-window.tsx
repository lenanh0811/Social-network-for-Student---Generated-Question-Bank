import { useMemo, useState } from "react";
import { View, FlatList, Pressable, ActivityIndicator, StyleSheet, Modal } from 'react-native';
import { hoverBg, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import { Ionicons } from "@expo/vector-icons";
import { colors, font, glass, radius } from '@/theme';
import { ConversationItemData, MessageItemData } from "@/modules/messaging-notification/api/types/types";
import { Avatar } from "@/modules/messaging-notification/components/avatar";
import { MessageBubble } from "@/modules/messaging-notification/components/message-bubble";
import { MessageInput } from "@/modules/messaging-notification/components/message-input";
import type { DeleteMessageScope } from "@/modules/messaging-notification/api/interfaces/messages.interface";
import { Button } from "@/components/button";

type Props = {
  conversation: ConversationItemData | null;
  messages: MessageItemData[];
  loading?: boolean;
  onSend: (text: string) => void;
  onTypingChange?: (typing: boolean) => void;
  typingText?: string;
  onBack?: () => void;
  onDelete?: (id: string, scope: DeleteMessageScope) => Promise<void>;
  /** Mở hộp thoại thông tin cuộc trò chuyện (thành viên nhóm, ẩn…). */
  onOpenInfo?: () => void;
};

export function ChatWindow({
  conversation,
  messages,
  loading,
  onSend,
  onTypingChange,
  typingText,
  onBack,
  onDelete,
  onOpenInfo,
}: Props) {
  const [actionMessage, setActionMessage] = useState<MessageItemData | null>(null);
  const [deleteScope, setDeleteScope] = useState<DeleteMessageScope | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const closeActions = () => { if (!deleting) { setActionMessage(null); setDeleteScope(null); setDeleteError(""); } };
  const confirmDelete = async () => {
    if (!actionMessage || !deleteScope || !onDelete || deleting) return;
    setDeleting(true); setDeleteError("");
    try {
      await onDelete(actionMessage.id, deleteScope);
      setActionMessage(null); setDeleteScope(null);
    } catch (error) { setDeleteError(error instanceof Error ? error.message : "Không thể xoá tin nhắn."); }
    finally { setDeleting(false); }
  };
  // Offset zero is the newest message, so opening a chat requires no scroll.
  const newestFirst = useMemo(() => [...messages].reverse(), [messages]);
  if (!conversation) {
    return (
      <View style={styles.placeholder}>
        <Ionicons
          name="chatbubble-ellipses-outline"
          size={56}
          color={colors.primary}
        />
        <Text style={styles.placeholderTitle}>Chọn một cuộc trò chuyện</Text>
        <Text style={styles.placeholderSub}>
          Tin nhắn của bạn sẽ hiển thị ở đây
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {onBack && (
          <Pressable onPress={onBack} hitSlop={8} accessibilityRole="button" accessibilityLabel="Quay lại" style={(st) => [styles.iconButton, smooth, hoverBg(st)]}>
            <Ionicons name="chevron-back" size={24} color={colors.primary} />
          </Pressable>
        )}
        <Avatar
          name={conversation.name}
          uri={conversation.avatarUrl}
          size={40}
          online={conversation.online}
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.headerName} numberOfLines={1}>
            {conversation.name}
          </Text>
          {conversation.online !== undefined ? (
            <Text style={[styles.headerSub, conversation.online && { color: colors.online }]}>{conversation.online ? "Đang hoạt động" : "Không hoạt động"}</Text>
          ) : null}
        </View>
        {onOpenInfo ? (
          <Pressable onPress={onOpenInfo} hitSlop={8} accessibilityRole="button" accessibilityLabel="Thông tin cuộc trò chuyện" style={(st) => [styles.iconButton, smooth, hoverBg(st)]}>
            <Ionicons name="information-circle" size={28} color={colors.primary} />
          </Pressable>
        ) : null}
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loading} color={colors.primary} />
      ) : (
        <FlatList
          key={`messages-${conversation.id}`}
          inverted
          style={styles.list}
          contentContainerStyle={styles.listContent}
          data={newestFirst}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => <MessageBubble data={item} onActions={onDelete ? () => { setActionMessage(item); setDeleteScope(null); setDeleteError(""); } : undefined} />}
          ListEmptyComponent={
            <Text style={styles.empty}>Hãy bắt đầu cuộc trò chuyện</Text>
          }
        />
      )}

      <Text style={styles.typing}>{typingText || " "}</Text>
      <MessageInput key={`composer-${conversation.id}`} onSend={onSend} onTypingChange={onTypingChange} />
      <Modal visible={!!actionMessage} transparent animationType="fade" onRequestClose={closeActions}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 24, backgroundColor: colors.scrimDark }}>
          <View style={{ width: "100%", maxWidth: 400, backgroundColor: colors.card, borderRadius: radius.lg, padding: 20, gap: 14 }}>
            <Text style={{ fontSize: font.lg, fontWeight: "700", color: colors.text }}>Xoá tin nhắn</Text>
            {deleteScope ? <>
              <Text>{deleteScope === "me" ? "Tin nhắn sẽ chỉ bị xoá ở phía bạn." : "Tin nhắn sẽ được thu hồi với tất cả thành viên."}</Text>
              <Button full title="Xác nhận" variant="danger" onPress={confirmDelete} loading={deleting} />
            </> : <>
              <Button full title="Xoá ở phía tôi" variant="outline" onPress={() => setDeleteScope("me")} />
              {actionMessage?.mine && !actionMessage.revoked ? <Button full title="Thu hồi với mọi người" variant="danger" onPress={() => setDeleteScope("everyone")} /> : null}
            </>}
            {!!deleteError && <Text accessibilityRole="alert" style={{ color: colors.danger }}>{deleteError}</Text>}
            <Button full title="Huỷ" variant="outline" onPress={closeActions} disabled={deleting} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  iconButton: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: glass.edge,
  },
  headerSub: { fontSize: font.xs, color: colors.muted },
  headerName: {
    fontSize: font.lg,
    fontWeight: "700",
    color: colors.text,
  },
  list: { flex: 1 },
  listContent: { paddingVertical: 12, flexGrow: 1 },
  loading: { flex: 1 },
  empty: { textAlign: "center", color: colors.muted, marginTop: 40 },
  typing: { color: colors.muted, fontSize: font.xs, height: 20, marginTop: 4 },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  placeholderTitle: { fontSize: font.lg, fontWeight: "700", color: colors.text },
  placeholderSub: { color: colors.muted },
});
