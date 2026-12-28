import { View, Pressable, StyleSheet } from 'react-native';
import { hoverBg, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import { colors, font, glass, radius } from '@/theme';
import { ConversationItemData } from "@/modules/messaging-notification/api/types/types";
import { Avatar } from "@/modules/messaging-notification/components/avatar";

type Props = {
  data: ConversationItemData;
  active?: boolean;
  onPress: (data: ConversationItemData) => void;
};

export function ConversationItem({ data, active, onPress }: Props) {
  const unread = (data.unreadCount ?? 0) > 0;
  return (
    <Pressable
      accessibilityRole="button"
      style={(st) => [styles.item, smooth, active ? styles.active : hoverBg(st)]}
      onPress={() => onPress(data)}
    >
      <Avatar name={data.name} uri={data.avatarUrl} online={data.online} />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {data.name}
        </Text>
        <Text
          style={[styles.preview, unread && styles.previewUnread]}
          numberOfLines={1}
        >
          {data.lastMessage || "Chưa có tin nhắn"}
        </Text>
      </View>
      <View style={styles.meta}>
        {!!data.time && <Text style={styles.time}>{data.time}</Text>}
        {unread && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{data.unreadCount}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 10,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "transparent",
  },
  active: {
    backgroundColor: glass.tintStrong,
    borderColor: glass.border,
  },
  body: { flex: 1 },
  name: { fontSize: font.md, fontWeight: "700", color: colors.text },
  preview: { fontSize: font.md, color: colors.muted, marginTop: 2 },
  previewUnread: { color: colors.text, fontWeight: "600" },
  meta: { alignItems: "flex-end", gap: 6 },
  time: { fontSize: font.xs, color: colors.muted },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: colors.card, fontSize: font.xs, fontWeight: "700" },
});
