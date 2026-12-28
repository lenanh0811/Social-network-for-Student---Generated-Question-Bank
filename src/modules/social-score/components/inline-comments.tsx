import { Ionicons } from '@expo/vector-icons';
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Text } from '@/components/text';
import { smooth, type Interaction } from '@/components/interaction';
import { useAuth } from '@/context/auth';
import { socialApi } from '@/modules/social-score/api/social-api';
import type { comment } from '@/modules/social-score/api/types';
import { Avatar } from '@/modules/social-score/components/avatar';
import { CommentBubble } from '@/modules/social-score/components/comment-bubble';
import { confirmAction, notify } from '@/modules/social-score/utils/dialog';
import { useBlockedIds } from '@/modules/relationship-privacy/hooks/use-blocked-ids';
import { wordCount } from '@/modules/social-score/utils/text';
import { colors, font, radius } from '@/theme';

const MAX_COMMENT_WORDS = 500;
const PAGE = 5;
const DETAIL_PAGE = 20;

/** Nối hai danh sách, không lặp bình luận. */
const merge = (a: comment[], b: comment[]) => [...new Map([...a, ...b].map((c) => [c.id, c])).values()];

export type InlineCommentsHandle = {
  /** Mở danh sách bình luận (tải trang đầu nếu chưa tải). */
  open: () => void;
  /** Đưa con trỏ vào ô nhập bình luận. */
  focus: () => void;
};

/**
 * Bình luận dưới bài viết, kiểu Facebook: danh sách bình luận + ô "Bình luận dưới tên …". Dùng cho cả Bảng tin và trang chi tiết.
 * Bảng tin chỉ tải khi bấm mở; trang chi tiết (`startOpen`) tải ngay khi vào.
 * Bình luận của tôi có nút "…" để xoá (DELETE /comments/{id}).
 */
export const InlineComments = forwardRef<InlineCommentsHandle, {
  postId: string; total: number; onCountChange: (change: number) => void; startOpen?: boolean;
}>(function InlineComments({ postId, total, onCountChange, startOpen = false }, ref) {
  const { user } = useAuth();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [comments, setComments] = useState<comment[] | null>(null);
  const [after, setAfter] = useState<string>();
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(startOpen);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const firstName = user.name.trim().split(/\s+/).pop() ?? '';

  const fetchPage = useCallback((cursor?: string) => socialApi.getCommentsPage(postId, cursor, startOpen ? DETAIL_PAGE : PAGE)
    .then((page) => {
      setComments((cur) => merge(cur ?? [], page.comments));
      setAfter(page.after);
      setHasNext(page.hasNext);
    })
    .catch((error: unknown) => notify('Không thể tải bình luận', error instanceof Error ? error.message : 'Vui lòng thử lại.'))
    .finally(() => setLoading(false)), [postId, startOpen]);
  const loadPage = (cursor?: string) => { setLoading(true); return fetchPage(cursor); };
  useEffect(() => { if (startOpen) void fetchPage(); }, [startOpen, fetchPage]);

  const open = () => { if (comments === null && !loading && total > 0) void loadPage(); };
  useImperativeHandle(ref, () => ({ open, focus: () => { open(); input.current?.focus(); } }));

  const send = async () => {
    const content = draft.trim();
    if (!content || sending) return;
    if (wordCount(content) > MAX_COMMENT_WORDS) {
      notify('Bình luận quá dài', `Bình luận tối đa ${MAX_COMMENT_WORDS} từ.`);
      return;
    }
    setSending(true);
    try {
      const created = await socialApi.createComment(postId, content);
      if (comments === null && total > 0) await loadPage(); // chưa mở danh sách thì tải bình luận cũ trước, để không bị che mất
      setComments((cur) => merge(cur ?? [], [created]));
      setDraft('');
      onCountChange(1);
    } catch (error) {
      notify('Không thể bình luận', error instanceof Error ? error.message : 'Vui lòng thử lại.');
    } finally {
      setSending(false);
    }
  };

  const remove = (c: comment) => confirmAction('Xoá bình luận?', 'Bạn có chắc muốn xoá bình luận này không?', 'Xoá', async () => {
    try {
      await socialApi.deleteComment(c.id);
      setComments((cur) => (cur ?? []).filter((x) => x.id !== c.id));
      onCountChange(-1);
    } catch (error) {
      notify('Không thể xoá bình luận', error instanceof Error ? error.message : 'Vui lòng thử lại.');
    }
  });

  const blocked = useBlockedIds();
  const visible = (comments ?? []).filter((c) => !c.isHidden && !blocked.has(c.author.id));
  const canSend = !!draft.trim() && !sending;

  return (
    <View style={s.wrap}>
      {visible.map((c) => (
        <CommentBubble
          key={c.id} c={c}
          mine={c.isOwner ?? c.author.id === user.id}
          onDelete={() => remove(c)}
        />
      ))}
      {loading ? <ActivityIndicator color={colors.primary} style={{ alignSelf: 'flex-start', marginLeft: 44 }} /> : null}
      {startOpen && comments !== null && !visible.length && !hasNext && !loading ? <Text style={s.empty}>Chưa có bình luận. Hãy bắt đầu cuộc trò chuyện!</Text> : null}
      {comments !== null && hasNext && !loading ? (
        <TextButton label="Xem thêm bình luận" onPress={() => loadPage(after)} />
      ) : comments === null && total > 0 && !loading ? (
        <TextButton label={`Xem ${total} bình luận`} onPress={open} />
      ) : null}

      <View style={s.composer}>
        <Avatar user={{ id: user.id, name: user.name, avatarUrl: user.avatarUrl }} size={32} />
        <View style={s.field}>
          <TextInput
            ref={input} value={draft} onChangeText={setDraft} editable={!sending}
            placeholder={`Bình luận dưới tên ${firstName}`} placeholderTextColor={colors.muted}
            onSubmitEditing={send} returnKeyType="send" submitBehavior="submit"
            style={[s.input, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
            accessibilityLabel="Viết bình luận"
          />
          <Pressable onPress={send} disabled={!canSend} accessibilityRole="button" accessibilityLabel="Gửi bình luận" hitSlop={6}
            style={(st) => [s.send, smooth, (st as Interaction).hovered && canSend && { backgroundColor: colors.hoverOnBg }]}>
            {sending ? <ActivityIndicator size="small" color={colors.primary} /> : <Ionicons name="send" size={18} color={canSend ? colors.primary : colors.disabled} />}
          </Pressable>
        </View>
      </View>
    </View>
  );
});

function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ alignSelf: 'flex-start' }}>
      {(st) => <Text style={[s.more, (st as Interaction).hovered && { textDecorationLine: 'underline' }]}>{label}</Text>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  wrap: { marginHorizontal: 12, paddingHorizontal: 4, paddingTop: 8, paddingBottom: 12, gap: 8, borderTopWidth: 1, borderTopColor: colors.hoverOnBg },
  more: { fontSize: font.md, fontWeight: '600', color: colors.muted },
  empty: { fontSize: font.md, color: colors.muted },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bg, borderRadius: radius.pill, paddingLeft: 12, paddingRight: 4, minHeight: 36 },
  input: { flex: 1, fontSize: font.md, color: colors.text, paddingVertical: 8 },
  send: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
