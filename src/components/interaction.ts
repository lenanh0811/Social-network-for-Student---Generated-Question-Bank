import { Platform, StyleSheet, type PressableStateCallbackType, type ViewStyle } from 'react-native';
import { colors, hoverOf, radius } from '@/theme';

/**
 * Trạng thái của Pressable. Trên web, react-native-web còn báo `hovered` (chuột đang nằm trên phần tử).
 * Dùng: `<Pressable style={(s) => [styles.row, hoverBg(s)]}>`.
 */
export type Interaction = PressableStateCallbackType & { hovered?: boolean };

/** Đổi màu nền khi rê chuột / nhấn, giống Facebook. `onBg`: mục nằm trên nền xám của trang (sidebar). */
export function hoverBg(state: PressableStateCallbackType, { onBg = false, base = 'transparent' }: { onBg?: boolean; base?: string } = {}): ViewStyle {
  const { pressed, hovered } = state as Interaction;
  if (pressed) return { backgroundColor: colors.pressed };
  if (hovered) return { backgroundColor: onBg ? colors.hoverOnBg : colors.hover };
  return { backgroundColor: base };
}

/** Dòng điều hướng ở các cột bên: bo tròn hết cỡ, xám khi rê chuột, xanh nhạt khi đang chọn. */
export function navRow(state: PressableStateCallbackType, { active = false, onBg = false }: { active?: boolean; onBg?: boolean } = {}): ViewStyle {
  const { pressed, hovered } = state as Interaction;
  const backgroundColor = active ? (pressed || hovered ? hoverOf[colors.selected] : colors.selected)
    : pressed ? colors.pressed : hovered ? (onBg ? colors.hoverOnBg : colors.navHover) : 'transparent';
  return { borderRadius: radius.pill, backgroundColor };
}

/** Nút có màu nền riêng (xám, xanh, nền tối): đậm hơn một nấc khi rê chuột. Màu lấy từ `hoverOf` trong theme. */
export function hoverFill(state: PressableStateCallbackType, color: string): ViewStyle {
  const { pressed, hovered } = state as Interaction;
  if (pressed && color === colors.secondary) return { backgroundColor: colors.secondaryPressed };
  return { backgroundColor: pressed || hovered ? hoverOf[color] ?? color : color };
}

/** Ảnh hoặc biểu tượng không có nền: mờ đi một chút khi rê chuột. */
export function hoverFade(state: PressableStateCallbackType): ViewStyle {
  const { pressed, hovered } = state as Interaction;
  return { opacity: pressed ? 0.6 : hovered ? 0.8 : 1 };
}

/** Chuyển màu mượt trên web (react-native-web hiểu các thuộc tính transition). */
export const smooth = (Platform.OS === 'web'
  ? { transitionProperty: 'background-color, border-color, transform, opacity', transitionDuration: '220ms', transitionTimingFunction: 'ease-out' }
  : {}) as ViewStyle;

/** Hiện dần và trượt nhẹ xuống khi vừa xuất hiện (nhãn tên nút). Phải qua StyleSheet.create: react-native-web bỏ qua keyframes viết trực tiếp. */
export const appear = StyleSheet.create({
  in: (Platform.OS === 'web'
    ? { animationKeyframes: { from: { opacity: 0, transform: 'translateY(-4px)' }, to: { opacity: 1, transform: 'translateY(0)' } }, animationDuration: '180ms', animationTimingFunction: 'ease-out' }
    : {}) as ViewStyle,
}).in;
