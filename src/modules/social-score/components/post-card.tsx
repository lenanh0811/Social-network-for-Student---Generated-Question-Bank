import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/components/badge';
import { Card } from '@/components/card';
import { socialApi } from '@/modules/social-score/api/social-api';
import type { post, reaction_type } from '@/modules/social-score/api/types';
import { Avatar } from '@/modules/social-score/components/avatar';
import { notify } from '@/modules/social-score/utils/dialog';
import { go } from '@/utils/navigation';
import { hoverBg, smooth, type Interaction } from '@/components/interaction';
import { ReactionButton, REACTIONS, reactionOf } from '@/modules/social-score/components/reaction-button';
import { ReactionIcon } from '@/modules/social-score/components/reaction-icon';
import { InlineComments, type InlineCommentsHandle } from '@/modules/social-score/components/inline-comments';
import { PostMenu } from '@/modules/social-score/components/post-menu';
import { VisibilityIcon } from '@/modules/social-score/components/audience-picker';
import { timeAgo } from '@/utils/time-ago';
import { colors } from '@/theme';

export function PostCard({ post, onOpen, onUpdate, onDeleted, inlineComments = true, menu = true }: {
  post: post;
  onOpen: () => void;
  onUpdate: (post: post) => void;
  /** Gỡ bài khỏi danh sách sau khi xoá. Không truyền thì menu "…" không có mục Xoá. */
  onDeleted?: (id: string) => void;
  /** Nút "…" ở góc phải. Tắt ở trang chi tiết bài viết vì trang đó đã có nút Sửa / Xoá riêng. */
  menu?: boolean;
  /** Bình luận ngay dưới bài (Bảng tin, trang cá nhân). Tắt ở trang chi tiết bài viết vì trang đó đã có khu bình luận đầy đủ. */
  inlineComments?: boolean;
}) {
  const comments = useRef<InlineCommentsHandle>(null);
  const openComments = () => (inlineComments ? comments.current?.open() : onOpen());
  const focusComment = () => (inlineComments ? comments.current?.focus() : onOpen());
  const [reacting, setReacting] = useState(false);
  const [width, setWidth] = useState(0);

  /** Đổi giao diện ngay (lạc quan), rồi đồng bộ với kết quả server; lỗi thì trả lại như cũ. */
  const react = async (type: Exclude<reaction_type, 'NONE'>) => {
    if (reacting) return;
    const next = post.myReaction === type ? 'NONE' : type; // bấm lại cùng loại => gỡ
    const counts = { ...post.reactionCounts };
    if (post.myReaction !== 'NONE') counts[post.myReaction] = Math.max(0, (counts[post.myReaction] ?? 1) - 1);
    if (next !== 'NONE') counts[next] = (counts[next] ?? 0) + 1;
    const delta = (next === 'NONE' ? 0 : 1) - (post.myReaction === 'NONE' ? 0 : 1);
    onUpdate({ ...post, myReaction: next, reactionCounts: counts, reactionCount: Math.max(0, post.reactionCount + delta) });
    setReacting(true);
    try {
      const result = await socialApi.react(post.id, type);
      onUpdate({ ...post, myReaction: result.myReaction, reactionCount: result.totalCount, reactionCounts: Object.keys(result.counts).length > 1 ? result.counts : counts });
    } catch (error) {
      onUpdate(post);
      notify('Không thể bày tỏ cảm xúc', error instanceof Error ? error.message : 'Vui lòng thử lại.');
    } finally {
      setReacting(false);
    }
  };

  const tag = post.postType === 'LEARNING_VIDEO' ? 'Video học tập'
    : post.postType === 'QUESTION_APPROVED_NOTIFICATION' ? 'Câu hỏi được duyệt' : undefined;

  return (
    <Card style={{ padding: 0, gap: 0 }}>
      <View style={styles.authorRow}>
        <Pressable onPress={() => go(`/users/${post.author.id}`)} style={styles.authorLink} accessibilityRole="link">
          {(s) => (
            <>
              <Avatar user={post.author} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.authorName, (s as Interaction).hovered && styles.underline]} numberOfLines={1}>{post.author.name}</Text>
                <View style={styles.metaRow}>
                  <Text style={styles.timestamp}>{timeAgo(post.createdAt)}{post.isEdited ? ' · Đã chỉnh sửa' : ''}{post.visibility ? ' ·' : ''}</Text>
                  {post.visibility ? <VisibilityIcon value={post.visibility} /> : null}
                </View>
              </View>
            </>
          )}
        </Pressable>
        {tag ? <Badge label={tag} fg={colors.primary} bg={colors.primarySoft} /> : null}
        {menu ? <PostMenu post={post} onUpdate={onUpdate} onDeleted={onDeleted} /> : null}
      </View>

      <Pressable onPress={onOpen}><Text style={styles.content}>{post.content}</Text></Pressable>

      {post.mediaUrls.length > 0 ? (
        <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          {width > 0 ? (
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
              {post.mediaUrls.map((url) =>
                isVideo(url) ? (
                  <View key={url} style={[styles.video, { width }]}>
                    <Ionicons name="play-circle" size={56} color="#fff" />
                    <Text style={{ color: '#fff', marginTop: 4 }}>Video</Text>
                  </View>
                ) : (
                  <Image key={url} source={{ uri: url }} style={{ width, height: 300, backgroundColor: colors.border }} resizeMode="cover" />
                ),
              )}
            </ScrollView>
          ) : null}
          {post.mediaUrls.length > 1 ? <View style={styles.counter}><Text style={styles.counterText}>{post.mediaUrls.length} ảnh · vuốt để xem</Text></View> : null}
        </View>
      ) : null}

      <Summary post={post} onOpenComments={openComments} />

      <View style={styles.actionRow}>
        <ReactionButton value={post.myReaction} onReact={react} disabled={reacting} />
        <Pressable accessibilityRole="button" onPress={focusComment} style={(s) => [styles.action, smooth, hoverBg(s)]}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.muted} />
          <Text style={styles.actionText}>Bình luận</Text>
        </Pressable>
      </View>

      {inlineComments ? (
        <InlineComments
          ref={comments} postId={post.id} total={post.commentCount}
          onCountChange={(d) => onUpdate({ ...post, commentCount: Math.max(0, post.commentCount + d) })}
        />
      ) : null}
    </Card>
  );
}

function isVideo(url: string) {
  return /\.(mp4|mov|m4v|webm)(?:$|[?#])/i.test(url);
}

/** Dòng tổng kết kiểu Facebook: tối đa 3 biểu tượng cảm xúc nhiều nhất + tổng số bên trái, số bình luận bên phải. */
function Summary({ post, onOpenComments }: { post: post; onOpenComments: () => void }) {
  if (!post.reactionCount && !post.commentCount) return null;
  const counts = post.reactionCounts ?? {};
  let top = REACTIONS.filter((r) => (counts[r.type] ?? 0) > 0).sort((a, b) => (counts[b.type] ?? 0) - (counts[a.type] ?? 0)).slice(0, 3);
  if (!top.length && post.reactionCount) top = [reactionOf(post.myReaction) ?? REACTIONS[0]];
  const others = post.reactionCount - (post.myReaction === 'NONE' ? 0 : 1);
  return (
    <View style={styles.summary}>
      {post.reactionCount ? (
        <View style={styles.summaryLeft} accessibilityLabel={`${post.reactionCount} lượt bày tỏ cảm xúc`}>
          <View style={{ flexDirection: 'row' }}>
            {top.map((r, i) => (
              <View key={r.type} style={[styles.bubble, { marginLeft: i ? -4 : 0, zIndex: 3 - i }]}><ReactionIcon type={r.type} size={18} /></View>
            ))}
          </View>
          <Text style={styles.summaryText}>{post.myReaction !== 'NONE' ? (others > 0 ? `Bạn và ${others} người khác` : 'Bạn') : post.reactionCount}</Text>
        </View>
      ) : <View />}
      {post.commentCount ? (
        <Pressable onPress={onOpenComments} accessibilityRole="link">
          {(s) => <Text style={[styles.summaryText, (s as Interaction).hovered && styles.underline]}>{post.commentCount} bình luận</Text>}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  authorRow: { padding: 16, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  authorLink: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  authorName: { color: colors.text, fontSize: 15, fontWeight: '600' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  timestamp: { color: colors.muted, fontSize: 12 },
  content: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 14, color: colors.text, fontSize: 15, lineHeight: 22 },
  video: { height: 220, backgroundColor: '#111827', alignItems: 'center', justifyContent: 'center' },
  counter: { position: 'absolute', right: 10, bottom: 10, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  counterText: { color: '#fff', fontSize: 12 },
  actionRow: { marginHorizontal: 12, paddingVertical: 4, borderTopWidth: 1, borderTopColor: colors.hoverOnBg, flexDirection: 'row', gap: 4 },
  action: { flex: 1, minHeight: 36, borderRadius: 999, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  actionText: { color: colors.muted, fontSize: 15, fontWeight: '600' },
  underline: { textDecorationLine: 'underline' },
  summary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  summaryLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  summaryText: { color: colors.muted, fontSize: 15 },
  bubble: { borderRadius: 11, borderWidth: 2, borderColor: '#fff' },
});
