import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/text';
import { hoverBg, smooth } from '@/components/interaction';
import { colors, font, radius } from '@/theme';

/** Nút "Thích": bấm để thích, bấm lại để bỏ thích. Đề chỉ cho một cảm xúc duy nhất. */
export function ReactionButton({ liked, onPress, disabled }: { liked: boolean; onPress: () => void; disabled?: boolean }) {
  const color = liked ? colors.like : colors.muted;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={liked ? 'Bỏ thích' : 'Thích'} accessibilityState={{ selected: liked }}
      disabled={disabled} onPress={onPress} style={(s) => [styles.action, smooth, hoverBg(s)]}
    >
      <Ionicons name={liked ? 'thumbs-up' : 'thumbs-up-outline'} size={20} color={color} />
      <Text style={[styles.text, { color }]}>Thích</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action: { flex: 1, minHeight: 36, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  text: { fontSize: font.md, fontWeight: '600' },
});
