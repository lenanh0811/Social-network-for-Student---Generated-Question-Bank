import { Ionicons } from '@expo/vector-icons';
import { useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { hoverBg, smooth } from '@/components/interaction';
import { useAuth } from '@/context/auth';
import { socialApi } from '@/modules/social-score/api/social-api';
import type { post } from '@/modules/social-score/api/types';
import { AudiencePicker } from '@/modules/social-score/components/audience-picker';
import { confirmAction, notify } from '@/modules/social-score/utils/dialog';
import { colors } from '@/theme';
import { go } from '@/utils/navigation';

type Item = { icon: keyof typeof Ionicons.glyphMap; label: string; hint?: string; danger?: boolean; onPress: () => void };

const MENU_W = 340;

/**
 * Nút "…" ở góc phải bài viết, kiểu Facebook.
 * Bài của tôi: chỉnh sửa bài viết, chỉnh sửa đối tượng, xoá. Bài người khác: xem trang cá nhân, báo cáo.
 * Chỉ có các mục backend hỗ trợ (PUT/DELETE /posts/{id}, POST /report).
 */
export function PostMenu({ post, onUpdate, onDeleted }: {
  post: post; onUpdate: (p: post) => void; onDeleted?: (id: string) => void;
}) {
  const { user } = useAuth();
  const mine = post.isOwner ?? post.author.id === user.id;
  const button = useRef<ComponentRef<typeof Pressable>>(null);
  const { width } = useWindowDimensions();
  const [at, setAt] = useState<{ top: number; right: number } | null>(null);
  const [audience, setAudience] = useState(false);
  const [busy, setBusy] = useState(false);

  // Menu nằm trong Modal (không bị khung bài viết cắt mất), canh theo vị trí nút "…" trên màn hình.
  const open = () => button.current?.measureInWindow((x, y, w, h) => setAt({ top: y + h + 4, right: Math.max(8, width - (x + w)) }));
  const close = () => setAt(null);
  const run = (fn: () => void) => () => { close(); fn(); };

  const remove = () => confirmAction('Xoá bài viết?', 'Bài viết sẽ bị xoá vĩnh viễn, không khôi phục được.', 'Xoá', async () => {
    try {
      await socialApi.deletePost(post.id);
      onDeleted?.(post.id);
    } catch (e) {
      notify('Không thể xoá bài viết', e instanceof Error ? e.message : 'Vui lòng thử lại.');
    }
  });

  const saveAudience = async (visibility: post['visibility']) => {
    setBusy(true);
    try {
      onUpdate(await socialApi.updatePost(post.id, { visibility }));
      setAudience(false);
    } catch (e) {
      notify('Không thể đổi đối tượng', e instanceof Error ? e.message : 'Vui lòng thử lại.');
    } finally {
      setBusy(false);
    }
  };

  const groups: Item[][] = mine
    ? [
      [
        { icon: 'pencil', label: 'Chỉnh sửa bài viết', onPress: run(() => go(`/posts/${post.id}?edit=1`)) },
        { icon: 'earth', label: 'Chỉnh sửa đối tượng', hint: 'Chọn ai có thể xem bài viết này', onPress: run(() => setAudience(true)) },
      ],
      onDeleted ? [{ icon: 'trash', label: 'Xoá bài viết', hint: 'Bài viết sẽ bị xoá vĩnh viễn.', danger: true, onPress: run(remove) }] : [],
    ]
    : [
      [{ icon: 'person-circle', label: `Xem trang cá nhân của ${post.author.name}`, onPress: run(() => go(`/users/${post.author.id}`)) }],
      [{
        icon: 'alert-circle', label: 'Báo cáo bài viết', hint: 'Bài viết vi phạm, spam hoặc không phù hợp',
        onPress: run(() => go(`/report?targetType=POST&targetId=${encodeURIComponent(post.id)}&name=${encodeURIComponent(`của ${post.author.name}`)}`)),
      }],
    ];

  return (
    <>
      <Pressable
        ref={button} onPress={open} accessibilityRole="button" accessibilityLabel="Thao tác với bài viết" hitSlop={4}
        style={(st) => [s.dots, smooth, at ? { backgroundColor: colors.hoverOnBg } : hoverBg(st)]}
      >
        <Ionicons name="ellipsis-horizontal" size={20} color={colors.muted} />
      </Pressable>

      <Modal visible={!!at} transparent animationType="fade" onRequestClose={close}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Đóng menu" />
        {at ? (
          <View style={[s.menu, { top: at.top, right: at.right, width: Math.min(MENU_W, width - 16) }]} accessibilityRole="menu">
            {groups.filter((g) => g.length).map((g, i) => (
              <View key={i} style={i ? s.group : null}>
                {g.map((it) => (
                  <Pressable key={it.label} onPress={it.onPress} accessibilityRole="menuitem" style={(st) => [s.item, smooth, hoverBg(st)]}>
                    <Ionicons name={it.icon} size={22} color={it.danger ? colors.danger : colors.text} style={{ marginTop: 1 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={[s.label, it.danger && { color: colors.danger }]} numberOfLines={1}>{it.label}</Text>
                      {it.hint ? <Text style={s.hint}>{it.hint}</Text> : null}
                    </View>
                  </Pressable>
                ))}
              </View>
            ))}
          </View>
        ) : null}
      </Modal>

      <Modal visible={audience} transparent animationType="fade" onRequestClose={() => setAudience(false)}>
        <View style={s.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setAudience(false)} accessibilityLabel="Đóng" />
          <View style={s.dialog}>
            <View style={s.dialogHead}>
              <Text style={s.dialogTitle}>Chỉnh sửa đối tượng</Text>
              <Pressable onPress={() => setAudience(false)} accessibilityLabel="Đóng" style={(st) => [s.close, smooth, hoverBg(st, { base: colors.secondary })]}>
                <Ionicons name="close" size={22} color={colors.muted} />
              </Pressable>
            </View>
            <View style={{ padding: 16, opacity: busy ? 0.6 : 1 }} pointerEvents={busy ? 'none' : 'auto'}>
              <AudiencePicker value={post.visibility ?? 'PUBLIC'} onCancel={() => setAudience(false)} onDone={saveAudience} />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  dots: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  menu: {
    position: 'absolute', backgroundColor: '#fff', borderRadius: 12, padding: 8,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 10,
  },
  group: { borderTopWidth: 1, borderTopColor: colors.hoverOnBg, marginTop: 6, paddingTop: 6 },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 999 },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  hint: { fontSize: 12, color: colors.muted, marginTop: 1 },
  backdrop: { flex: 1, backgroundColor: 'rgba(244,245,247,0.85)', alignItems: 'center', justifyContent: 'center', padding: 12 },
  dialog: {
    width: '100%', maxWidth: 560, backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 12,
  },
  dialogHead: { height: 60, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: colors.hoverOnBg },
  dialogTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  close: { position: 'absolute', right: 12, top: 12, width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
