import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { hoverFill, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import { colors, font, radius } from '@/theme';

type Props = {
  title: string; onClose: () => void; children: ReactNode;
  /** Hàng nút ở đáy, luôn nhìn thấy khi nội dung dài. */
  footer?: ReactNode;
  /** Bề rộng tối đa: 520 cho form, 420 cho câu hỏi ngắn. */
  width?: number;
};

/** Khung hộp thoại duy nhất của app: nền mờ, tiêu đề ở giữa, nút đóng bên phải, nội dung cuộn. Dùng trực tiếp khi trang đã là lớp phủ (VD: /create). */
export function DialogFrame({ title, onClose, children, footer, width = 520 }: Props) {
  return (
    <View style={s.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Đóng" />
      <View style={[s.dialog, { maxWidth: width }]}>
        <View style={s.head}>
          <Text style={s.title} numberOfLines={1} accessibilityRole="header">{title}</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Đóng" style={(st) => [s.close, smooth, hoverFill(st, colors.secondary)]}>
            <Ionicons name="close" size={22} color={colors.muted} />
          </Pressable>
        </View>
        <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        {footer ? <View style={s.footer}>{footer}</View> : null}
      </View>
    </View>
  );
}

/** Hộp thoại mở chồng lên trang hiện tại. */
export function Dialog({ visible, ...frame }: Props & { visible: boolean }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={frame.onClose}>
      <DialogFrame {...frame} />
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.scrim, alignItems: 'center', justifyContent: 'center', padding: 12 },
  dialog: {
    width: '100%', maxHeight: '92%', backgroundColor: colors.card, borderRadius: radius.lg, overflow: 'hidden',
    shadowColor: colors.shadow, shadowOpacity: 0.25, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 12,
  },
  head: { height: 60, paddingHorizontal: 56, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: colors.hoverOnBg },
  title: { fontSize: font.xl, fontWeight: '700' },
  close: { position: 'absolute', right: 12, top: 12, width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, padding: 16, paddingTop: 0 },
});
