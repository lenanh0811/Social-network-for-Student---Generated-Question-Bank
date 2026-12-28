import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '@/components/text';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNotifications } from "@/modules/messaging-notification/hooks/notifications-context";
import { colors, font, hoverOf, radius } from '@/theme';
import { Glass } from "@/components/glass";
import { smooth, type Interaction, hoverBg } from '@/components/interaction';
import type { NotificationItem } from "@/modules/messaging-notification/api/notifications";
import { router } from "expo-router";
import { Empty } from "@/components/empty";
import { ErrorBox } from "@/components/error-box";

/** Trang cần mở khi bấm thông báo. Chỉ các loại đích chắc chắn có trang tương ứng trong app; loại khác chỉ đánh dấu đã đọc. */
const targetHref = (item: NotificationItem) => {
  const t = item.target;
  if (!t) return null;
  const type = t.type.toLowerCase();
  // Thông báo bình luận: mở bài viết và hiện đúng bình luận (GET /comments/{id}/context).
  if (type === "post") return `/posts/${t.targetId}${item.metadata?.source ? `?comment=${item.metadata.source}` : ""}`;
  if (type === "user") return `/users/${t.targetId}`;
  if (type === "conversation") return "/messages";
  return null;
};

export function NotificationPopover() {
  const { items, open, setOpen, unread, loading, error, hasMore, reload, loadMore, markRead, markAllRead } = useNotifications();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  if (!open) return null;
  const top = (Platform.OS === "web" ? 0 : insets.top) + 60;
  const openItem = (item: NotificationItem) => {
    void markRead(item.notificationId);
    const href = targetHref(item);
    if (href) { setOpen(false); router.push(href as never); }
  };
  return <View style={StyleSheet.absoluteFill}>
    <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} accessibilityLabel="Đóng thông báo" />
    <View style={{ position: "absolute", top, right: 10, width: Math.min(380, width - 20), maxHeight: height - top - 20 }}>
      <Glass strong style={{ borderRadius: radius.lg, padding: 12, gap: 12, flexShrink: 1 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontSize: font.lg, fontWeight: '700', color: colors.text }}>Thông báo{unread ? ` (${unread})` : ""}</Text>
          <Pressable onPress={() => void reload()} disabled={loading} accessibilityRole="button" accessibilityLabel="Làm mới thông báo" hitSlop={8} style={(st) => [{ width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" }, smooth, hoverBg(st)]}>
            <Ionicons name="refresh" size={22} color={colors.primary} />
          </Pressable>
        </View>
        {unread > 0 ? (
          <Pressable onPress={() => void markAllRead()} accessibilityRole="button" style={{ alignSelf: "flex-end", marginTop: -6 }}>
            {(st) => <Text style={{ color: colors.primary, fontSize: font.md, fontWeight: "600", textDecorationLine: (st as Interaction).hovered ? "underline" : "none" }}>Đánh dấu tất cả là đã đọc</Text>}
          </Pressable>
        ) : null}
        <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8 }}>
          {items.map((item) => <Pressable key={item.notificationId} onPress={() => openItem(item)} accessibilityRole="button"
            accessibilityLabel={`${item.readAt ? "" : "Chưa đọc. "}${item.title}`}
            style={(st) => {
              const { hovered, pressed } = st as Interaction;
              const base = item.readAt ? "transparent" : colors.primarySoft;
              return [{ flexDirection: "row", gap: 10, padding: 10, borderRadius: radius.md }, smooth,
                { backgroundColor: pressed ? colors.pressed : hovered ? (item.readAt ? colors.hover : hoverOf[colors.primarySoft]) : base }];
            }}>
            {item.iconUrl ? <Image source={{ uri: item.iconUrl }} style={{ width: 40, height: 40, borderRadius: 20 }} /> :
              <Ionicons name="notifications-outline" size={28} color={colors.primary} />}
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ color: colors.text, fontWeight: item.readAt ? "500" : "700" }}>{item.title}</Text>
              <Text style={{ color: colors.text }}>{item.body}</Text>
              {!!item.actor && <Text style={{ color: colors.muted, fontSize: font.xs }}>{item.actor.fullName}</Text>}
              {item.metadata?.confirmedQuestions?.map((question) => <Text key={question.questionId} style={{ color: colors.muted, fontSize: font.xs }}>
                {question.subjectName}: {question.questionSnippet} (+{question.points} điểm)
              </Text>)}
              <Text style={{ color: colors.muted, fontSize: font.xs }}>{new Date(item.createdAt).toLocaleString("vi-VN")}</Text>
            </View>
            {!item.readAt && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary, alignSelf: "center" }} />}
          </Pressable>)}
          {error ? <ErrorBox message={error} onRetry={() => void (items.length && hasMore ? loadMore() : reload())} /> : null}
          {loading && <ActivityIndicator color={colors.primary} />}
          {!loading && !error && !items.length && <Empty icon="notifications-outline" text="Chưa có thông báo." />}
          {hasMore && !error && <Pressable disabled={loading} onPress={() => void loadMore()} accessibilityRole="button" style={(st) => [{ padding: 12, borderRadius: radius.md }, smooth, hoverBg(st)]}>
            <Text style={{ color: colors.primary, textAlign: "center" }}>Tải thêm</Text>
          </Pressable>}
        </ScrollView>
      </Glass>
    </View>
  </View>;
}
