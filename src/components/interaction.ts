import { Platform, type PressableStateCallbackType, type ViewStyle } from 'react-native';
import { colors } from '@/theme';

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

/** Chuyển màu mượt trên web (react-native-web hiểu các thuộc tính transition). */
export const smooth = (Platform.OS === 'web'
  ? { transitionProperty: 'background-color, transform, opacity', transitionDuration: '150ms', transitionTimingFunction: 'ease-out' }
  : {}) as ViewStyle;
