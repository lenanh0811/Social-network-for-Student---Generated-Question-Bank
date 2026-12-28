import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';
import { smooth, type Interaction } from '@/components/interaction';
import { Text } from '@/components/text';
import { colors, hoverOf, radius } from '@/theme';
import type { IconName } from '@/types';

/** Nhãn chọn (bộ lọc, lựa chọn ngắn). */
export function Chip({ label, icon, active, onPress }: { label: string; icon?: IconName; active?: boolean; onPress?: () => void }) {
  const fg = active ? colors.primary : colors.text;
  return (
    <Pressable
      onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!active }}
      style={(s) => [styles.chip, smooth, { backgroundColor: active ? colors.primarySoft : (s as Interaction).hovered ? hoverOf[colors.secondary] : colors.secondary }]}
    >
      {icon ? <Ionicons name={icon} size={16} color={fg} /> : null}
      <Text style={{ color: fg, fontWeight: active ? '600' : '400', flexShrink: 1 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.pill },
});
