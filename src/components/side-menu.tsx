import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { Text } from '@/components/text';
import { listFriends } from '@/modules/relationship-privacy/api/client';
import { Avatar } from '@/components/avatar';
import { useLoad } from '@/hooks/use-load';
import { useAuth } from '@/context/auth';
import { MENU_ITEMS } from '@/constants';
import { hoverBg, navRow, smooth } from '@/components/interaction';
import { openPage } from '@/components/open-page';
import { isActive, SIDEBAR_W } from '@/components/sections';
import { colors, font } from '@/theme';

const useItems = () => {
  const { role } = useAuth();
  return MENU_ITEMS.filter((i) => i.href !== '/profile' && (!i.roles || i.roles.includes(role)));
};
const roleLabel = (r: string) => (r === 'student' ? 'Sinh viên' : r === 'lecturer' ? 'Giảng viên' : 'Quản trị viên');

export function UserAvatar({ size = 36 }: { size?: number }) {
  const { user } = useAuth();
  return <Avatar name={user.name} uri={user.avatarUrl} size={size} />;
}

/** Một dòng trong cột bên. `onWhite`: nằm trên cột nền trắng (sidebar trái) nên dùng màu hover nhạt hơn. */
function Item({ onPress, active, onWhite, children }: { onPress: () => void; active?: boolean; onWhite?: boolean; children: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityState={{ selected: !!active }} style={(s) => [
      { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 12 },
      smooth, navRow(s, { active, onBg: !onWhite }),
    ]}>
      {children}
    </Pressable>
  );
}

/** Sidebar trái cố định kiểu Facebook: hồ sơ ở đầu, các lối tắt bên dưới, đăng xuất ở cuối. */
export function Sidebar({ top }: { top: number }) {
  const { user, role } = useAuth();
  const items = useItems();
  const path = usePathname();
  const go = (href: string) => openPage(path, href);
  return (
    // Cột nền trắng chạy hết chiều cao (giống cột "Bạn bè" ở trang Bạn bè) để không bị trống.
    <View style={{
      width: SIDEBAR_W, paddingTop: top + 8, paddingHorizontal: 8, paddingBottom: 8, backgroundColor: colors.card,
      borderRightWidth: 1, borderRightColor: colors.hoverOnBg, shadowColor: colors.shadow, shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 1, height: 0 },
    }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 4 }}>
        <Item onWhite onPress={() => go('/profile')} active={isActive(path, '/profile')}>
          <UserAvatar size={36} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '600', fontSize: font.md, color: colors.text }} numberOfLines={1}>{user.name}</Text>
            <Text style={{ fontSize: font.xs, color: colors.muted }}>{roleLabel(role)}</Text>
          </View>
        </Item>
        <Item onWhite onPress={() => go('/friends')} active={isActive(path, '/friends')}>
          <View style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="people" size={26} color={colors.primary} /></View>
          <Text style={{ fontWeight: isActive(path, '/friends') ? '600' : '400', fontSize: font.md, color: isActive(path, '/friends') ? colors.onSelected : colors.text }}>Bạn bè & theo dõi</Text>
        </Item>
        {items.map((i) => {
          const active = isActive(path, i.href);
          return (
            <Item onWhite key={i.href} onPress={() => go(i.href)} active={active}>
              <View style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={i.icon} size={25} color={colors.primary} />
              </View>
              <Text style={{ fontWeight: active ? '600' : '400', fontSize: font.md, color: active ? colors.onSelected : colors.text }}>{i.label}</Text>
            </Item>
          );
        })}
      </ScrollView>
    </View>
  );
}

/** Thanh điều hướng dưới cùng cho màn hình hẹp (thay sidebar). */
export function BottomNav({ bottomInset }: { bottomInset: number }) {
  const items = useItems();
  const path = usePathname();
  const all = [...items.filter((i) => !i.secondary).map((i) => ({ href: i.href, icon: i.icon, label: i.label })), { href: '/profile', icon: 'person-outline' as const, label: 'Cá nhân' }];
  return (
    <View style={{ flexDirection: 'row', backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.hoverOnBg, paddingBottom: bottomInset }}>
      {all.map((i) => {
        const active = isActive(path, i.href);
        return (
          <Pressable key={i.href} accessibilityLabel={i.label} onPress={() => openPage(path, i.href)}
            style={(s) => [{ flex: 1, alignItems: 'center', justifyContent: 'center', height: 52, borderTopWidth: 3, borderTopColor: active ? colors.primary : 'transparent' }, smooth, hoverBg(s)]}>
            <Ionicons name={i.icon} size={26} color={active ? colors.primary : colors.muted} />
          </Pressable>
        );
      })}
    </View>
  );
}

/** Cột phải: danh sách bạn bè, chấm xanh = đang trực tuyến (khi backend cung cấp trạng thái online). */
export function ContactsSidebar({ top }: { top: number }) {
  const { data, loading, error } = useLoad(listFriends);
  const friends = [...(data?.items ?? [])].sort((a, b) => Number(!!b.online) - Number(!!a.online));
  return (
    <View style={{ width: SIDEBAR_W, paddingTop: top + 16, paddingHorizontal: 8, paddingBottom: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, marginBottom: 6 }}>
        <Text style={{ fontSize: font.lg, fontWeight: '600', color: colors.muted }}>Người liên hệ</Text>
        <Pressable onPress={() => router.push('/friends' as never)} accessibilityLabel="Quản lý bạn bè" hitSlop={8} style={(s) => [{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }, smooth, hoverBg(s, { onBg: true })]}>
          <Ionicons name="ellipsis-horizontal" size={20} color={colors.muted} />
        </Pressable>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 2 }}>
        {loading && !data ? <Text style={{ color: colors.muted, padding: 8 }}>Đang tải...</Text> : null}
        {error ? <Text style={{ color: colors.muted, padding: 8 }}>Không tải được danh sách bạn bè.</Text> : null}
        {!loading && !error && friends.length === 0 ? <Text style={{ color: colors.muted, padding: 8 }}>Chưa có bạn bè nào.</Text> : null}
        {friends.map((f) => {
          return (
            <Item key={f.id} onPress={() => router.push(`/users/${f.id}` as never)}>
              <Avatar name={f.name} uri={f.avatarUrl} size={36} online={f.online} />
              <Text style={{ flex: 1, fontWeight: '400', fontSize: font.md, color: colors.text }} numberOfLines={1}>{f.name}</Text>
            </Item>
          );
        })}
      </ScrollView>
    </View>
  );
}
