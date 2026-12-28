import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { font, radius } from '@/theme';

export function Badge({ label, fg, bg }: { label: string; fg: string; bg: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}><Text style={{ color: fg, fontSize: font.xs, fontWeight: '600' }}>{label}</Text></View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingVertical: 3, paddingHorizontal: 10, borderRadius: radius.sm, alignSelf: 'flex-start' },
});
