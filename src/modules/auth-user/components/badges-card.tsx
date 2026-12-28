import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { getBadge, listMyBadges, listUserBadges, TIER, TRIGGER, type Badge } from '@/modules/auth-user/api/extra';
import { Card } from '@/components/card';
import { H2 } from '@/components/heading';
import { hoverBg, smooth, type Interaction, hoverFill } from '@/components/interaction';
import { Muted } from '@/components/muted';
import { useLoad } from '@/hooks/use-load';
import { colors, font, radius } from '@/theme';
import { fmtDate } from '@/utils/format-date';
import { go } from '@/utils/navigation';

/** Biểu tượng huy hiệu: ảnh nếu có, không có hoặc link hỏng thì huy chương tô màu theo cấp bậc. */
export function BadgeIcon({ b, size = 48 }: { b: Badge; size?: number }) {
  const [failed, setFailed] = useState<string>();
  const color = b.tier ? TIER[b.tier].color : colors.primary;
  if (b.iconUrl && failed !== b.iconUrl) return <Image onError={() => setFailed(b.iconUrl)} source={{ uri: b.iconUrl }} style={{ width: size, height: size, borderRadius: size / 2, opacity: b.active ? 1 : 0.5 }} />;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: `${color}22`, alignItems: 'center', justifyContent: 'center', opacity: b.active ? 1 : 0.5 }}>
      <Ionicons name="medal" size={size * 0.58} color={color} />
    </View>
  );
}

/** Hộp thoại chi tiết huy hiệu (GET /badges/{id}): cấp bậc, mô tả, cách đạt, số người đã đạt. */
export function BadgeDetail({ badge, onClose }: { badge: Badge | null; onClose: () => void }) {
  const detail = useLoad(() => (badge ? getBadge(badge.id) : Promise.resolve(undefined)), [badge?.id]);
  const b = { ...badge, ...detail.data } as Badge;
  return (
    <Modal visible={!!badge} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Đóng" />
        {badge ? (
          <View style={s.dialog}>
            <BadgeIcon b={b} size={88} />
            <Text style={s.name}>{b.name}</Text>
            {b.tier ? <Text style={{ color: TIER[b.tier].color, fontWeight: '700' }}>Hạng {TIER[b.tier].label}</Text> : null}
            {b.description ? <Text style={s.desc}>{b.description}</Text> : null}
            {detail.loading && !detail.data ? <ActivityIndicator color={colors.primary} /> : null}
            {b.trigger ? <Muted>Cách đạt: {TRIGGER[b.trigger] ?? b.trigger}</Muted> : null}
            {b.totalEarned !== undefined ? <Muted>{b.totalEarned} người đã đạt huy hiệu này</Muted> : null}
            {badge.earnedAt ? <Muted>Đạt được ngày {fmtDate(badge.earnedAt)}</Muted> : null}
            {!b.active ? <Text style={{ color: colors.warning }}>Huy hiệu này đã ngừng trao.</Text> : null}
            <Pressable onPress={onClose} style={(st) => [s.close, smooth, hoverFill(st, colors.secondary)]} accessibilityRole="button">
              <Text style={{ fontWeight: '600', color: colors.text }}>Đóng</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

/** Thẻ "Huy hiệu" trên trang cá nhân: của tôi (GET /badges/me) hoặc của người khác (GET /badges/users/{id}). */
export function BadgesCard({ userId }: { userId?: string }) {
  const { data, loading, error } = useLoad(() => (userId ? listUserBadges(userId) : listMyBadges()), [userId]);
  const [open, setOpen] = useState<Badge | null>(null);
  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <H2>Huy hiệu{data?.length ? ` (${data.length})` : ''}</H2>
        <Pressable onPress={() => go('/account/badges')} accessibilityRole="link">
          {(st) => <Text style={{ color: colors.primary, textDecorationLine: (st as Interaction).hovered ? 'underline' : 'none' }}>Tất cả huy hiệu</Text>}
        </Pressable>
      </View>
      {loading && !data ? <ActivityIndicator color={colors.primary} /> : null}
      {error ? <Muted>{error}</Muted> : null}
      {data && !data.length ? <Muted>{userId ? 'Chưa có huy hiệu nào.' : 'Bạn chưa có huy hiệu nào. Đóng góp câu hỏi và tham gia trò chơi để nhận huy hiệu.'}</Muted> : null}
      <View style={s.grid}>
        {data?.map((b) => (
          <Pressable key={b.id} onPress={() => setOpen(b)} accessibilityRole="button" accessibilityLabel={b.name} style={(st) => [s.item, smooth, hoverBg(st)]}>
            <BadgeIcon b={b} />
            <Text style={s.itemName} numberOfLines={2}>{b.name}</Text>
          </Pressable>
        ))}
      </View>
      <BadgeDetail badge={open} onClose={() => setOpen(null)} />
    </Card>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  item: { width: 92, alignItems: 'center', gap: 4, padding: 6, borderRadius: radius.lg },
  itemName: { fontSize: font.xs, fontWeight: '600', color: colors.text, textAlign: 'center' },
  backdrop: { flex: 1, backgroundColor: colors.scrim, alignItems: 'center', justifyContent: 'center', padding: 16 },
  dialog: {
    width: '100%', maxWidth: 380, backgroundColor: colors.card, borderRadius: radius.lg, padding: 20, alignItems: 'center', gap: 8,
    shadowColor: colors.shadow, shadowOpacity: 0.25, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 12,
  },
  name: { fontSize: font.xl, fontWeight: '700', color: colors.text, textAlign: 'center' },
  desc: { fontSize: font.md, color: colors.text, textAlign: 'center' },
  close: { marginTop: 8, paddingHorizontal: 24, paddingVertical: 10, borderRadius: radius.pill },
});
