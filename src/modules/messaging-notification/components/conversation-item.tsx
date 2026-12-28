import { View, Pressable, StyleSheet } from 'react-native';
import { navRow, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import { colors, font } from '@/theme';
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
      style={(st) => [styles.item, smooth, navRow(st, { active })]}
      onPress={() => onPress(data)}
    >
      <Avatar name={data.name} uri={data.avatarUrl} online={data.online} />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {data.name}
        </Text>
        <View style={styles.line}>
          <Text style={[styles.preview, unread && styles.previewUnread]} numberOfLines={1}>
            {data.lastMessage || "Chưa có tin nhắn"}
          </Text>
          {data.time ? <Text style={styles.time}> · {data.time}</Text> : null}
        </View>
      </View>
      {unread ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{data.unreadCount}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 8,
    paddingRight: 16,
  },
  body: { flex: 1, minWidth: 0 },
  line: { flexDirection: "row", alignItems: "center", marginTop: 2 },
  name: { fontSize: font.md, fontWeight: "600", color: colors.text },
  preview: { flexShrink: 1, fontSize: font.md, color: colors.muted },
  previewUnread: { color: colors.text, fontWeight: "600" },
  time: { flexShrink: 0, fontSize: font.md, color: colors.muted },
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
