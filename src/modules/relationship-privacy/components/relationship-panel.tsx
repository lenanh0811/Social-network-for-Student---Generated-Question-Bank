import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { Notice } from '@/modules/auth-user/components/auth-ui';
import {
  acceptFriendRequest, block, cancelFriendRequest, declineFriendRequest, follow, getRelationship, sendFriendRequest, unblock, unfollow, unfriend,
} from '@/modules/relationship-privacy/api/client';
import type { Relationship } from '@/modules/relationship-privacy/api/types';
import { useAuth } from '@/context/auth';
import { useLoad } from '@/hooks/use-load';
import { colors, font, glass, hoverOf, radius } from '@/theme';
import type { Role } from '@/types';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { hoverBg, smooth, type Interaction } from '@/components/interaction';
import { go } from '@/utils/navigation';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';

type Confirm = 'unfriend' | 'block' | null;

/**
 * Trạng thái + thao tác kết bạn / theo dõi / chặn với một người (dùng trên trang cá nhân của người đó).
 * Kết bạn chỉ có với người cùng vai trò (luật của server).
 * Trả về các phần để trang tự đặt đúng chỗ kiểu Facebook: `meta` dưới tên, `actions` cạnh tên, `notices` dưới đầu trang.
 */
export function useRelationship({ userId, name, role, onUnblocked }: {
  userId: string; name: string; role: Role;
  /** Để trang tải lại những phần đã ẩn vì chặn. */
  onUnblocked?: () => void;
}) {
  const { user } = useAuth();
  const { data: rel, error, loading, reload, setData } = useLoad(() => getRelationship(userId), [userId]);
  const [busy, setBusy] = useState<string>();
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [menu, setMenu] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string }>();

  if (userId === user.id) return { meta: null, actions: null, notices: null, blocked: false, loading: false };
  const sameRole = role === user.role;
  const patch = (p: Partial<Relationship> | ((r: Relationship) => Partial<Relationship>)) =>
    setData((r) => (r ? { ...r, ...(typeof p === 'function' ? p(r) : p) } : r));
  const counts = (r: Relationship, k: keyof Relationship['counts'], d: number) => ({ ...r.counts, [k]: Math.max(0, r.counts[k] + d) });

  const run = async (key: string, fn: () => Promise<void>, ok?: string) => {
    setBusy(key);
    setMessage(undefined);
    try {
      await fn();
      setConfirm(null);
      if (ok) setMessage({ tone: 'success', text: ok });
    } catch (e) {
      setMessage({ tone: 'danger', text: (e as Error).message });
      reload(); // đồng bộ lại trạng thái thật nếu thao tác lỗi (vd đã là bạn bè từ trước)
    } finally {
      setBusy(undefined);
    }
  };

  const a = {
    request: () => run('friend', async () => {
      const next = await sendFriendRequest(userId);
      patch((r) => ({ friend: next, counts: next === 'friends' ? counts(r, 'friends', 1) : r.counts }));
    }),
    accept: () => run('friend', async () => {
      await acceptFriendRequest(userId);
      patch((r) => ({ friend: 'friends', counts: counts(r, 'friends', 1) }));
    }, `Bạn và ${name} đã là bạn bè.`),
    decline: () => run('decline', async () => {
      await declineFriendRequest(userId);
      patch({ friend: 'none' });
    }),
    cancel: () => run('friend', async () => {
      await cancelFriendRequest(userId);
      patch({ friend: 'none' });
    }),
    unfriend: () => run('friend', async () => {
      await unfriend(userId);
      patch((r) => ({ friend: 'none', counts: counts(r, 'friends', -1) }));
    }),
    follow: () => run('follow', async () => {
      const followers = rel?.following ? await unfollow(userId) : await follow(userId);
      patch((r) => ({ following: !r.following, counts: { ...r.counts, followers } }));
    }),
    block: () => run('block', async () => {
      await block(userId);
      // Server tự huỷ kết bạn + theo dõi 2 chiều => tải lại số liệu.
      setData(await getRelationship(userId));
    }, `Đã chặn ${name}.`),
    unblock: () => run('block', async () => {
      await unblock(userId);
      patch({ blocked: false });
      onUnblocked?.();
    }, `Đã bỏ chặn ${name}.`),
  };

  const meta = rel ? (
    <Text style={s.meta}>
      {rel.counts.friends} bạn bè · {rel.counts.followers} người theo dõi · Đang theo dõi {rel.counts.following}
      {rel.followedBy && !rel.blocked ? ` · ${name} theo dõi bạn` : ''}
    </Text>
  ) : null;

  const actions = !rel || rel.blocked ? (
    rel?.blocked ? <Button title="Bỏ chặn" variant="outline" icon="lock-open-outline" loading={busy === 'block'} onPress={a.unblock} /> : null
  ) : (
    <View style={s.actions}>
      {!sameRole ? null : rel.friend === 'none' ? (
        <Button title="Thêm bạn bè" icon="person-add" loading={busy === 'friend'} onPress={a.request} />
      ) : rel.friend === 'outgoing' ? (
        <Button title="Huỷ lời mời" icon="person-remove" variant="soft" loading={busy === 'friend'} onPress={a.cancel} />
      ) : rel.friend === 'incoming' ? (
        <>
          <Button title="Xác nhận" icon="person-add" loading={busy === 'friend'} onPress={a.accept} />
          <Button title="Xoá lời mời" variant="outline" loading={busy === 'decline'} onPress={a.decline} />
        </>
      ) : (
        <Button title="Bạn bè" icon="people" variant="outline" onPress={() => setConfirm('unfriend')} />
      )}
      <Button
        title={rel.following ? 'Đang theo dõi' : rel.followedBy ? 'Theo dõi lại' : 'Theo dõi'}
        icon={rel.following ? 'checkmark' : 'add'}
        // Nút chính là "Thêm bạn bè" khi có thể kết bạn; còn lại "Theo dõi" là nút chính.
        variant={rel.following || (sameRole && rel.friend !== 'friends') ? 'outline' : 'primary'}
        loading={busy === 'follow'} onPress={a.follow}
      />
      <View>
        <Pressable
          onPress={() => setMenu((m) => !m)} accessibilityRole="button" accessibilityLabel="Thao tác khác"
          style={(st) => [s.more, smooth, { backgroundColor: menu ? colors.primarySoft : (st as Interaction).hovered ? hoverOf[colors.secondary] : colors.secondary }]}
        >
          <Ionicons name="ellipsis-horizontal" size={20} color={menu ? colors.primary : colors.text} />
        </Pressable>
        {menu ? (
          <View style={s.menu}>
            <MenuItem icon="ban-outline" label={`Chặn ${name}`} onPress={() => { setMenu(false); setConfirm('block'); }} />
            <MenuItem
              icon="flag-outline" label="Báo cáo trang cá nhân"
              onPress={() => { setMenu(false); go(`/report?targetType=USER&targetId=${encodeURIComponent(userId)}&name=${encodeURIComponent(name)}`); }}
            />
          </View>
        ) : null}
      </View>
    </View>
  );

  const notices = (
    <>
      {!rel && error ? <Notice action={<Button small variant="outline" title="Thử lại" onPress={reload} />}>{error}</Notice> : null}
      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}
      {rel?.blocked ? (
        <Card>
          <Text style={s.title}>Bạn đã chặn {name}</Text>
          <Muted>Hai người không xem được trang cá nhân, không nhắn tin và không kết bạn được với nhau cho tới khi bạn bỏ chặn.</Muted>
        </Card>
      ) : confirm ? (
        <Card>
          <Text style={s.title}>{confirm === 'block' ? `Chặn ${name}?` : `Huỷ kết bạn với ${name}?`}</Text>
          <Muted>
            {confirm === 'block'
              ? 'Hệ thống sẽ huỷ kết bạn và theo dõi giữa hai người. Người này không thể tìm thấy hay tương tác với bạn. Bạn có thể bỏ chặn sau.'
              : 'Hai người sẽ không còn là bạn bè. Việc theo dõi vẫn giữ nguyên.'}
          </Muted>
          <Row>
            <Button
              title={confirm === 'block' ? 'Chặn' : 'Huỷ kết bạn'} variant="danger" small
              loading={busy === 'block' || busy === 'friend'} onPress={confirm === 'block' ? a.block : a.unfriend}
            />
            <Button title="Thôi" variant="outline" small onPress={() => setConfirm(null)} />
          </Row>
        </Card>
      ) : rel?.friend === 'incoming' ? (
        <Notice tone="info">{name} đã gửi cho bạn lời mời kết bạn.</Notice>
      ) : rel && !sameRole ? (
        <Muted style={{ fontSize: font.sm, paddingHorizontal: 4 }}>Chỉ kết bạn được với người cùng vai trò (sinh viên – sinh viên, giảng viên – giảng viên). Bạn vẫn có thể theo dõi.</Muted>
      ) : null}
    </>
  );

  return { meta, actions, notices, blocked: !!rel?.blocked, loading };
}

function MenuItem({ icon, label, onPress }: { icon: 'ban-outline' | 'flag-outline'; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="menuitem" style={(st) => [s.menuItem, smooth, hoverBg(st)]}>
      <Ionicons name={icon} size={20} color={colors.text} />
      <Text style={{ fontSize: font.md, fontWeight: '500', color: colors.text }} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  meta: { fontSize: font.md, fontWeight: '600', color: colors.muted },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  more: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  menu: {
    position: 'absolute', top: 46, right: 0, zIndex: 40, width: 260, backgroundColor: colors.card, borderRadius: radius.md, padding: 8,
    ...glass.shadow, shadowOpacity: 0.2, shadowRadius: 12, elevation: 8,
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: radius.md },
  title: { fontSize: font.md, fontWeight: '600', color: colors.text },
});
