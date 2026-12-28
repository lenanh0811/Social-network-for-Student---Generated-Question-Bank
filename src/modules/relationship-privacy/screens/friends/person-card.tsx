import { useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { initialsOf } from '@/components/avatar';
import { smooth, type Interaction } from '@/components/interaction';
import type { Person } from '@/modules/relationship-privacy/api/types';
import { colors, font, glass, radius } from '@/theme';
import { hueOf } from '@/utils/hue';
import { go } from '@/utils/navigation';

/**
 * Thẻ người dùng kiểu trang Bạn bè của Facebook: ảnh vuông lớn, tên, dòng phụ (bạn chung…), các nút xếp dọc.
 * `width` do <CardGrid> tính để các thẻ trong lưới bằng nhau.
 */
export function PersonCard({ person, subtitle, width, children }: { person: Person; subtitle?: string; width: number; children?: ReactNode }) {
  const [failed, setFailed] = useState(false);
  const hue = hueOf(person.name.trim());
  return (
    <View style={[styles.card, { width }]}>
      <Pressable onPress={() => go(`/users/${person.id}`)} accessibilityRole="link" accessibilityLabel={`Xem trang cá nhân ${person.name}`}>
        {(s) => {
          const hovered = (s as Interaction).hovered;
          return (
            <>
              <View style={[styles.photo, { backgroundColor: hue.bg }]}>
                {person.avatarUrl && !failed
                  ? <Image source={{ uri: person.avatarUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" onError={() => setFailed(true)} />
                  : <Text style={[styles.initials, { color: hue.fg, fontSize: width * 0.26 }]}>{initialsOf(person.name)}</Text>}
                <View style={[StyleSheet.absoluteFill, smooth, { backgroundColor: hovered ? colors.tint : 'transparent' }]} />
              </View>
              <View style={styles.head}>
                <Text style={[styles.name, hovered && { textDecorationLine: 'underline' }]} numberOfLines={1}>{person.name}</Text>
                {/* Luôn giữ chỗ dòng phụ để các nút trong một hàng thẳng nhau. */}
                <Text style={styles.sub} numberOfLines={1}>{subtitle || ' '}</Text>
              </View>
            </>
          );
        }}
      </Pressable>
      {children ? <View style={styles.actions}>{children}</View> : <View style={{ height: 12 }} />}
    </View>
  );
}

/** Lưới thẻ tự chia số cột theo bề rộng (thẻ tối thiểu `min` px), các thẻ rộng bằng nhau. */
export function CardGrid<T>({ items, render, min = 230 }: { items: T[]; render: (item: T, width: number) => ReactNode; min?: number }) {
  const [w, setW] = useState(0);
  const gap = 12;
  const cols = Math.max(2, Math.floor((w + gap) / (min + gap)));
  const cardW = w ? Math.floor((w - gap * (cols - 1)) / cols) : 0;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={styles.grid}>
      {cardW ? items.map((it) => render(it, cardW)) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: glass.border, ...glass.shadow },
  photo: { aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  initials: { fontWeight: '600' },
  head: { paddingHorizontal: 12, paddingTop: 10, gap: 2 },
  name: { fontSize: font.lg, fontWeight: '600', color: colors.text },
  sub: { fontSize: font.sm, color: colors.muted },
  actions: { flexDirection: 'row', flexWrap: 'wrap', padding: 12, paddingTop: 10, gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
