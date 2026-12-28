import { Ionicons } from "@expo/vector-icons";
import { usePathname } from "expo-router";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { appear, hoverBg, hoverFill, smooth } from "@/components/interaction";
import { openPage } from "@/components/open-page";
import { Text } from "@/components/text";
import { toConversationItem } from "@/modules/messaging-notification/api/adapters";
import { useChat } from "@/modules/messaging-notification/hooks/chat-context";
import { useChatStore } from "@/modules/messaging-notification/store/chat-store";
import { colors, font, glass, radius } from "@/theme";
import { Avatar } from "./avatar";

const SHOW_MS = 6000;

/** Khung báo tin nhắn mới ở góc phải dưới, bấm vào để mở cuộc trò chuyện. Ở trang Tin nhắn thì không hiện. */
export function MessagePopup() {
  const path = usePathname();
  const { setSelected } = useChat();
  const message = useChatStore((state) => state.incoming);
  const conversation = useChatStore((state) =>
    state.conversations.find((c) => c.conversationId === state.incoming?.conversationId));
  const onMessagesPage = path.startsWith("/messages");
  const close = () => useChatStore.getState().setIncoming(null);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(close, onMessagesPage ? 0 : SHOW_MS);
    return () => clearTimeout(timer);
  }, [message, onMessagesPage]);

  if (!message || !conversation || onMessagesPage) return null;
  const open = () => { close(); setSelected(toConversationItem(conversation)); openPage(path, "/messages"); };
  return (
    <View key={message.messageId} style={[styles.card, appear]} accessibilityRole="alert">
      <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={`Mở tin nhắn của ${conversation.displayName}`}
        style={(s) => [styles.row, smooth, hoverBg(s)]}>
        <Avatar name={conversation.displayName} uri={conversation.displayAvatarUrl} size={48} />
        <View style={styles.body}>
          <Text style={styles.name} numberOfLines={1}>{conversation.displayName}</Text>
          <Text style={styles.text} numberOfLines={2}>{message.content || "Đã gửi một tệp đính kèm"}</Text>
        </View>
      </Pressable>
      <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Đóng" style={(s) => [styles.close, smooth, hoverFill(s, colors.secondary)]}>
        <Ionicons name="close" size={16} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { position: "absolute", right: 24, bottom: 24, width: 340, zIndex: 40, padding: 8, borderRadius: radius.md, backgroundColor: colors.card, ...glass.shadow, shadowOpacity: 0.25, shadowRadius: 12, elevation: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 8, paddingRight: 40, borderRadius: radius.md },
  body: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontSize: font.md, fontWeight: "700", color: colors.text },
  text: { fontSize: font.md, color: colors.muted },
  close: { position: "absolute", top: 14, right: 14, width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
});
