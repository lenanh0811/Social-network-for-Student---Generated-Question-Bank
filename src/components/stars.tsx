import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { hoverFade, smooth } from '@/components/interaction';
import { colors } from '@/theme';

/** Hàng 5 sao, chạm để chọn khi có `onChange`. */
export function Stars({ value, onChange, size = 22 }: { value: number; onChange?: (n: number) => void; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} accessibilityRole={onChange ? 'button' : undefined} accessibilityLabel={onChange ? `${n} sao` : undefined} disabled={!onChange} onPress={() => onChange?.(n)} hitSlop={6} style={(st) => [smooth, onChange ? hoverFade(st) : null]}>
          <Ionicons name={value >= n - 0.25 ? 'star' : value >= n - 0.75 ? 'star-half' : 'star-outline'} size={size} color={colors.accent} />
        </Pressable>
      ))}
    </View>
  );
}
