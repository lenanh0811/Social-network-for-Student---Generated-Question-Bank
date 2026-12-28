import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Image, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { hoverFill, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import type { IconName } from '@/types';
import { colors, font } from '@/theme';

/** Xem ảnh toàn màn hình: ảnh nằm giữa, chuyển ảnh bằng nút hoặc phím mũi tên, đóng bằng nút ✕ hoặc Esc. */
export function ImageViewer({ urls, index, onIndex, onClose }: {
  urls: string[];
  /** Ảnh đang xem; `null` = đang đóng. */
  index: number | null;
  onIndex: (index: number) => void;
  onClose: () => void;
}) {
  const open = index !== null;
  const count = urls.length;
  useEffect(() => {
    if (!open || Platform.OS !== 'web') return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && index > 0) onIndex(index - 1);
      if (e.key === 'ArrowRight' && index < count - 1) onIndex(index + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, index, count, onIndex]);

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      {open ? (
        <View style={s.root}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Đóng ảnh" />
          <Image source={{ uri: urls[index] }} style={s.image} resizeMode="contain" accessibilityLabel={`Ảnh ${index + 1}/${count}`} />
          <RoundButton icon="close" label="Đóng" onPress={onClose} style={s.close} />
          {index > 0 ? <RoundButton icon="chevron-back" label="Ảnh trước" onPress={() => onIndex(index - 1)} style={s.prev} /> : null}
          {index < count - 1 ? <RoundButton icon="chevron-forward" label="Ảnh sau" onPress={() => onIndex(index + 1)} style={s.next} /> : null}
          {count > 1 ? <Text style={s.counter}>{index + 1}/{count}</Text> : null}
        </View>
      ) : null}
    </Modal>
  );
}

function RoundButton({ icon, label, onPress, style }: { icon: IconName; label: string; onPress: () => void; style: object }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={(st) => [s.button, style, smooth, hoverFill(st, colors.onDarkSoft)]}>
      <Ionicons name={icon} size={26} color={colors.onPrimary} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.viewer, alignItems: 'center', justifyContent: 'center' },
  // Bấm vào nền quanh ảnh vẫn đóng được.
  image: { width: '100%', height: '88%', pointerEvents: 'none' },
  button: { position: 'absolute', width: 44, height: 44, borderRadius: 22, backgroundColor: colors.onDarkSoft, alignItems: 'center', justifyContent: 'center' },
  close: { top: 16, right: 16 },
  prev: { left: 16, top: '50%', marginTop: -22 },
  next: { right: 16, top: '50%', marginTop: -22 },
  counter: { position: 'absolute', bottom: 16, color: colors.onPrimary, fontSize: font.md, fontWeight: '600' },
});
