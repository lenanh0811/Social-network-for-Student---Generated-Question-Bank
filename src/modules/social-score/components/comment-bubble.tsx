import { Ionicons } from '@expo/vector-icons';
import { useRef, useState, type ComponentRef } from 'react';
import { Modal, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/text';
import { hoverBg, smooth, type Interaction, hoverFade } from '@/components/interaction';
import type { comment } from '@/modules/social-score/api/types';
import { Avatar } from '@/modules/social-score/components/avatar';
import { colors, font, radius } from '@/theme';
import { go } from '@/utils/navigation';
import { timeAgo } from '@/utils/time-ago';

const MENU_H = 56;

/**
 * Một bình luận kiểu Facebook: ảnh đại diện + bong bóng xám (tên, nội dung) + thời gian.
 * Bình luận của tôi: rê chuột hiện nút "…" → Xoá. Không cho sửa bình luận (theo đề).
 */
export function CommentBubble({ c, mine, onDelete }: {
  c: comment; mine: boolean; onDelete: () => void;
}) {
  const [hover, setHover] = useState(false);
  const [menuAt, setMenuAt] = useState<{ top: number; left: number } | null>(null);
  const dots = useRef<ComponentRef<typeof Pressable>>(null);
  const { width, height } = useWindowDimensions();

  // Bình luận sát đáy màn hình: mở menu lên trên để không bị khuất.
  const openMenu = () => dots.current?.measureInWindow((x, y, w, h) => setMenuAt({ top: y + h + 4 + MENU_H > height ? y - MENU_H - 4 : y + h + 4, left: Math.min(x, width - 228) }));
  // Điện thoại không có rê chuột: luôn hiện nút "…" cho bình luận của tôi.
  const showDots = mine && (hover || !!menuAt || Platform.OS !== 'web');
  return (
    <View style={s.row} {...(Platform.OS === 'web' ? { onMouseEnter: () => setHover(true), onMouseLeave: () => setHover(false) } : {})}>
      <Pressable onPress={() => go(`/users/${c.author.id}`)} accessibilityRole="link" accessibilityLabel={`Xem trang cá nhân ${c.author.name}`} style={(st) => [smooth, hoverFade(st)]}>
        <Avatar user={c.author} size={32} />
      </Pressable>
      <View style={{ flexShrink: 1, gap: 2 }}>
        <View style={s.bubble}>
          <Pressable onPress={() => go(`/users/${c.author.id}`)} accessibilityRole="link">
            {(st) => <Text style={[s.name, (st as Interaction).hovered && { textDecorationLine: 'underline' }]}>{c.author.name}</Text>}
          </Pressable>
          <Text style={s.text}>{c.content}</Text>
        </View>
        <Text style={s.time}>{timeAgo(c.createdAt)}</Text>
      </View>
      {mine ? (
        <Pressable
          ref={dots} onPress={openMenu} accessibilityRole="button" accessibilityLabel="Thao tác với bình luận"
          style={(st) => [s.dots, smooth, { opacity: showDots ? 1 : 0 }, menuAt ? { backgroundColor: colors.hoverOnBg } : hoverBg(st)]}
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.muted} />
        </Pressable>
      ) : null}

      <Modal visible={!!menuAt} transparent animationType="fade" onRequestClose={() => setMenuAt(null)}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenuAt(null)} accessibilityLabel="Đóng menu" />
        {menuAt ? (
          <View style={[s.menu, menuAt]} accessibilityRole="menu">
            <MenuItem icon="trash" label="Xoá" danger onPress={() => { setMenuAt(null); onDelete(); }} />
          </View>
        ) : null}
      </Modal>
    </View>
  );
}

function MenuItem({ icon, label, danger, onPress }: { icon: 'trash'; label: string; danger?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="menuitem" style={(st) => [s.item, smooth, hoverBg(st)]}>
      <Ionicons name={icon} size={20} color={danger ? colors.danger : colors.text} />
      <Text style={[s.itemText, danger && { color: colors.danger }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  bubble: { backgroundColor: colors.bg, borderRadius: radius.bubble, paddingHorizontal: 12, paddingVertical: 8 },
  name: { fontSize: font.sm, fontWeight: '600', color: colors.text },
  text: { fontSize: font.md, color: colors.text, lineHeight: 20 },
  time: { fontSize: font.xs, color: colors.muted, marginLeft: 12 },
  dots: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  menu: {
    position: 'absolute', width: 220, backgroundColor: colors.card, borderRadius: radius.lg, padding: 8,
    shadowColor: colors.shadow, shadowOpacity: 0.2, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 10,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 10, paddingVertical: 9, borderRadius: radius.md },
  itemText: { fontSize: font.md, fontWeight: '600', color: colors.text },
});
