import type { ReactNode } from 'react';
import { Pressable, StyleSheet, type ViewStyle } from 'react-native';
import { Glass } from '@/components/glass';
import { hoverBg, smooth } from '@/components/interaction';
import { colors, glass, radius, space } from '@/theme';

/** Khối nội dung trắng bo góc. Có `onPress` thì cả khối bấm được và đổi nền khi rê chuột. */
export function Card({ children, style, onPress }: { children: ReactNode; style?: ViewStyle; onPress?: () => void }) {
  if (!onPress) return <Glass style={[styles.card, style]}>{children}</Glass>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={(s) => [styles.surface, styles.card, smooth, style, hoverBg(s, { base: colors.card })]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  surface: { overflow: 'hidden', borderWidth: 1, borderColor: glass.border, ...glass.shadow },
});
