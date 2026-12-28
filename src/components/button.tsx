import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Platform, Pressable, StyleSheet, type ViewStyle } from 'react-native';
import { Text } from '@/components/text';
import { smooth, type Interaction } from '@/components/interaction';
import { colors, font, hoverOf, radius } from '@/theme';
import type { IconName } from '@/types';

type Variant = 'primary' | 'outline' | 'danger' | 'soft' | 'success';

/** Nền / chữ của từng kiểu nút. `outline` là nút xám phụ của Facebook (Huỷ, Chỉnh sửa…). */
const LOOK: Record<Variant, { bg: string; fg: string }> = {
  primary: { bg: colors.primary, fg: colors.onPrimary },
  success: { bg: colors.success, fg: colors.onPrimary },
  danger: { bg: colors.danger, fg: colors.onPrimary },
  soft: { bg: colors.primarySoft, fg: colors.primary },
  outline: { bg: colors.secondary, fg: colors.text },
};

/**
 * Nút bấm. Mặc định ôm vừa chữ dù nằm trong hàng ngang hay khung dọc.
 * `full`: trải hết chiều ngang, chỉ dùng cho nút chính ở trang đăng nhập/đăng ký, trong hộp thoại và trong `FooterAction`.
 */
export function Button({ title, onPress, icon, variant = 'primary', loading, disabled, small, large, full }: {
  title: string; onPress: () => void; icon?: IconName; loading?: boolean; disabled?: boolean; small?: boolean;
  /** Nút chính to của form (Đăng nhập, Tạo tài khoản). */
  large?: boolean;
  full?: boolean;
  variant?: Variant;
}) {
  const { bg, fg } = LOOK[variant];
  return (
    <Pressable
      onPress={onPress} disabled={disabled || loading} accessibilityRole="button" accessibilityLabel={title}
      style={(state) => {
        const { pressed, hovered } = state as Interaction;
        return [
          styles.btn, small && styles.small, large && styles.large, full ? styles.full : hug, smooth,
          { backgroundColor: hovered && !disabled ? hoverOf[bg] ?? bg : bg, opacity: disabled ? 0.45 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] },
        ];
      }}
    >
      {loading ? <ActivityIndicator color={fg} /> : (
        <>
          {icon ? <Ionicons name={icon} size={small ? 16 : 18} color={fg} /> : null}
          <Text style={[styles.text, { color: fg }, small && { fontSize: font.md }, large && { fontSize: font.lg, fontWeight: '700' }]} numberOfLines={1}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

/** Khung dọc kéo giãn phần tử con theo mặc định; `fit-content` giữ nút vừa chữ. Kiểu của React Native chưa có giá trị này nên chỉ áp dụng cho web. */
const hug = (Platform.OS === 'web' ? { width: 'fit-content', maxWidth: '100%' } : null) as ViewStyle | null;

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 40, paddingHorizontal: 18, borderRadius: radius.pill },
  small: { minHeight: 36, paddingHorizontal: 12 },
  large: { minHeight: 48 },
  full: { alignSelf: 'stretch' },
  text: { fontWeight: '600', fontSize: font.md },
});
