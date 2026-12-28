import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ErrorBox } from '@/components/error-box';
import { Loading } from '@/components/loading';
import { Screen } from '@/components/screen';
import { useAuth } from '@/context/auth';
import { socialApi } from '@/modules/social-score/api/social-api';
import type { post } from '@/modules/social-score/api/types';
import { useChangedPosts } from '@/modules/social-score/hooks/changed-posts';
import { PostScreen } from '@/modules/social-score/screens/post';
import { confirmAction, notify } from '@/components/feedback';

export default function PostRoute() {
  const { id, edit, comment } = useLocalSearchParams<{ id: string; edit?: string; comment?: string }>();
  const { user } = useAuth();
  const [post, setPost] = useState<post | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    socialApi
      .getPost(id)
      .then((result) => { if (active) setPost(result); })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : 'Không thể tải bài viết.'); });
    return () => { active = false; };
  }, [id]);

  const deletePost = () => {
    confirmAction('Xoá bài viết?', 'Bài viết sẽ bị xoá vĩnh viễn.', 'Xoá', async () => {
      try {
        await socialApi.deletePost(id);
        useChangedPosts.getState().markDeleted(id);
        if (router.canGoBack()) router.back(); else router.replace('/social'); // mở thẳng bằng link thì không có trang trước
      } catch (cause) {
        notify('Không thể xoá bài viết', cause instanceof Error ? cause.message : 'Vui lòng thử lại.');
      }
    });
  };

  if (error) return <Screen><ErrorBox message={error} onRetry={() => router.back()} /></Screen>;
  if (!post) return <Screen><Loading /></Screen>;

  return <PostScreen post={post} canManage={post.isOwner ?? post.author.id === user.id} onDelete={deletePost} onUpdate={setPost} startEditing={edit === '1'} focusCommentId={comment} />;
}
