import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { hoverBg, smooth } from "@/components/interaction";
import { colors, font, radius } from '@/theme';

/** Khung hộp thoại giữa màn hình (tiêu đề + nút đóng), dùng chung cho các hộp thoại tin nhắn. */
export function Dialog({ visible, title, onClose, children, footer }: {
  visible: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Đóng" />
        <View style={s.dialog}>
          <View style={s.head}>
            <Text style={s.title}>{title}</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Đóng" style={(st) => [s.close, smooth, hoverBg(st, { base: colors.secondary })]}>
              <Ionicons name="close" size={22} color={colors.muted} />
            </Pressable>
          </View>
          <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
          {footer ? <View style={s.footer}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.scrim, alignItems: "center", justifyContent: "center", padding: 12 },
  dialog: {
    width: "100%", maxWidth: 520, maxHeight: "92%", backgroundColor: colors.card, borderRadius: radius.lg, overflow: "hidden",
    shadowColor: colors.shadow, shadowOpacity: 0.25, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 12,
  },
  head: { height: 60, alignItems: "center", justifyContent: "center", borderBottomWidth: 1, borderBottomColor: colors.hoverOnBg },
  title: { fontSize: font.xl, fontWeight: "700", color: colors.text },
  close: { position: "absolute", right: 12, top: 12, width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: colors.hoverOnBg },
});
