import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { smooth, type Interaction } from '@/components/interaction';
import { colors, font, radius } from '@/theme';

/**
 * Thanh tab ngang kiểu Facebook (trang cá nhân, bạn bè…): tab đang chọn chữ xanh + gạch chân xanh,
 * tab khác nền xám nhạt khi rê chuột. Dùng cho chuyển trang con; chọn giá trị trong form thì dùng <Segmented>.
 */
export function TabBar<T extends string>({ value, options, onChange }: {
  value: T; options: readonly { value: T; label: string; count?: number }[]; onChange: (v: T) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bar} accessibilityRole="tablist">
      {options.map((o) => {
        const on = value === o.value;
        return (
          <View key={o.value} style={[styles.tab, on && styles.tabOn]}>
            <Pressable
              onPress={() => onChange(o.value)} accessibilityRole="tab" accessibilityState={{ selected: on }}
              style={(s) => {
                const { hovered, pressed } = s as Interaction;
                return [styles.inner, smooth, { backgroundColor: on ? 'transparent' : pressed ? colors.pressed : hovered ? colors.hover : 'transparent' }];
              }}
            >
              <Text style={[styles.label, { color: on ? colors.primary : colors.muted }]}>{o.label}</Text>
              {o.count ? (
                <View style={[styles.count, on && { backgroundColor: colors.primary }]}>
                  <Text style={[styles.countText, on && { color: colors.onPrimary }]}>{o.count > 99 ? '99+' : o.count}</Text>
                </View>
              ) : null}
            </Pressable>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingHorizontal: 4 },
  // Gạch chân nằm ở khung ngoài, nền hover ở khung trong để gạch chân luôn thẳng, không bị bo góc.
  tab: { paddingVertical: 4, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabOn: { borderBottomColor: colors.primary },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, height: 48, borderRadius: radius.md },
  label: { fontWeight: '600', fontSize: font.md },
  count: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.secondary },
  countText: { fontSize: font.xs, fontWeight: '700', color: colors.text },
});
