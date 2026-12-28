import { Ionicons } from '@expo/vector-icons';
import { router, Stack, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { hoverBg, smooth } from '@/components/interaction';
import { parentOf } from '@/components/sections';
import { Text } from '@/components/text';
import { colors, font } from '@/theme';

/** Đầu trang con: nút quay lại và tiêu đề, nằm ngay trên cột nội dung (navbar chung vẫn ở trên cùng). */
export function Header({ title }: { title: string }) {
  const path = usePathname();
  return (
    <>
      <Stack.Screen options={{ title }} />
      <View style={s.row}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace(parentOf(path) as never))}
          accessibilityRole="button" accessibilityLabel="Quay lại" hitSlop={8}
          style={(st) => [s.back, smooth, hoverBg(st, { base: colors.secondary })]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>
        <Text style={s.title} numberOfLines={1} accessibilityRole="header">{title}</Text>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  back: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: font.xxl, fontWeight: '700' },
});
