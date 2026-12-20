import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/card';
import { hoverBg, smooth, type Interaction } from '@/components/interaction';
import { useAuth } from '@/context/auth';
import { Avatar } from '@/modules/social-score/components/avatar';
import { colors } from '@/theme';

/** Khung "Bạn đang nghĩ gì?" kiểu Facebook, dùng ở Bảng tin và trang cá nhân. Bấm vào để mở trang tạo bài viết. */
export function ComposerCard({ onCreate }: { onCreate: () => void }) {
  const { user } = useAuth();
  const firstName = user.name.trim().split(/\s+/).pop() ?? '';
  return (
    <Card style={{ paddingVertical: 12, gap: 0 }}>
      <View style={s.top}>
        <Avatar user={{ id: user.id, name: user.name, avatarUrl: user.avatarUrl }} size={40} />
        <Pressable
          onPress={onCreate} accessibilityRole="button" accessibilityLabel="Tạo bài viết"
          style={(st) => {
            const { hovered, pressed } = st as Interaction;
            return [s.input, smooth, { backgroundColor: pressed ? colors.pressed : hovered ? colors.hoverOnBg : colors.bg }];
          }}
        >
          <Text style={s.placeholder} numberOfLines={1}>{firstName} ơi, bạn đang nghĩ gì thế?</Text>
        </Pressable>
      </View>
      <View style={s.divider} />
      <View style={s.row}>
        <Pressable onPress={onCreate} accessibilityRole="button" style={(st) => [s.action, smooth, hoverBg(st)]}>
          <Ionicons name="images" size={22} color="#45BD62" />
          <Text style={s.actionText}>Ảnh/video</Text>
        </Pressable>
        <Pressable onPress={onCreate} accessibilityRole="button" style={(st) => [s.action, smooth, hoverBg(st)]}>
          <Ionicons name="school" size={22} color={colors.primary} />
          <Text style={s.actionText}>Chia sẻ kiến thức</Text>
        </Pressable>
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, minHeight: 40, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 20 },
  placeholder: { color: colors.muted, fontSize: 17 },
  divider: { height: 1, backgroundColor: colors.hoverOnBg, marginTop: 12, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 4 },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 40, borderRadius: 999 },
  actionText: { color: colors.muted, fontSize: 15, fontWeight: '600' },
});
