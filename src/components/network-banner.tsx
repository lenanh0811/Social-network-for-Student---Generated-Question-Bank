import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { useOnline } from '@/api/network';
import { colors, font, radius } from '@/theme';

/** Thanh báo mất mạng, nổi ở đáy mọi màn hình; tự ẩn khi có mạng lại. */
export function NetworkBanner() {
  if (useOnline()) return null;
  return (
    <View style={s.wrap} pointerEvents="none">
      <View style={s.banner} accessibilityRole="alert">
        <Ionicons name="cloud-offline-outline" size={20} color={colors.onPrimary} />
        <Text style={s.text}>Mất kết nối mạng. Nội dung có thể chưa được cập nhật.</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 12, right: 12, bottom: 72, alignItems: 'center', zIndex: 100 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.text, borderRadius: radius.md, paddingHorizontal: 16, paddingVertical: 12 },
  text: { color: colors.onPrimary, fontSize: font.md, fontWeight: '600', flexShrink: 1 },
});
