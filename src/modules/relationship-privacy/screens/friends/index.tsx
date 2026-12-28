import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/text';
import { Notice } from '@/modules/auth-user/components/auth-ui';
import {
  acceptFriendRequest, cancelFriendRequest, declineFriendRequest, follow, listFollowers, listFollowing, listFriends,
  listReceivedRequests, listSentRequests, unfollow,
} from '@/modules/relationship-privacy/api/client';
import type { Person, PersonList } from '@/modules/relationship-privacy/api/types';
import { describe } from '@/modules/relationship-privacy/components/person-row';
import { FriendsNav, NAV, type FriendsView } from '@/modules/relationship-privacy/screens/friends/friends-nav';
import { CardGrid, PersonCard } from '@/modules/relationship-privacy/screens/friends/person-card';
import { useLoad } from '@/hooks/use-load';
import { colors, font } from '@/theme';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { type Interaction } from '@/components/interaction';
import { Loading } from '@/components/loading';
import { TabBar } from '@/components/tab-bar';
import { WIDE_BREAKPOINT } from '@/components/sections';
import { useTopBarHeight } from '@/components/top-bar';

type Key = 'received' | 'sent' | 'friends' | 'followers' | 'following';
type Data = Record<Key, PersonList>;

/** Tải cả 5 danh sách một lần: trang chủ cần nhiều danh sách, và số lời mời hiện ở cột trái. */
async function load(): Promise<Data> {
  const [received, sent, friends, followers, following] = await Promise.all([
    listReceivedRequests(), listSentRequests(), listFriends(), listFollowers(), listFollowing(),
  ]);
  return { received, sent, friends, followers, following };
}

/** Trang chủ chỉ hiện vài thẻ mỗi mục, bấm "Xem tất cả" để mở trang con. */
const PREVIEW = 10;

/**
 * Trang Bạn bè kiểu Facebook: cột trái điều hướng (Trang chủ, Lời mời, Tất cả bạn bè, Người theo dõi, Đang theo dõi),
 * bên phải là lưới thẻ người dùng.
 * GET /friendships · /friendships/requests/received · /friendships/requests/sent · /follows/followers · /follows/following
 */
export default function FriendsScreen() {
  const params = useLocalSearchParams<{ tab?: FriendsView }>();
  const [view, setView] = useState<FriendsView>(NAV.some((n) => n.value === params.tab) ? params.tab! : 'home');
  const { data, error, loading, reload, setData } = useLoad(load);
  const [busy, setBusy] = useState<string>();
  const [notice, setNotice] = useState<{ tone: 'success' | 'danger'; text: string }>();
  const wide = useWindowDimensions().width >= WIDE_BREAKPOINT;
  const top = useTopBarHeight();

  const change = (v: FriendsView) => {
    setView(v);
    setNotice(undefined);
    router.setParams({ tab: v });
  };

  /** Gọi API rồi cập nhật danh sách tại chỗ (không tải lại cả trang). */
  const act = async (key: string, fn: () => Promise<unknown>, update: (d: Data) => Data, ok?: string) => {
    setBusy(key);
    setNotice(undefined);
    try {
      await fn();
      setData((d) => (d ? update(d) : d));
      if (ok) setNotice({ tone: 'success', text: ok });
    } catch (e) {
      setNotice({ tone: 'danger', text: (e as Error).message });
    } finally {
      setBusy(undefined);
    }
  };
  const drop = (k: Key, id: string) => (d: Data): Data => ({ ...d, [k]: { items: d[k].items.filter((p) => p.id !== id), total: Math.max(0, d[k].total - 1) } });
  const add = (k: Key, p: Person) => (d: Data): Data => ({ ...d, [k]: { items: [p, ...d[k].items], total: d[k].total + 1 } });
  const mark = (k: Key, id: string, patch: Partial<Person>) => (d: Data): Data => ({ ...d, [k]: { ...d[k], items: d[k].items.map((x) => (x.id === id ? { ...x, ...patch } : x)) } });

  // ───────── Thẻ cho từng loại danh sách ─────────
  const received = (p: Person, w: number) => (
    <PersonCard key={p.id} person={p} width={w} subtitle={describe(p, 'gửi')}>
      <Button
        title="Xác nhận" block loading={busy === `accept:${p.id}`}
        onPress={() => act(`accept:${p.id}`, () => acceptFriendRequest(p.id), (d) => add('friends', { ...p, friend: true })(drop('received', p.id)(d)), `Bạn và ${p.name} đã là bạn bè.`)}
      />
      <Button title="Xoá" variant="outline" block loading={busy === `decline:${p.id}`} onPress={() => act(`decline:${p.id}`, () => declineFriendRequest(p.id), drop('received', p.id))} />
    </PersonCard>
  );
  const sent = (p: Person, w: number) => (
    <PersonCard key={p.id} person={p} width={w} subtitle={['Đang chờ phản hồi', describe(p, 'gửi')].filter(Boolean).join(' · ')}>
      <Button
        title="Huỷ lời mời" variant="outline" block loading={busy === `cancel:${p.id}`}
        onPress={() => act(`cancel:${p.id}`, () => cancelFriendRequest(p.id), drop('sent', p.id), 'Đã huỷ lời mời kết bạn.')}
      />
    </PersonCard>
  );
  const friend = (p: Person, w: number) => (
    <PersonCard key={p.id} person={p} width={w} subtitle={describe(p, 'kết bạn')}>
      <Button title="Xem trang cá nhân" variant="outline" block onPress={() => router.push(`/users/${p.id}` as never)} />
    </PersonCard>
  );
  const follower = (p: Person, w: number) => (
    <PersonCard key={p.id} person={p} width={w} subtitle={describe(p, 'theo dõi')}>
      {p.iFollow
        ? <Button title={p.friend ? 'Bạn bè' : 'Đã theo dõi lại'} variant="outline" block disabled onPress={() => undefined} />
        : <Button title="Theo dõi lại" block loading={busy === `follow:${p.id}`} onPress={() => act(`follow:${p.id}`, () => follow(p.id), mark('followers', p.id, { iFollow: true }))} />}
    </PersonCard>
  );
  const followed = (p: Person, w: number) => (
    <PersonCard key={p.id} person={p} width={w} subtitle={[p.followsMe ? 'Theo dõi bạn' : null, describe(p, 'từ')].filter(Boolean).join(' · ')}>
      <Button title="Bỏ theo dõi" variant="outline" block loading={busy === `unfollow:${p.id}`} onPress={() => act(`unfollow:${p.id}`, () => unfollow(p.id), drop('following', p.id))} />
    </PersonCard>
  );

  const section = (title: string, list: PersonList, render: (p: Person, w: number) => ReactNode, empty: string, more?: FriendsView) => (
    <View style={st.section} key={title}>
      <View style={st.sectionHead}>
        <Text style={st.sectionTitle}>{title}{list.total ? <Text style={st.count}>  {list.total}</Text> : null}</Text>
        {more && list.items.length > PREVIEW ? <SeeAll onPress={() => change(more)} /> : null}
      </View>
      {list.items.length
        ? <CardGrid items={more ? list.items.slice(0, PREVIEW) : list.items} render={render} />
        : <Card><Empty icon="people-outline" text={empty} /></Card>}
    </View>
  );

  const body = !data ? null : {
    home: (
      <>
        {section('Lời mời kết bạn', data.received, received, 'Không có lời mời kết bạn nào đang chờ.', 'requests')}
        {section('Bạn bè', data.friends, friend, 'Bạn chưa có bạn bè nào. Mở trang cá nhân một bạn cùng lớp và bấm "Thêm bạn bè".', 'friends')}
      </>
    ),
    requests: (
      <>
        {section('Lời mời kết bạn', data.received, received, 'Không có lời mời kết bạn nào đang chờ.')}
        {section('Lời mời đã gửi', data.sent, sent, 'Bạn chưa gửi lời mời nào.')}
      </>
    ),
    friends: section('Tất cả bạn bè', data.friends, friend, 'Bạn chưa có bạn bè nào. Mở trang cá nhân một bạn cùng lớp và bấm "Thêm bạn bè".'),
    followers: section('Người theo dõi bạn', data.followers, follower, 'Chưa có ai theo dõi bạn.'),
    following: section('Bạn đang theo dõi', data.following, followed, 'Bạn chưa theo dõi ai.'),
  }[view];

  return (
    // Nền phải đặc: các tab khác vẫn được giữ bên dưới, nền trong suốt sẽ lộ Bảng tin.
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.bg }}>
      {wide ? <FriendsNav value={view} onChange={change} requests={data?.received.total} /> : null}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[st.main, { paddingTop: top + (wide ? 24 : 12) }, wide && { paddingHorizontal: 32 }]}
        refreshControl={<RefreshControl refreshing={loading && !!data} onRefresh={reload} tintColor={colors.primary} progressViewOffset={top} />}
      >
        {wide ? null : (
          <Card style={{ padding: 0, gap: 0 }}>
            <Text style={st.narrowTitle}>Bạn bè</Text>
            <TabBar value={view} options={NAV.map((n) => ({ value: n.value, label: n.label, count: n.value === 'requests' ? data?.received.total : undefined }))} onChange={change} />
          </Card>
        )}
        {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
        {error ? <ErrorBox message={error} onRetry={reload} /> : null}
        {!data && !error ? <Loading /> : body}
      </ScrollView>
    </View>
  );
}

function SeeAll({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" hitSlop={8}>
      {(s) => <Text style={[st.seeAll, (s as Interaction).hovered && { textDecorationLine: 'underline' }]}>Xem tất cả</Text>}
    </Pressable>
  );
}

const st = StyleSheet.create({
  main: { padding: 16, paddingBottom: 48, gap: 24 },
  narrowTitle: { fontSize: font.xxl, fontWeight: '700', color: colors.text, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4 },
  section: { gap: 12 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: font.xl, fontWeight: '700', color: colors.text },
  count: { fontSize: font.lg, fontWeight: '400', color: colors.muted },
  seeAll: { fontSize: font.lg, color: colors.primary },
});
