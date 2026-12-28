import { Ionicons } from "@expo/vector-icons";
import { usePathname } from "expo-router";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { Glass } from "@/components/glass";
import { hoverBg, smooth } from "@/components/interaction";
import { openPage } from "@/components/open-page";
import { useChat } from "@/modules/messaging-notification/hooks/chat-context";
import { useConversationItems } from "@/modules/messaging-notification/hooks/use-conversation-items";
import { colors, radius } from "@/theme";
import { ConversationList } from "./conversation-list";

/**
 * Bảng "Đoạn chat" mở từ icon Tin nhắn. Chỉ xem danh sách thì tin vẫn là chưa đọc;
 * bấm vào một người mới sang trang Tin nhắn và tính là đã đọc.
 */
export function MessagePopover({ top, onClose }: { top: number; onClose: () => void }) {
  const path = usePathname();
  const { width, height } = useWindowDimensions();
  const { setSelected, startChat, starting, startError, clearStartError, error, connection, loadingConversations, retry } = useChat();
  const items = useConversationItems();
  const openMessages = () => { onClose(); openPage(path, "/messages"); };
  return (
    <View style={[StyleSheet.absoluteFill, styles.layer]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Đóng đoạn chat" />
      <Glass style={[styles.panel, { top: top + 4, width: Math.min(380, width - 20), height: Math.min(640, height - top - 24) }]}>
        <ConversationList
          title="Đoạn chat"
          items={items}
          loading={loadingConversations && !items.length}
          error={startError || error || (connection === "disconnected" ? "Đang mất kết nối realtime" : null)}
          onRetry={startError ? clearStartError : retry}
          onSelect={(conversation) => { setSelected(conversation); openMessages(); }}
          onStartChat={(person) => void startChat(person).then((ok) => { if (ok) openMessages(); })}
          startingId={starting}
          headerRight={(
            <Pressable onPress={openMessages} accessibilityRole="button" accessibilityLabel="Mở trang Tin nhắn"
              style={(st) => [styles.iconBtn, smooth, hoverBg(st)]}>
              <Ionicons name="expand" size={20} color={colors.muted} />
            </Pressable>
          )}
        />
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { zIndex: 30 },
  panel: { position: "absolute", right: 10, borderRadius: radius.lg, padding: 12, paddingBottom: 4, shadowOpacity: 0.25, shadowRadius: 12, elevation: 8 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
});
