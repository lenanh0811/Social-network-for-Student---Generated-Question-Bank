import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '@/components/text';
import { colors, font } from '@/theme';

export function H1({ children }: { children: ReactNode }) {
  return <Text style={styles.h1}>{children}</Text>;
}
export function H2({ children }: { children: ReactNode }) {
  return <Text style={styles.h2}>{children}</Text>;
}

const styles = StyleSheet.create({
  h1: { fontSize: font.xxl, fontWeight: "700", color: colors.text },
  h2: { fontSize: font.lg, fontWeight: '600', color: colors.text },
});
