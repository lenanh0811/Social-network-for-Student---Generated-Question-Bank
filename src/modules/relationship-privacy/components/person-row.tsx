import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { Avatar } from '@/components/avatar';
import { hoverBg, smooth, type Interaction } from '@/components/interaction';
import type { Person } from '@/modules/relationship-privacy/api/types';
import { colors, font, radius } from '@/theme';
import { go } from '@/utils/navigation';
import { timeAgo } from '@/utils/time-ago';

/** Giữ tên cũ cho các chỗ đang dùng; logic nằm ở @/utils/time-ago. */
export const ago = timeAgo;

/** Một dòng người dùng: avatar + tên + dòng phụ, bấm để mở hồ sơ; `children` là nút thao tác bên phải. */
export function PersonRow({ person, subtitle, children, last }: {
  person: Person; subtitle?: string; children?: ReactNode; last?: boolean;
}) {
  return (
    <View style={[s.row, !last && s.divider]}>
      <Pressable
        onPress={() => go(`/users/${person.id}`)}
        style={(st) => [s.main, smooth, hoverBg(st)]}
        accessibilityRole="link"
        accessibilityLabel={`Xem hồ sơ ${person.name}`}
      >
        {(st) => (
          <>
            <Avatar name={person.name} uri={person.avatarUrl} size={56} online={person.online} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[s.name, (st as Interaction).hovered && { textDecorationLine: 'underline' }]} numberOfLines={1}>{person.name}</Text>
              {subtitle ? <Text style={s.sub} numberOfLines={1}>{subtitle}</Text> : null}
            </View>
            {children ? null : <Ionicons name="chevron-forward" size={18} color={colors.muted} />}
          </>
        )}
      </Pressable>
      {children ? <View style={s.actions}>{children}</View> : null}
    </View>
  );
}

/** "3 bạn chung · 2 ngày trước" */
export const describe = (p: Person, verb?: string) =>
  [p.role === 'lecturer' ? 'Giảng viên' : p.role === 'admin' ? 'Quản trị viên' : null, p.mutualFriends ? `${p.mutualFriends} bạn chung` : null, p.since ? `${verb ? `${verb} ` : ''}${ago(p.since)}` : null]
    .filter(Boolean).join(' · ');

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4, flexWrap: 'wrap' },
  divider: {},
  main: { flex: 1, minWidth: 180, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: radius.md },
  name: { fontSize: font.lg, fontWeight: '600', color: colors.text },
  sub: { fontSize: font.sm, color: colors.muted },
  actions: { flexDirection: 'row', gap: 8, marginLeft: 'auto' },
});
