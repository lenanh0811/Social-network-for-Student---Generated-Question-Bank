import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { Card } from '@/components/card';
import { hoverBg, smooth, type Interaction } from '@/components/interaction';
import { useAuth } from '@/context/auth';
import { Avatar } from '@/modules/social-score/components/avatar';
import { colors, font, radius } from '@/theme';

/**
 * Khung "… ơi, bạn đang nghĩ gì thế?" kiểu Facebook, dùng ở Bảng tin và trang cá nhân:
 * một hàng gồm ảnh đại diện, ô bấm để viết bài và icon ảnh/video. Cả hai đều mở hộp thoại Tạo bài viết.
 */
export function ComposerCard({ onCreate, onRefresh, refreshing }: {
  onCreate: () => void;
  /** Có thì hiện thêm nút làm mới (bảng tin trên web không kéo xuống để làm mới được). */
  onRefresh?: () => void; refreshing?: boolean;
}) {
  const { user } = useAuth();
  const firstName = user.name.trim().split(/\s+/).pop() ?? '';
  return (
    <Card style={{ paddingVertical: 12, gap: 0 }}>
      <View style={s.row}>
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
        <Pressable onPress={onCreate} accessibilityRole="button" accessibilityLabel="Đăng ảnh hoặc video" style={(st) => [s.icon, smooth, hoverBg(st)]}>
          <Ionicons name="images" size={24} color={colors.photo} />
        </Pressable>
        {onRefresh ? (
          <Pressable onPress={onRefresh} disabled={refreshing} accessibilityRole="button" accessibilityLabel="Làm mới" style={(st) => [s.icon, smooth, hoverBg(st)]}>
            {refreshing ? <ActivityIndicator size="small" color={colors.primary} /> : <Ionicons name="refresh" size={22} color={colors.muted} />}
          </Pressable>
        ) : null}
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, minHeight: 40, justifyContent: 'center', paddingHorizontal: 12, borderRadius: radius.pill },
  placeholder: { color: colors.muted, fontSize: font.lg },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
