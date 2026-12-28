import { useCallback, useEffect } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { Loading } from '@/components/loading';
import { socialApi } from '@/modules/social-score/api/social-api';
import { PostCard } from '@/modules/social-score/components/post-card';
import { usePostPages } from '@/modules/social-score/hooks/use-post-pages';
import { go } from '@/utils/navigation';

/** Bài viết trên trang cá nhân: của một người (`userId`), hoặc của tôi nếu không truyền. */
export function UserPostList({ userId }: { userId?: string }) {
  const getPage = useCallback((after?: string) => (userId ? socialApi.getUserPosts(userId, after) : socialApi.getMyPosts(after)), [userId]);
  const list = usePostPages(getPage);
  const { refresh } = list;
  useEffect(() => { void refresh(); }, [refresh]);
  if (list.loading) return <Loading />;
  if (list.error && !list.posts.length) return <ErrorBox message={list.error} onRetry={() => void refresh()} />;
  if (!list.posts.length) return <Card><Empty icon="newspaper-outline" text={userId ? 'Chưa có bài viết nào.' : 'Bạn chưa có bài viết nào.'} /></Card>;
  return (
    <>
      {list.posts.map((p) => <PostCard key={p.id} post={p} onOpen={() => go(`/posts/${p.id}`)} onUpdate={list.update} onDeleted={list.remove} />)}
      {list.error ? <ErrorBox message={list.error} onRetry={list.loadMore} /> : list.hasNext ? (
        <View style={{ alignItems: 'center' }}><Button variant="outline" title="Xem thêm bài viết" loading={list.loadingMore} onPress={list.loadMore} /></View>
      ) : null}
    </>
  );
}
