import { Platform, View } from 'react-native';
import { appear } from '@/components/interaction';
import { Text } from '@/components/text';
import { colors, font, radius } from '@/theme';

const W = 180;

/**
 * Nhãn nhỏ nền tối hiện dưới một nút chỉ có biểu tượng khi rê chuột (chỉ web). Đặt bên trong `Pressable`, vẽ khi `hovered`.
 * `size`: bề rộng nút. `align="right"`: canh mép phải, dùng cho nút sát mép màn hình.
 */
export function Tooltip({ label, size, top, align = 'center' }: { label: string; size: number; top: number; align?: 'center' | 'right' }) {
  if (Platform.OS !== 'web') return null;
  const right = align === 'right';
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top, width: W, zIndex: 20, alignItems: right ? 'flex-end' : 'center', ...(right ? { right: 0 } : { left: (size - W) / 2 }) }}>
      <View style={[{ backgroundColor: colors.tooltip, borderRadius: radius.md, paddingHorizontal: 10, paddingVertical: 6 }, appear]}>
        <Text style={{ color: colors.onPrimary, fontSize: font.sm, fontWeight: '500' }} numberOfLines={1}>{label}</Text>
      </View>
    </View>
  );
}
