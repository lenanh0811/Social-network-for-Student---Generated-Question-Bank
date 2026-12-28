import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Text } from '@/components/text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { socialApi } from '@/modules/social-score/api/social-api';
import type { media_asset, post } from '@/modules/social-score/api/types';
import { MediaUpload } from '@/modules/social-score/components/media-upload';
import { PostCard } from '@/modules/social-score/components/post-card';
import { notify } from '@/components/feedback';
import { useChangedPosts } from '@/modules/social-score/hooks/changed-posts';
import { wordCount } from '@/modules/social-score/utils/text';
import { colors, font } from '@/theme';
import { CommentContext } from '@/modules/social-score/components/comment-context';

const MAX_POST_WORDS = 500;
const isVideoUrl = (url: string) => /\.(mp4|mov|m4v|webm)(?:$|[?#])/i.test(url);

/** Chi tiết bài viết: nội dung, (chủ bài) sửa/xoá, bình luận. Tiêu đề và nút quay lại do thanh tiêu đề của Stack lo. */
export function PostScreen({ post, canManage, onDelete, onUpdate, startEditing = false, focusCommentId }: {
  post: post;
  canManage: boolean;
  onDelete: () => void;
  onUpdate: (post: post) => void;
  /** Mở sẵn chế độ sửa (đi từ mục "Chỉnh sửa bài viết" trong menu "…"). */
  startEditing?: boolean;
  /** Mở từ thông báo bình luận: hiện bình luận đó kèm ngữ cảnh ở đầu trang. */
  focusCommentId?: string;
}) {
  const [editing, setEditing] = useState(canManage && startEditing);
  const [content, setContent] = useState(post.content);
  const [media, setMedia] = useState<media_asset[]>(
    post.mediaUrls.map((url) => ({
      uri: url,
      url,
      name: url.split('/').pop() ?? 'media',
      mimeType: isVideoUrl(url) ? 'video/mp4' : 'image/jpeg',
      mediaType: isVideoUrl(url) ? 'video' : 'image',
    })),
  );
  const [saving, setSaving] = useState(false);

  const saveEdit = async () => {
    const trimmed = content.trim();
    if (!trimmed || wordCount(trimmed) > MAX_POST_WORDS) {
      notify('Nội dung không hợp lệ', `Nhập nội dung từ 1 đến ${MAX_POST_WORDS} từ.`);
      return;
    }
    setSaving(true);
    try {
      const saved = await socialApi.updatePost(post.id, { content: trimmed, media: media.filter((asset) => asset.url) });
      useChangedPosts.getState().markEdited(saved);
      onUpdate(saved);
      setEditing(false);
    } catch (error) {
      notify('Không thể sửa bài viết', error instanceof Error ? error.message : 'Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      {canManage ? (
        <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'flex-end' }}>
          <Button small variant="outline" icon={editing ? 'close' : 'create-outline'} title={editing ? 'Huỷ sửa' : 'Sửa bài'} onPress={() => setEditing((current) => !current)} />
          <Button small variant="danger" icon="trash-outline" title="Xoá" onPress={onDelete} />
        </View>
      ) : null}
      {focusCommentId ? <CommentContext commentId={focusCommentId} /> : null}
      {editing ? (
        <Card>
          <TextInput
            multiline
            value={content}
            onChangeText={setContent}
            placeholderTextColor={colors.muted}
            style={{ minHeight: 130, fontSize: font.md, color: colors.text, textAlignVertical: 'top' }}
          />
          <Text style={{ textAlign: 'right', color: colors.muted, fontSize: font.xs }}>{wordCount(content)}/{MAX_POST_WORDS} từ</Text>
          <MediaUpload value={media} onChange={setMedia} />
          <Button title="Lưu thay đổi" onPress={saveEdit} loading={saving} />
        </Card>
      ) : (
        <PostCard post={post} onOpen={() => undefined} onUpdate={onUpdate} detail menu={!canManage} />
      )}
    </Screen>
  );
}
