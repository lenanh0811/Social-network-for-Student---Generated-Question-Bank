import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { H2 } from '@/components/heading';
import { Loading } from '@/components/loading';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { useLoad } from '@/hooks/use-load';
import { socialApi } from '@/modules/social-score/api/social-api';
import { PostCard } from '@/modules/social-score/components/post-card';
import { PostListFooter } from '@/modules/social-score/components/post-list-footer';
import { usePostPages } from '@/modules/social-score/hooks/use-post-pages';
import { go } from '@/utils/navigation';

/** Video bài giảng của các môn đang học (GET /video-posts), lọc theo môn. */
export default function VideosScreen() {
  const [subjectId, setSubjectId] = useState<string>();
  const { data: subjects } = useLoad(socialApi.getSubjects);
  return (
    // Đổi môn thì tạo lại danh sách từ đầu.
    <VideoList
      key={subjectId ?? 'all'} subjectId={subjectId}
      filter={(
        <Row>
          <Chip label="Tất cả môn" active={!subjectId} onPress={() => setSubjectId(undefined)} />
          {subjects?.map((s) => <Chip key={s.id} label={`${s.code} · ${s.name}`} active={subjectId === s.id} onPress={() => setSubjectId(s.id)} />)}
        </Row>
      )}
    />
  );
}

function VideoList({ subjectId, filter }: { subjectId?: string; filter: React.ReactNode }) {
  const getPage = useCallback((after?: string) => socialApi.getVideoPosts(subjectId, after), [subjectId]);
  const list = usePostPages(getPage);
  const { refresh } = list;
  useFocusEffect(useCallback(() => { void refresh({ keepOlder: true }); }, [refresh]));
  return (
    <Screen onRefresh={() => void refresh()} onEndReached={list.error ? undefined : list.loadMore}>
      <Card><H2>Video bài giảng</H2>{filter}</Card>
      {list.loading ? <Loading /> : list.error && list.posts.length === 0 ? (
        <ErrorBox message={list.error} onRetry={() => void refresh()} />
      ) : list.posts.length === 0 ? (
        <Card><Empty icon="videocam-outline" text="Chưa có video bài giảng nào." /></Card>
      ) : (
        <>
          {list.posts.map((post) => (
            <PostCard key={post.id} post={post} onOpen={() => go(`/posts/${post.id}`)} onUpdate={list.update} onDeleted={list.remove} />
          ))}
          <PostListFooter error={list.error} hasNext={list.hasNext} onRetry={list.hasNext ? list.loadMore : () => void refresh()} endText="Bạn đã xem hết video." />
        </>
      )}
    </Screen>
  );
}
