import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View, type ScrollView } from 'react-native';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { Loading } from '@/components/loading';
import { Screen } from '@/components/screen';
import { useAuth } from '@/context/auth';
import { socialApi } from '@/modules/social-score/api/social-api';
import type { feed_page, post } from '@/modules/social-score/api/types';
import { ComposerCard } from '@/modules/social-score/components/composer-card';
import { PostCard } from '@/modules/social-score/components/post-card';
import { PostListFooter } from '@/modules/social-score/components/post-list-footer';
import { usePostPages } from '@/modules/social-score/hooks/use-post-pages';
import { readFeedCache, writeFeedCache } from '@/modules/social-score/utils/feed-cache';

const CHECK_NEW_MS = 60_000;
const getPage = (after?: string) => socialApi.getFeed(after);

/** Bảng tin: khung đăng bài và danh sách bài viết (GET /activity-feeds), tự tải thêm khi cuộn, báo khi có bài mới. */
export function FeedScreen({ onOpenPost, onCreatePost }: { onOpenPost: (post: post) => void; onCreatePost: () => void }) {
  const { user } = useAuth();
  const [cached] = useState(() => readFeedCache(user.id));
  const saveCache = useCallback((page: feed_page) => writeFeedCache(user.id, page), [user.id]);
  const feed = usePostPages(getPage, { initial: cached, onFirstPage: saveCache });
  const { refresh, newestAt } = feed;
  const [refreshing, setRefreshing] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const reload = async () => {
    setRefreshing(true);
    await refresh();
    setNewCount(0);
    setRefreshing(false);
  };
  const showNew = async () => {
    await reload();
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  // Mỗi lần quay lại màn hình (vd. vừa đăng bài xong) thì tải lại.
  useFocusEffect(useCallback(() => { void refresh({ keepOlder: true }).then(() => setNewCount(0)); }, [refresh]));

  // Đang mở bảng tin thì cứ một phút hỏi xem có bài mới hơn bài mới nhất đang hiện không.
  useFocusEffect(useCallback(() => {
    if (!newestAt) return undefined;
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      socialApi.getNewFeedCount(newestAt + 1).then((r) => setNewCount(r.count)).catch(() => undefined);
    }, CHECK_NEW_MS);
    return () => clearInterval(timer);
  }, [newestAt]));

  return (
    <View style={{ flex: 1 }}>
      <Screen
        scrollRef={scroll} onRefresh={reload} refreshing={refreshing}
        onEndReached={feed.error ? undefined : feed.loadMore}
      >
        <ComposerCard onCreate={onCreatePost} />
        <View style={styles.tools}>
          <Button small variant="soft" icon="refresh" title="Làm mới" loading={refreshing} onPress={reload} />
        </View>

        {feed.loading ? <Loading /> : feed.error && feed.posts.length === 0 ? (
          <ErrorBox message={feed.error} onRetry={reload} />
        ) : feed.posts.length === 0 && !feed.hasNext ? (
          <Card><Empty icon="newspaper-outline" text="Bảng tin đang yên ắng. Hãy chia sẻ bài viết đầu tiên với cộng đồng." action={<Button small title="Tạo bài viết" icon="add" onPress={onCreatePost} />} /></Card>
        ) : (
          <>
            {feed.posts.map((post) => (
              <PostCard key={post.id} post={post} onOpen={() => onOpenPost(post)} onUpdate={feed.update} onDeleted={feed.remove} />
            ))}
            <PostListFooter error={feed.error} hasNext={feed.hasNext} onRetry={feed.hasNext ? feed.loadMore : reload} endText="Bạn đã xem hết bài viết." />
          </>
        )}
      </Screen>
      {newCount > 0 ? (
        <View style={styles.newPosts}>
          <Button small icon="arrow-up" title={`Có ${newCount} bài viết mới`} loading={refreshing} onPress={showNew} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tools: { flexDirection: 'row', justifyContent: 'flex-end' },
  newPosts: { position: 'absolute', top: 68, left: 0, right: 0, alignItems: 'center', pointerEvents: 'box-none' },
});
