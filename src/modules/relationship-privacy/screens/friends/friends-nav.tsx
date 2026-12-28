import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { hoverBg, smooth } from '@/components/interaction';
import { colors } from '@/theme';
import type { IconName } from '@/types';

export type FriendsView = 'home' | 'requests' | 'friends' | 'followers' | 'following';

export const NAV: { value: FriendsView; label: string; icon: IconName }[] = [
  { value: 'home', label: 'Trang chủ', icon: 'people' },
  { value: 'requests', label: 'Lời mời kết bạn', icon: 'person-add' },
  { value: 'friends', label: 'Tất cả bạn bè', icon: 'list' },
  { value: 'followers', label: 'Người theo dõi', icon: 'person' },
  { value: 'following', label: 'Đang theo dõi', icon: 'eye' },
];

/** Cột trái của trang Bạn bè (thay sidebar chung, như Facebook): tiêu đề + danh sách mục, mục đang chọn có icon nền xanh. */
export function FriendsNav({ value, onChange, requests, top }: {
  value: FriendsView; onChange: (v: FriendsView) => void; requests?: number; top: number;
}) {
  return (
    <View style={[s.panel, { paddingTop: top + 12 }]}>
      <Text style={s.title} accessibilityRole="header">Bạn bè</Text>
      <ScrollView contentContainerStyle={{ gap: 2 }} showsVerticalScrollIndicator={false}>
        {NAV.map((n) => {
          const on = value === n.value;
          return (
            <Pressable
              key={n.value} onPress={() => onChange(n.value)} accessibilityRole="tab" accessibilityState={{ selected: on }}
              style={(st) => [s.item, smooth, on ? { backgroundColor: colors.hover } : hoverBg(st)]}
            >
              <View style={[s.icon, on && { backgroundColor: colors.primary }]}>
                <Ionicons name={n.icon} size={20} color={on ? colors.onPrimary : colors.text} />
              </View>
              <Text style={s.label} numberOfLines={1}>{n.label}</Text>
              {n.value === 'requests' && requests ? <View style={s.badge}><Text style={s.badgeText}>{requests > 99 ? '99+' : requests}</Text></View> : null}
              {n.value === 'home' ? null : <Ionicons name="chevron-forward" size={20} color={colors.muted} />}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  panel: { width: 360, backgroundColor: colors.card, paddingHorizontal: 8, borderRightWidth: 1, borderRightColor: colors.hoverOnBg, shadowColor: colors.shadow, shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 1, height: 0 } },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, paddingHorizontal: 8, paddingBottom: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, paddingVertical: 8, borderRadius: 999 },
  icon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, fontSize: 17, fontWeight: '600', color: colors.text },
  badge: { minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6, backgroundColor: colors.badge, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: colors.onPrimary, fontSize: 12, fontWeight: '700' },
});
