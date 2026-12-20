import { Pressable, StyleSheet, Text } from 'react-native';
import { smooth, type Interaction } from '@/components/interaction';
import { colors, hoverOf, radius } from '@/theme';

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!active }}
      style={(s) => [styles.chip, smooth, { backgroundColor: active ? colors.primarySoft : (s as Interaction).hovered ? hoverOf[colors.secondary] : colors.secondary }]}
    >
      <Text style={{ color: active ? colors.primary : colors.text, fontWeight: '600', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { paddingVertical: 8, paddingHorizontal: 15, borderRadius: radius.pill },
});
