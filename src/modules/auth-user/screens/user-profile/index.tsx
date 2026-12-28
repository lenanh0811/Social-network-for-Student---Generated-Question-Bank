import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, useWindowDimensions, View } from 'react-native';
import { getUser } from '@/modules/auth-user/api/client';
import type { PublicProfile } from '@/modules/auth-user/api/types';
import { InfoRow } from '@/modules/auth-user/components/auth-ui';
import { PROFILE_W, ProfileHero } from '@/modules/auth-user/components/profile-hero';
import { BadgesCard } from '@/modules/auth-user/components/badges-card';
import { useRelationship } from '@/modules/relationship-privacy/components/relationship-panel';
import { socialApi } from '@/modules/social-score/api/social-api';
import type { post } from '@/modules/social-score/api/types';
import { PostCard } from '@/modules/social-score/components/post-card';
import { ApiError } from '@/api/backend';
import { Empty } from '@/components/empty';
import { useLoad } from '@/hooks/use-load';
import { colors } from '@/theme';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ErrorBox } from '@/components/error-box';
import { go } from '@/utils/navigation';
import { H2 } from '@/components/heading';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Screen } from '@/components/screen';

const ROLE = { student: 'Sinh viên', lecturer: 'Giảng viên', admin: 'Quản trị viên' } as const;

/** Backend vẫn trả hồ sơ khi hai người đã chặn nhau, nhưng từ chối danh sách bài viết với mã này (đúng cho cả hai chiều chặn). */
const BLOCKED_CODE = '2305';
const isBlockedPair = (userId: string) => socialApi.getUserPosts(userId, undefined, 1)
  .then(() => false, (e: unknown) => e instanceof ApiError && e.code === BLOCKED_CODE);

function UserPosts({ userId }: { userId: string }) {
  const [posts, setPosts] = useState<post[]>([]);
  const { loading, error } = useLoad(async () => { const p = await socialApi.getUserPosts(userId); setPosts(p.posts); return p; }, [userId]);
  return (
    <>
      {loading ? <ActivityIndicator color={colors.primary} style={{ margin: 20 }} /> : null}
      {error ? <Card><Muted>{error}</Muted></Card> : null}
      {!loading && !error && posts.length === 0 ? <Card style={{ alignItems: 'center', paddingVertical: 28 }}><Muted>Chưa có bài viết nào.</Muted></Card> : null}
      {posts.map((p) => (
        <PostCard key={p.id} post={p} onOpen={() => go(`/posts/${p.id}`)} onUpdate={(u) => setPosts((c) => c.map((x) => (x.id === u.id ? u : x)))} onDeleted={(id) => setPosts((c) => c.filter((x) => x.id !== id))} />
      ))}
    </>
  );
}

/** GET /users/{userId} — hồ sơ công khai của người khác, trình bày giống trang cá nhân của tôi. */
export default function UserProfileScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { data: page, error, loading, reload } = useLoad(async () => {
    const [profile, hidden] = await Promise.all([getUser(userId), isBlockedPair(userId)]);
    return { profile, hidden };
  }, [userId]);
  if (page) return <Loaded key={page.profile.id} u={page.profile} hidden={page.hidden} reload={reload} />;
  return (
    <Screen wide>
      {loading ? <Loading /> : null}
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
    </Screen>
  );
}

/** Trang khi đã có hồ sơ: hook quan hệ cần `u`, và nút kết bạn/theo dõi nằm trong đầu trang. */
function Loaded({ u, hidden, reload }: { u: PublicProfile; hidden: boolean; reload: () => void }) {
  const [tab, setTab] = useState<'posts' | 'about'>('posts');
  const wide = useWindowDimensions().width >= 960;
  const rel = useRelationship({ userId: u.id, name: u.name, role: u.role, onUnblocked: reload });

  // Đề: chặn thì hai bên không xem được trang cá nhân của nhau. Người chặn vẫn cần nút bỏ chặn.
  if (rel.blocked) {
    return <Screen>{rel.notices}<View style={{ alignItems: 'flex-start' }}>{rel.actions}</View></Screen>;
  }
  if (hidden && rel.loading) return <Screen><Loading /></Screen>;
  if (hidden) {
    return <Screen><Card><Empty icon="lock-closed-outline" text="Bạn không xem được trang cá nhân này." /></Card></Screen>;
  }

  const about = (
    <Card>
      <H2>Giới thiệu</H2>
      <InfoRow icon="person-outline" label="Vai trò" value={ROLE[u.role]} />
      <InfoRow icon="business-outline" label="Khoa / Trường" value={u.faculty} />
      {u.role === 'student' ? <InfoRow icon="school-outline" label="Chuyên ngành" value={u.major} /> : null}
      {u.role === 'student' ? <InfoRow icon="people-outline" label="Lớp" value={u.className} /> : null}
    </Card>
  );
  const questions = <Button title="Xem câu hỏi đã đóng góp" variant="outline" icon="albums-outline" onPress={() => go(`/exam-bank/user/${u.id}`)} />;

  return (
    <Screen
      wide
      hero={(
        <ProfileHero
          name={u.name} avatarUrl={u.avatarUrl} coverUrl={u.coverUrl} frameUrl={u.frameUrl} meta={rel.meta}
          subtitle={[ROLE[u.role], u.faculty, u.role === 'student' ? u.major : undefined].filter(Boolean).join(' · ')}
          bio={u.bio} action={rel.actions}
          tabs={[['posts', 'Bài viết'], ['about', 'Giới thiệu']] as const}
          tab={tab} setTab={setTab}
        />
      )}
    >
      <View style={{ width: '100%', maxWidth: PROFILE_W - 32, alignSelf: 'center', gap: 12 }}>
        {rel.notices}
        {wide && tab === 'posts' ? (
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            <View style={{ flex: 4, gap: 12, minWidth: 0 }}>{about}<BadgesCard userId={u.id} />{questions}</View>
            <View style={{ flex: 6, gap: 12, minWidth: 0 }}><UserPosts userId={u.id} /></View>
          </View>
        ) : tab === 'posts' ? <UserPosts userId={u.id} /> : <>{about}<BadgesCard userId={u.id} />{questions}</>}
      </View>
    </Screen>
  );
}
