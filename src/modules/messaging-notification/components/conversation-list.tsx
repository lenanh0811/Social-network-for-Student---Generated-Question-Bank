import { useMemo, useState, type ReactNode } from "react";
import { View, TextInput, FlatList, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { Text } from '@/components/text';
import { Ionicons } from "@expo/vector-icons";
import { colors, font, glass, radius } from '@/theme';
import { ConversationItemData } from "@/modules/messaging-notification/api/types/types";
import { ConversationItem } from "@/modules/messaging-notification/components/conversation-item";
import { Avatar } from "@/components/avatar";
import { ErrorBox } from "@/components/error-box";
import { hoverBg, smooth } from "@/components/interaction";
import { useLoad } from "@/hooks/use-load";
import { listFriends } from "@/modules/relationship-privacy/api/client";
import type { Person } from "@/modules/relationship-privacy/api/types";

/** Bỏ dấu tiếng Việt để tìm "hieu" vẫn ra "Hiếu". */
const fold = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().trim();

type Props = {
  items: ConversationItemData[];
  loading?: boolean;
  error?: string | null;
  selectedId?: string | null;
  onSelect: (data: ConversationItemData) => void;
  onRetry?: () => void;
  /** Bấm một người bạn trong kết quả tìm kiếm: mở (hoặc tạo) cuộc trò chuyện 1-1. */
  onStartChat?: (person: Person) => void;
  /** ID người đang được mở cuộc trò chuyện (hiện vòng xoay). */
  startingId?: string | null;
  /** Nút cạnh tiêu đề "Tin nhắn" (kho ẩn). */
  headerRight?: ReactNode;
  /** Nội dung phía trên danh sách (thông báo ngắn). */
  top?: ReactNode;
};

export function ConversationList({
  items,
  loading,
  error,
  selectedId,
  onSelect,
  onRetry,
  onStartChat,
  startingId,
  headerRight,
  top,
}: Props) {
  const [query, setQuery] = useState("");
  const q = fold(query);
  const friends = useLoad(listFriends);

  const filtered = useMemo(
    () => items.filter((c) => fold(c.name).includes(q)),
    [items, q],
  );
  // Khi đang tìm: thêm bạn bè có tên khớp, trừ người đã có cuộc trò chuyện hiện trong danh sách ở trên.
  const people = useMemo(() => {
    if (!q || !onStartChat) return [];
    const shown = new Set(filtered.map((c) => fold(c.name)));
    return (friends.data?.items ?? []).filter((p) => fold(p.name).includes(q) && !shown.has(fold(p.name)));
  }, [q, onStartChat, friends.data, filtered]);

  return (
    <View style={styles.container}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <Text style={[styles.title, { marginBottom: 0 }]}>Tin nhắn</Text>
        {headerRight}
      </View>

      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm cuộc trò chuyện hoặc bạn bè..."
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
        />
      </View>

      {loading ? (
        <ActivityIndicator style={styles.state} color={colors.primary} />
      ) : error && !q ? (
        <View style={{ padding: 12 }}><ErrorBox message={error} onRetry={onRetry} /></View>
      ) : (
        <>
        {error ? <Text style={styles.errorLine} numberOfLines={2}>{error}</Text> : null}
        {q ? null : top}
        <FlatList
          data={filtered}
          ListFooterComponent={
            people.length ? (
              <View>
                <Text style={styles.section}>Bạn bè</Text>
                {people.map((p) => (
                  <Pressable
                    key={p.id} onPress={() => { onStartChat?.(p); setQuery(""); }} disabled={!!startingId}
                    accessibilityRole="button" accessibilityLabel={`Nhắn tin với ${p.name}`}
                    style={(st) => [styles.person, smooth, hoverBg(st)]}
                  >
                    <Avatar name={p.name} uri={p.avatarUrl} size={44} online={p.online} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.personName} numberOfLines={1}>{p.name}</Text>
                      <Text style={styles.personHint}>Bắt đầu trò chuyện</Text>
                    </View>
                    {startingId === p.id ? <ActivityIndicator color={colors.primary} /> : null}
                  </Pressable>
                ))}
              </View>
            ) : undefined
          }
          keyExtractor={(c) => c.id}
          renderItem={({ item }) => (
            <ConversationItem
              data={item}
              active={item.id === selectedId}
              onPress={onSelect}
            />
          )}
          ListEmptyComponent={
            <View style={styles.state}>
              <Ionicons
                name="chatbubbles-outline"
                size={40}
                color={colors.primary}
              />
              <Text style={styles.stateText}>
                {q ? (people.length ? "Không có cuộc trò chuyện nào khớp" : "Không tìm thấy cuộc trò chuyện hay bạn bè nào") : "Chưa có cuộc trò chuyện nào"}
              </Text>
              {q ? null : <Text style={styles.stateHint}>Gõ tên một người bạn vào ô tìm kiếm để bắt đầu nhắn tin.</Text>}
            </View>
          }
        />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: font.xl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: glass.tintStrong,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    height: 42,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: glass.border,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: font.md,
    outlineStyle: "none" as any,
  },
  state: { alignItems: "center", marginTop: 40, gap: 10 },
  stateText: { color: colors.muted, fontSize: font.md, textAlign: "center" },
  errorLine: { color: colors.danger, fontSize: font.sm, paddingHorizontal: 8, marginBottom: 4 },
  stateHint: { color: colors.muted, fontSize: font.sm, textAlign: "center", paddingHorizontal: 16 },
  section: { fontSize: font.md, fontWeight: "700", color: colors.text, marginTop: 12, marginBottom: 4, paddingHorizontal: 8 },
  person: { flexDirection: "row", alignItems: "center", gap: 12, padding: 8, borderRadius: radius.md },
  personName: { fontSize: font.md, fontWeight: "600", color: colors.text },
  personHint: { fontSize: font.sm, color: colors.muted },
});
