import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { create } from 'zustand';
import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { appear } from '@/components/interaction';
import { Text } from '@/components/text';
import { colors, font, radius } from '@/theme';

type Message = { title: string; message?: string; confirm?: { label: string; run: () => void; cancelLabel: string } };
type State = { dialog: Message | null; toast: { id: number; text: string } | null };

const useFeedback = create<State>(() => ({ dialog: null, toast: null }));
const TOAST_MS = 4000;

/** Báo lỗi hoặc nhắc điều cần làm, người dùng phải bấm "Đã hiểu". Gọi được từ bất cứ đâu, không cần hook. */
export const notify = (title: string, message?: string) => useFeedback.setState({ dialog: { title, message } });

/** Hỏi xác nhận trước khi làm việc không hoàn tác được (xoá, chặn, bỏ bài đang soạn…). */
export const confirmAction = (title: string, message: string, confirmLabel: string, onConfirm: () => void, cancelLabel = 'Huỷ') =>
  useFeedback.setState({ dialog: { title, message, confirm: { label: confirmLabel, run: onConfirm, cancelLabel } } });

/** Báo việc đã xong, hiện ở góc trái dưới rồi tự ẩn. */
export const toast = (text: string) => useFeedback.setState({ toast: { id: Date.now(), text } });

/** Nơi vẽ các thông báo ở trên; đặt một lần ở src/app/_layout.tsx. */
export function FeedbackHost() {
  const { dialog, toast: current } = useFeedback();
  const close = () => useFeedback.setState({ dialog: null });

  useEffect(() => {
    if (!current) return undefined;
    const timer = setTimeout(() => useFeedback.setState({ toast: null }), TOAST_MS);
    return () => clearTimeout(timer);
  }, [current]);

  return (
    <>
      {current ? (
        <View style={s.toastWrap} pointerEvents="none">
          <View key={current.id} style={[s.toast, appear]} accessibilityRole="alert">
            <Ionicons name="checkmark-circle" size={20} color={colors.onPrimary} />
            <Text style={s.toastText}>{current.text}</Text>
          </View>
        </View>
      ) : null}
      {/* Chỉ gắn khi mở để luôn nằm trên hộp thoại khác đang mở sẵn. */}
      {dialog ? (
        <Dialog
          visible width={420} title={dialog.title} onClose={close}
          footer={dialog.confirm ? (
            <>
              <Button title={dialog.confirm.cancelLabel} variant="outline" onPress={close} />
              <Button title={dialog.confirm.label} variant="danger" onPress={() => { close(); dialog.confirm?.run(); }} />
            </>
          ) : <Button title="Đã hiểu" onPress={close} />}
        >
          <Text>{dialog.message ?? ''}</Text>
        </Dialog>
      ) : null}
    </>
  );
}

const s = StyleSheet.create({
  toastWrap: { position: 'absolute', left: 24, right: 24, bottom: 24, zIndex: 100, alignItems: 'flex-start' },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.text, borderRadius: radius.md, paddingHorizontal: 16, paddingVertical: 12 },
  toastText: { color: colors.onPrimary, fontSize: font.md, fontWeight: '600', flexShrink: 1 },
});
