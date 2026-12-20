import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import type { reaction_type } from '@/modules/social-score/api/types';
import { colors } from '@/theme';

/**
 * Biểu tượng cảm xúc tròn, phẳng kiểu Facebook, vẽ bằng View + Ionicons
 * (không dùng emoji vì mỗi hệ điều hành vẽ emoji một kiểu, có máy hiện ô vuông).
 */
export function ReactionIcon({ type, size = 18 }: { type: Exclude<reaction_type, 'NONE'>; size?: number }) {
  const circle = { width: size, height: size, borderRadius: size / 2, alignItems: 'center' as const, justifyContent: 'center' as const };
  if (type === 'LIKE') return <View style={[circle, { backgroundColor: colors.like }]}><Ionicons name="thumbs-up" size={size * 0.56} color="#fff" /></View>;
  if (type === 'LOVE') return <View style={[circle, { backgroundColor: colors.love }]}><Ionicons name="heart" size={size * 0.6} color="#fff" /></View>;
  // WOW: mặt vàng, hai mắt, miệng chữ O.
  const eye = { width: size * 0.12, height: size * 0.17, borderRadius: size, backgroundColor: '#5A3E07' };
  return (
    <View style={[circle, { backgroundColor: colors.wow }]}>
      <View style={{ flexDirection: 'row', gap: size * 0.2, marginTop: -size * 0.1 }}><View style={eye} /><View style={eye} /></View>
      <View style={{ width: size * 0.22, height: size * 0.28, borderRadius: size, backgroundColor: '#5A3E07', marginTop: size * 0.08 }} />
    </View>
  );
}
