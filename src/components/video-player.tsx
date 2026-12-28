import { Ionicons } from '@expo/vector-icons';
import { Linking, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/text';
import { colors } from '@/theme';

/** Điện thoại: mở video bằng trình phát của máy. Bản web (video-player.web.tsx) phát ngay trong trang. */
export function VideoPlayer({ uri, height = 220 }: { uri: string; height?: number }) {
  return (
    <Pressable onPress={() => void Linking.openURL(uri)} accessibilityRole="button" accessibilityLabel="Phát video" style={[s.box, { height }]}>
      <Ionicons name="play-circle" size={56} color={colors.onPrimary} />
      <Text style={s.text}>Phát video</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  box: { backgroundColor: colors.black, alignItems: 'center', justifyContent: 'center' },
  text: { color: colors.onPrimary, marginTop: 4 },
});
