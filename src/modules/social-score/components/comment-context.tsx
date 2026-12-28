import { ActivityIndicator, View } from 'react-native';
import { Text } from '@/components/text';
import { Card } from '@/components/card';
import { useLoad } from '@/hooks/use-load';
import { useBlockedIds } from '@/modules/relationship-privacy/hooks/use-blocked-ids';
import { socialApi } from '@/modules/social-score/api/social-api';
import type { comment } from '@/modules/social-score/api/types';
import { Avatar } from '@/modules/social-score/components/avatar';
import { colors, font, radius } from '@/theme';
import { timeAgo } from '@/utils/time-ago';

/** Bình luận được nhắc trong thông báo, cùng ngữ cảnh (GET /comments/{id}/context); bình luận đích được tô nổi. */
export function CommentContext({ commentId }: { commentId: string }) {
  const { data, loading, error } = useLoad(() => socialApi.getCommentContext(commentId), [commentId]);
  // Trải phẳng bình luận gốc + các trả lời để hiển thị theo thứ tự.
  const flat: { c: comment; depth: number }[] = [];
  const blocked = useBlockedIds();
  const walk = (list: comment[], depth: number) => list.filter((c) => !blocked.has(c.author.id)).forEach((c) => { flat.push({ c, depth }); walk(c.replies ?? [], depth + 1); });
  walk(data ?? [], 0);
  return (
    <Card style={{ gap: 8, borderColor: colors.primary }}>
      <Text style={{ fontSize: font.md, fontWeight: '700', color: colors.text }}>Bình luận trong thông báo</Text>
      {loading && !data ? <ActivityIndicator color={colors.primary} /> : null}
      {error ? <Text style={{ color: colors.muted }}>Không tải được bình luận này (có thể đã bị xoá).</Text> : null}
      {flat.map(({ c, depth }) => {
        const target = c.id === commentId;
        return (
          <View key={c.id} style={{ flexDirection: 'row', gap: 8, marginLeft: Math.min(depth, 3) * 28 }}>
            <Avatar user={c.author} size={28} />
            <View style={{ flexShrink: 1, gap: 2 }}>
              <View style={{ backgroundColor: target ? colors.primarySoft : colors.bg, borderRadius: radius.lg, paddingHorizontal: 12, paddingVertical: 8, borderWidth: target ? 1 : 0, borderColor: colors.primary }}>
                <Text style={{ fontSize: font.sm, fontWeight: '600', color: colors.text }}>{c.author.name}</Text>
                <Text style={{ fontSize: font.md, color: c.isHidden ? colors.muted : colors.text }}>{c.isHidden ? 'Bình luận đã bị xoá' : c.content}</Text>
              </View>
              <Text style={{ fontSize: font.xs, color: colors.muted, marginLeft: 12 }}>{timeAgo(c.createdAt)}</Text>
            </View>
          </View>
        );
      })}
    </Card>
  );
}
