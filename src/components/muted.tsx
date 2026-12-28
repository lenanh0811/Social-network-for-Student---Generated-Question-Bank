import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '@/components/text';
import { colors, font } from '@/theme';

/** Chữ phụ nhỏ, màu xám. */
export function Muted({ children, style }: { children: ReactNode; style?: object }) {
  return <Text style={[styles.muted, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  muted: { fontSize: font.sm, color: colors.muted },
});
