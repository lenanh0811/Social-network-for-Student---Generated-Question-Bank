import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';
import { hoverFill, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import { colors, radius } from '@/theme';
import type { IconName } from '@/types';

/** Nhãn chọn (bộ lọc, lựa chọn ngắn). */
export function Chip({ label, icon, active, disabled, onPress }: { label: string; icon?: IconName; active?: boolean; disabled?: boolean; onPress?: () => void }) {
  const fg = active ? colors.onSelected : colors.text;
  return (
    <Pressable
      onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ selected: !!active, disabled }}
      style={(s) => [styles.chip, smooth, hoverFill(s, active ? colors.selected : colors.secondary), disabled && { opacity: 0.45 }]}
    >
      {icon ? <Ionicons name={icon} size={16} color={fg} /> : null}
      <Text style={{ color: fg, fontWeight: active ? '600' : '400', flexShrink: 1 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.pill },
});
