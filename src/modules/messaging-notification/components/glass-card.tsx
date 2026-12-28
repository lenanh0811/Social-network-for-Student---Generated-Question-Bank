import { StyleSheet, View, type ViewProps } from "react-native";
import { glass, radius } from '@/theme';

export function GlassCard({ style, ...props }: ViewProps) {
  return <View style={[styles.card, style]} {...props} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: glass.tint,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: glass.border,
    padding: 16,
    ...glass.shadow,
    elevation: 4,
  },
});
