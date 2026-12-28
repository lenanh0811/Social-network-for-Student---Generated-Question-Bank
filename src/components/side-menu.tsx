import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { listFriends } from '@/modules/relationship-privacy/api/client';
import { Avatar } from '@/components/avatar';
import { useLoad } from '@/hooks/use-load';
import { useAuth } from '@/context/auth';
import { MENU_ITEMS } from '@/constants';
import { hoverBg, smooth } from '@/components/interaction';
import { colors } from '@/theme';

export const SIDEBAR_W = 260;
/** Chỉ trang chủ (bảng tin) có cột bạn bè bên phải; các trang khác dùng không gian đó cho nội dung. */
export const hasRightSidebar = (path: string) => path === '/' || path.startsWith('/social');
/**
 * Các trang ẩn sidebar trái như Facebook: trang cá nhân (ảnh bìa trải hết chiều ngang), trang Bạn bè (có cột điều hướng riêng)
 * trang Tin nhắn (có cột danh sách trò chuyện riêng) và các trang chính trên navbar (Đóng góp / Trò chơi của sinh viên, Duyệt câu hỏi / Đề thi của giảng viên).
 */
const NO_LEFT_SIDEBAR = ['/profile', '/users/', '/friends', '/messages', '/practice', '/contribute', '/games', '/review', '/exams'];
export const hasLeftSidebar = (path: string) => !NO_LEFT_SIDEBAR.some((p) => path.startsWith(p));
/** Trang `wide` không có sidebar: giới hạn bề rộng để nội dung không kéo dài hết màn hình lớn. */
export const FULL_PAGE_MAX_W = 1280;
/** Bề rộng tối đa của cột nội dung: hẹp ở bảng tin, rộng hơn ở các trang chức năng. */
export const contentMaxWidth = (path: string) => (hasRightSidebar(path) || path.startsWith('/posts') || path.startsWith('/videos') ? 720 : 960);
const useItems = () => {
  const { role } = useAuth();
  return MENU_ITEMS.filter((i) => i.href !== '/profile' && (!i.roles || i.roles.includes(role)));
};
const roleLabel = (r: string) => (r === 'student' ? 'Sinh viên' : r === 'lecturer' ? 'Giảng viên' : 'Quản trị viên');

export function UserAvatar({ size = 36 }: { size?: number }) {
  const { user } = useAuth();
  return <Avatar name={user.name} uri={user.avatarUrl} size={size} />;
}

/** Một dòng trong sidebar. `onWhite`: nằm trên cột nền trắng (sidebar trái) nên dùng màu hover nhạt hơn. */
function Item({ onPress, active, onWhite, children }: { onPress: () => void; active?: boolean; onWhite?: boolean; children: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityState={{ selected: !!active }} style={(s) => [
      { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 8, borderRadius: 999 },
      smooth, active ? { backgroundColor: onWhite ? colors.hover : colors.hoverOnBg } : hoverBg(s, { onBg: !onWhite }),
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
  const go = (href: string) => router.navigate(href as never);
  return (
    // Cột nền trắng chạy hết chiều cao (giống cột "Bạn bè" ở trang Bạn bè) để không bị trống.
    <View style={{
      width: SIDEBAR_W, paddingTop: top + 8, paddingHorizontal: 8, paddingBottom: 8, backgroundColor: colors.card,
      borderRightWidth: 1, borderRightColor: colors.hoverOnBg, shadowColor: colors.shadow, shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 1, height: 0 },
    }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 4 }}>
        <Item onWhite onPress={() => go('/profile')} active={path.startsWith('/profile')}>
          <UserAvatar size={36} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '600', fontSize: 15, color: colors.text }} numberOfLines={1}>{user.name}</Text>
            <Text style={{ fontSize: 12, color: colors.muted }}>{roleLabel(role)}</Text>
          </View>
        </Item>
        <Item onWhite onPress={() => router.push('/friends' as never)} active={path.startsWith('/friends')}>
          <View style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="people" size={26} color={colors.primary} /></View>
          <Text style={{ fontWeight: '500', fontSize: 15, color: colors.text }}>Bạn bè & theo dõi</Text>
        </Item>
        {items.map((i) => {
          const active = path.startsWith(i.href);
          return (
            <Item onWhite key={i.href} onPress={() => go(i.href)} active={active}>
              <View style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={i.icon} size={25} color={colors.primary} />
              </View>
              <Text style={{ fontWeight: active ? '700' : '500', fontSize: 15, color: colors.text }}>{i.label}</Text>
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
        const active = path.startsWith(i.href);
        return (
          <Pressable key={i.href} accessibilityLabel={i.label} onPress={() => router.navigate(i.href as never)}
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
        <Text style={{ fontSize: 17, fontWeight: '600', color: colors.muted }}>Người liên hệ</Text>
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
              <Text style={{ flex: 1, fontWeight: '500', fontSize: 15, color: colors.text }} numberOfLines={1}>{f.name}</Text>
            </Item>
          );
        })}
      </ScrollView>
    </View>
  );
}
