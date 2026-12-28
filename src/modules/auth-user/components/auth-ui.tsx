import { Ionicons } from '@expo/vector-icons';
import { useRef, useState, type ComponentProps, type ComponentRef, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View, type TextInputProps } from 'react-native';
import { Text } from '@/components/text';
import { BRAND } from '@/constants';
import { Avatar as SharedAvatar } from '@/components/avatar';
import { hoverBg, smooth, type Interaction, hoverFade } from '@/components/interaction';
import { colors, font, radius, space } from '@/theme';
import { Field } from '@/components/field';
import { GlassBackdrop } from '@/components/glass-backdrop';
import { Muted } from '@/components/muted';

type IconName = ComponentProps<typeof Ionicons>['name'];

/**
 * Khung chung của các màn đăng nhập / đăng ký / xác thực, bố cục như trang đăng nhập Facebook:
 * màn rộng = thương hiệu bên trái, thẻ form bên phải; màn hẹp = xếp dọc, căn giữa.
 */
export function AuthShell({ title, subtitle, children, footer }: {
  title: string; subtitle?: string; children: ReactNode; footer?: ReactNode;
}) {
  const wide = useWindowDimensions().width >= 900;
  return (
    <GlassBackdrop>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          <View style={[s.split, wide && s.splitWide]}>
            <View style={[s.brand, wide && s.brandWide]}>
              <Text style={[s.wordmark, wide && { fontSize: 60, textAlign: 'left' }]} accessibilityRole="header">{BRAND.first}{BRAND.second}</Text>
              <Text style={[s.tagline, wide && { fontSize: font.xxl, lineHeight: 32, textAlign: 'left' }]}>
                {BRAND.first}{BRAND.second} giúp bạn kết nối với bạn học, chia sẻ kiến thức và cùng nhau ôn thi.
              </Text>
            </View>
            <View style={s.col}>
              <View style={s.card}>
                <Text style={s.title}>{title}</Text>
                {subtitle ? <Muted style={{ fontSize: font.md, marginTop: -6 }}>{subtitle}</Muted> : null}
                {children}
                {footer ? (
                  <>
                    <View style={s.rule} />
                    <View style={{ alignItems: 'center', gap: space.sm }}>{footer}</View>
                  </>
                ) : null}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GlassBackdrop>
  );
}

/** Ô mật khẩu có nút ẩn/hiện. */
export function PasswordField(p: TextInputProps & { label: string; error?: string }) {
  const [show, setShow] = useState(false);
  return (
    <View>
      <Field {...p} secureTextEntry={!show} autoCapitalize="none" autoCorrect={false} />
      <Pressable onPress={() => setShow(!show)} hitSlop={10} style={(st) => [s.eye, smooth, hoverFade(st)]} accessibilityLabel={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
        <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.muted} />
      </Pressable>
    </View>
  );
}

/** Thanh đo độ mạnh mật khẩu. */
export function PasswordStrength({ value }: { value: string }) {
  if (!value) return null;
  const score = [value.length >= 8, /[a-z]/.test(value) && /[A-Z]/.test(value), /\d/.test(value), value.length >= 12]
    .filter(Boolean).length;
  const level = score <= 1 ? { label: 'Yếu', color: colors.danger } : score <= 2 ? { label: 'Trung bình', color: colors.accent } : { label: 'Mạnh', color: colors.success };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: -4 }}>
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < score ? level.color : colors.tint }} />
      ))}
      <Text style={{ fontSize: font.xs, fontWeight: '600', color: level.color, width: 72, textAlign: 'right' }}>{level.label}</Text>
    </View>
  );
}

/** Hộp thông báo trong form (lỗi / thành công / gợi ý). */
export function Notice({ tone = 'danger', icon, children, action }: {
  tone?: 'danger' | 'success' | 'info'; icon?: IconName; children: ReactNode; action?: ReactNode;
}) {
  const c = {
    danger: { fg: colors.danger, bg: colors.dangerSoft, icon: 'alert-circle' as IconName },
    success: { fg: colors.success, bg: colors.successSoft, icon: 'checkmark-circle' as IconName },
    info: { fg: colors.blue, bg: colors.blueSoft, icon: 'information-circle' as IconName },
  }[tone];
  return (
    <View style={[s.notice, { backgroundColor: c.bg }]} accessibilityRole="alert">
      <Ionicons name={icon ?? c.icon} size={20} color={c.fg} />
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={{ color: c.fg, fontWeight: '600', fontSize: font.sm }}>{children}</Text>
        {action}
      </View>
    </View>
  );
}

export const TextLink = ({ title, onPress }: { title: string; onPress: () => void }) => (
  <Pressable onPress={onPress} hitSlop={6} accessibilityRole="link">
    {(st) => <Text style={{ color: colors.primary, fontWeight: '600', textDecorationLine: (st as Interaction).hovered ? 'underline' : 'none' }}>{title}</Text>}
  </Pressable>
);

/** Ô nhập mã 6 số: một TextInput ẩn phủ lên 6 ô hiển thị (dán mã/OTP tự động vẫn hoạt động). */
export function CodeInput({ value, onChange, error, length = 6 }: {
  value: string; onChange: (v: string) => void; error?: string; length?: number;
}) {
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Pressable onPress={() => ref.current?.focus()} style={s.codeRow}>
        {Array.from({ length }, (_, i) => {
          const active = focused && (i === value.length || (i === length - 1 && value.length === length));
          return (
            <View key={i} style={[s.codeBox, active && { borderColor: colors.primary, borderWidth: 2 }, !!error && { borderColor: colors.danger }]}>
              <Text style={s.codeText}>{value[i] ?? ''}</Text>
            </View>
          );
        })}
        <TextInput
          ref={ref} value={value} maxLength={length} autoFocus
          onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, length))}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code"
          accessibilityLabel="Mã xác thực"
          style={[StyleSheet.absoluteFill, { opacity: 0.01, color: 'transparent' }]}
        />
      </Pressable>
      {error ? <Text style={{ color: colors.danger, fontSize: font.xs, textAlign: 'center' }}>{error}</Text> : null}
    </View>
  );
}

/** Ảnh đại diện: dùng thành phần chung để mọi trang hiển thị giống nhau. */
export function Avatar({ name, uri, size = 72 }: { name: string; uri?: string; size?: number }) {
  return <SharedAvatar name={name} uri={uri} size={size} />;
}

/** Dòng thông tin trong hồ sơ. */
export function InfoRow({ icon, label, value }: { icon: IconName; label: string; value?: string }) {
  return (
    <View style={s.info}>
      <Ionicons name={icon} size={18} color={colors.muted} />
      <Text style={{ width: 110, color: colors.muted, fontSize: font.sm }}>{label}</Text>
      <Text style={{ flex: 1, color: value ? colors.text : colors.muted, fontWeight: '600' }}>{value || 'Chưa cập nhật'}</Text>
    </View>
  );
}

/** Dòng menu có mũi tên (trang Cá nhân). */
export function ActionRow({ icon, label, onPress, danger, last }: {
  icon: IconName; label: string; onPress: () => void; danger?: boolean; last?: boolean;
}) {
  const fg = danger ? colors.danger : colors.text;
  return (
    <Pressable onPress={onPress} style={(st) => [s.action, !last && s.divider, smooth, hoverBg(st)]} accessibilityRole="button">
      <Ionicons name={icon} size={22} color={danger ? colors.danger : colors.primary} />
      <Text style={{ flex: 1, fontWeight: '600', fontSize: font.md, color: fg }}>{label}</Text>
      {danger ? null : <Ionicons name="chevron-forward" size={18} color={colors.muted} />}
    </Pressable>
  );
}

const s = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', padding: space.lg, paddingVertical: 48 },
  split: { width: '100%', maxWidth: 440, alignSelf: 'center', gap: space.xl },
  splitWide: { maxWidth: 980, flexDirection: 'row', alignItems: 'center', gap: 64 },
  brand: { alignItems: 'center', gap: 8 },
  brandWide: { flex: 1, alignItems: 'flex-start', paddingBottom: 80 },
  wordmark: { fontSize: 44, fontWeight: '700', color: colors.primary, letterSpacing: -1.5, textAlign: 'center' },
  tagline: { fontSize: font.lg, lineHeight: 23, color: colors.text, textAlign: 'center', maxWidth: 500 },
  col: { width: '100%', maxWidth: 420 },
  card: {
    backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, paddingTop: 20, gap: space.md,
    shadowColor: colors.shadow, shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 4,
  },
  title: { fontSize: font.xl, fontWeight: '700', color: colors.text },
  rule: { height: 1, backgroundColor: colors.hoverOnBg, marginVertical: 4 },
  eye: { position: 'absolute', right: 12, top: 35 },
  notice: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.lg, alignItems: 'flex-start' },
  codeRow: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  codeBox: { width: 46, height: 56, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  codeText: { fontSize: font.xxl, fontWeight: '600', color: colors.text },
  info: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 12, marginHorizontal: -12, borderRadius: radius.md },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
});
