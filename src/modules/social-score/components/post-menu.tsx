import { Ionicons } from '@expo/vector-icons';
import { useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/text';
import { hoverBg, smooth } from '@/components/interaction';
import { useAuth } from '@/context/auth';
import { useChangedPosts } from '@/modules/social-score/hooks/changed-posts';
import { socialApi } from '@/modules/social-score/api/social-api';
import type { post } from '@/modules/social-score/api/types';
import { confirmAction, notify } from '@/components/feedback';
import { colors, font, radius } from '@/theme';
import { go } from '@/utils/navigation';

type Item = { icon: keyof typeof Ionicons.glyphMap; label: string; hint?: string; danger?: boolean; onPress: () => void };

/** Chiều cao lớn nhất của menu, đủ cho mọi mục. */
const MENU_MAX_H = 200;
const MENU_W = 340;

/**
 * Nút "…" ở góc phải bài viết, kiểu Facebook.
 * Bài của tôi: chỉnh sửa bài viết, xoá. Bài người khác: xem trang cá nhân, báo cáo.
 * Chỉ có các mục backend hỗ trợ (PUT/DELETE /posts/{id}, POST /report).
 */
export function PostMenu({ post, onDeleted }: {
  post: post; onDeleted?: (id: string) => void;
}) {
  const { user } = useAuth();
  const mine = post.isOwner ?? post.author.id === user.id;
  const button = useRef<ComponentRef<typeof Pressable>>(null);
  const { width, height } = useWindowDimensions();
  const [at, setAt] = useState<{ top: number; right: number } | null>(null);

  // Menu nằm trong Modal (không bị khung bài viết cắt mất), canh theo vị trí nút "…" trên màn hình.
  // Bài sát đáy màn hình: đẩy menu lên để không bị khuất.
  const open = () => button.current?.measureInWindow((x, y, w, h) => setAt({ top: Math.max(8, Math.min(y + h + 4, height - MENU_MAX_H)), right: Math.max(8, width - (x + w)) }));
  const close = () => setAt(null);
  const run = (fn: () => void) => () => { close(); fn(); };

  const remove = () => confirmAction('Xoá bài viết?', 'Bài viết sẽ bị xoá vĩnh viễn, không khôi phục được.', 'Xoá', async () => {
    try {
      await socialApi.deletePost(post.id);
      useChangedPosts.getState().markDeleted(post.id);
      onDeleted?.(post.id);
    } catch (e) {
      notify('Không thể xoá bài viết', e instanceof Error ? e.message : 'Vui lòng thử lại.');
    }
  });

  const groups: Item[][] = mine
    ? [
      [
        { icon: 'pencil', label: 'Chỉnh sửa bài viết', onPress: run(() => go(`/posts/${post.id}?edit=1`)) },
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
    </>
  );
}

const s = StyleSheet.create({
  dots: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  menu: {
    position: 'absolute', backgroundColor: colors.card, borderRadius: radius.lg, padding: 8,
    shadowColor: colors.shadow, shadowOpacity: 0.2, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 10,
  },
  group: { borderTopWidth: 1, borderTopColor: colors.hoverOnBg, marginTop: 6, paddingTop: 6 },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 10, paddingVertical: 9, borderRadius: radius.md },
  label: { fontSize: font.md, fontWeight: '600', color: colors.text },
  hint: { fontSize: font.xs, color: colors.muted, marginTop: 1 },
});
