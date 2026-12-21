import { Ionicons } from '@expo/vector-icons';
import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { hoverBg, smooth, type Interaction } from '@/components/interaction';
import type { comment } from '@/modules/social-score/api/types';
import { Avatar } from '@/modules/social-score/components/avatar';
import { colors } from '@/theme';
import { go } from '@/utils/navigation';
import { timeAgo } from '@/utils/time-ago';

/**
 * Một bình luận kiểu Facebook: ảnh đại diện + bong bóng xám (tên, nội dung) + thời gian.
 * Bình luận của tôi: rê chuột hiện nút "…" → Chỉnh sửa (sửa ngay tại chỗ, Enter để lưu, Esc để huỷ) / Xoá.
 */
export function CommentBubble({ c, mine, edited, onSave, onDelete }: {
  c: comment; mine: boolean; edited?: boolean;
  onSave: (content: string) => Promise<void>; onDelete: () => void;
}) {
  const [hover, setHover] = useState(false);
  const [menuAt, setMenuAt] = useState<{ top: number; left: number } | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(c.content);
  const [saving, setSaving] = useState(false);
  const dots = useRef<ComponentRef<typeof Pressable>>(null);
  const { width } = useWindowDimensions();

  const openMenu = () => dots.current?.measureInWindow((x, y, w, h) => setMenuAt({ top: y + h + 4, left: Math.min(x, width - 228) }));
  // Ô sửa thay chỗ bong bóng nên chuột rời đi mà không có sự kiện mouseleave: tắt trạng thái hover tại đây.
  const startEdit = () => { setMenuAt(null); setHover(false); setDraft(c.content); setEditing(true); };
  const cancel = () => { setEditing(false); setDraft(c.content); };
  const save = async () => {
    const content = draft.trim();
    if (!content || saving) return;
    if (content === c.content) return cancel();
    setSaving(true);
    try {
      await onSave(content);
      setEditing(false);
    } catch {
      /* onSave đã báo lỗi; giữ nguyên ô sửa để người dùng thử lại */
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <View style={s.row}>
        <Avatar user={c.author} size={32} />
        <View style={{ flex: 1, gap: 4 }}>
          <View style={s.editField}>
            <TextInput
              autoFocus value={draft} onChangeText={setDraft} editable={!saving}
              onSubmitEditing={save} submitBehavior="submit" returnKeyType="done"
              onKeyPress={(e) => { if ((e.nativeEvent as { key?: string }).key === 'Escape') cancel(); }}
              style={[s.editInput, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
              accessibilityLabel="Sửa bình luận"
            />
            {saving ? <ActivityIndicator size="small" color={colors.primary} /> : null}
          </View>
          <Text style={s.editHint}>
            {Platform.OS === 'web' ? 'Nhấn Esc để ' : ''}
            <Text style={s.link} onPress={cancel}>huỷ</Text>
            {' · '}
            <Text style={s.link} onPress={save}>lưu</Text>
          </Text>
        </View>
      </View>
    );
  }

  // Điện thoại không có rê chuột: luôn hiện nút "…" cho bình luận của tôi.
  const showDots = mine && (hover || !!menuAt || Platform.OS !== 'web');
  return (
    <View style={s.row} {...(Platform.OS === 'web' ? { onMouseEnter: () => setHover(true), onMouseLeave: () => setHover(false) } : {})}>
      <Pressable onPress={() => go(`/users/${c.author.id}`)} accessibilityRole="link" accessibilityLabel={`Xem trang cá nhân ${c.author.name}`}>
        <Avatar user={c.author} size={32} />
      </Pressable>
      <View style={{ flexShrink: 1, gap: 2 }}>
        <View style={s.bubble}>
          <Pressable onPress={() => go(`/users/${c.author.id}`)} accessibilityRole="link">
            {(st) => <Text style={[s.name, (st as Interaction).hovered && { textDecorationLine: 'underline' }]}>{c.author.name}</Text>}
          </Pressable>
          <Text style={s.text}>{c.content}</Text>
        </View>
        <Text style={s.time}>{timeAgo(c.createdAt)}{edited ? ' · Đã chỉnh sửa' : ''}</Text>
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
            <MenuItem icon="pencil" label="Chỉnh sửa" onPress={startEdit} />
            <MenuItem icon="trash" label="Xoá" danger onPress={() => { setMenuAt(null); onDelete(); }} />
          </View>
        ) : null}
      </Modal>
    </View>
  );
}

function MenuItem({ icon, label, danger, onPress }: { icon: 'pencil' | 'trash'; label: string; danger?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="menuitem" style={(st) => [s.item, smooth, hoverBg(st)]}>
      <Ionicons name={icon} size={20} color={danger ? colors.danger : colors.text} />
      <Text style={[s.itemText, danger && { color: colors.danger }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  bubble: { backgroundColor: colors.bg, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8 },
  name: { fontSize: 13, fontWeight: '600', color: colors.text },
  text: { fontSize: 15, color: colors.text, lineHeight: 20 },
  time: { fontSize: 12, color: colors.muted, marginLeft: 12 },
  dots: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  menu: {
    position: 'absolute', width: 220, backgroundColor: '#fff', borderRadius: 12, padding: 8,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 10,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 999 },
  itemText: { fontSize: 15, fontWeight: '600', color: colors.text },
  editField: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bg, borderRadius: 18, paddingHorizontal: 12, minHeight: 36, borderWidth: 1, borderColor: colors.primary },
  editInput: { flex: 1, fontSize: 15, color: colors.text, paddingVertical: 8 },
  editHint: { fontSize: 12, color: colors.muted, marginLeft: 12 },
  link: { color: colors.primary, fontWeight: '600' },
});
