import { Ionicons } from '@expo/vector-icons';
import { usePathname } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, type PressableStateCallbackType, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/text';
import { Tooltip } from '@/components/tooltip';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND, MENU_ITEMS, SETTINGS_ITEMS } from '@/constants';
import { useAuth } from '@/context/auth';
import { useUnreadMessages } from '@/context/chat';
import { useNotifications } from '@/context/notifications';
import { hoverBg, hoverFade, hoverFill, smooth, type Interaction } from '@/components/interaction';
import { colors, font, glass, radius } from '@/theme';
import type { IconName } from '@/types';
import { SearchBox } from '@/modules/social-score/components/search-box';
import { openPage } from './open-page';
import { isActive, WIDE_BREAKPOINT } from './sections';
import { UserAvatar } from './side-menu';

/** Bề rộng cụm logo + ô tìm kiếm ở màn rộng. */
const LEFT_W = 300;
export const useTopBarHeight = () => { const { top } = useSafeAreaInsets(); return (Platform.OS === 'web' ? 0 : top) + 56; };

export function Logo() {
  const path = usePathname();
  return (
  <Pressable onPress={() => openPage(path, '/social')} accessibilityLabel="Về bảng tin" style={(s) => [{ flexDirection: 'row', alignItems: 'center', gap: 8 }, smooth, hoverFade(s)]}>
    <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: colors.onPrimary, fontWeight: '700', fontSize: font.xxl }}>{BRAND.initial}</Text>
    </View>
  </Pressable>
  );
}

/** Nút tròn bên phải navbar (menu, tin nhắn, thông báo): xám, đậm hơn khi rê chuột, xanh nhạt khi đang mở. */
const circle = (on: boolean) => (s: PressableStateCallbackType) => [
  { width: 40, height: 40, borderRadius: 20, alignItems: 'center' as const, justifyContent: 'center' as const },
  smooth, hoverFill(s, on ? colors.primarySoft : colors.secondary),
];

/** Một tab ở giữa navbar: icon lớn, gạch chân xanh khi đang chọn. */
function CenterTab({ icon, activeIcon, label, href, active }: { icon: any; activeIcon: any; label: string; href: string; active: boolean }) {
  const path = usePathname();
  return (
    // Khung ngoài giữ gạch chân xanh; khung trong là ô xám bo góc hiện khi rê chuột (như Facebook).
    <View style={{ flex: 1, height: 56, paddingTop: 4, paddingBottom: 1, borderBottomWidth: 3, borderBottomColor: active ? colors.primary : 'transparent' }}>
      <Pressable onPress={() => openPage(path, href)} accessibilityLabel={label} accessibilityRole="tab" accessibilityState={{ selected: active }}
        style={(s) => [{ flex: 1, marginHorizontal: 4, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' }, smooth, active ? null : hoverBg(s)]}>
        {(s) => (
          <>
            <Ionicons name={active ? activeIcon : icon} size={27} color={active ? colors.primary : colors.muted} />
            {(s as Interaction).hovered ? <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: '50%' }}><Tooltip label={label} size={0} top={54} /></View> : null}
          </>
        )}
      </Pressable>
    </View>
  );
}

/** Nút tròn bên phải navbar kèm số chưa đọc và nhãn tên khi rê chuột (ẩn nhãn khi menu của nút đang mở). */
function CircleButton({ icon, size = 20, label, count = 0, on, showLabel = true, onPress }: {
  icon: IconName; size?: number; label: string; count?: number; on: boolean; showLabel?: boolean; onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={count ? `${label}, ${count} chưa đọc` : label} style={circle(on)}>
      {(s) => (
        <>
          <Ionicons name={icon} size={size} color={on ? colors.primary : colors.text} />
          {count > 0 ? (
            <View style={{ position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: colors.badge, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: colors.onPrimary, fontSize: font.xs, fontWeight: '700' }}>{count > 9 ? '9+' : count}</Text>
            </View>
          ) : null}
          {showLabel && (s as Interaction).hovered ? <Tooltip label={label} size={40} top={46} /> : null}
        </>
      )}
    </Pressable>
  );
}

/** Navbar kiểu Facebook: trái = logo + ô tìm kiếm · giữa = các tab chính · phải = thông báo + ảnh đại diện. */
export type MenuKind = 'account' | 'apps' | 'chats' | null;

export function TopBar({ menu, setMenu }: { menu: MenuKind; setMenu: (v: MenuKind) => void }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_BREAKPOINT;
  const path = usePathname();
  const { unread, open, setOpen } = useNotifications();
  const unreadMessages = useUnreadMessages();
  const onMessages = path.startsWith('/messages'); // trang này đã có sẵn danh sách
  const { role } = useAuth();
  const h = (Platform.OS === 'web' ? 0 : insets.top) + 56;
  // Cụm tab luôn nằm giữa màn hình và đứng yên khi chuyển trang; hẹp lại khi hai bên hết chỗ.
  const tabsWidth = Math.max(260, Math.min(680, width - 2 * (LEFT_W + 8)));
  const tabsLeft = (width - tabsWidth) / 2;
  const tabs = [
    { icon: 'home-outline', activeIcon: 'home', label: 'Bảng tin', href: '/social' },
    { icon: 'people-outline', activeIcon: 'people', label: 'Bạn bè', href: '/friends' },
    role === 'lecturer'
      ? { icon: 'shield-checkmark-outline', activeIcon: 'shield-checkmark', label: 'Duyệt câu hỏi', href: '/review' }
      : { icon: 'create-outline', activeIcon: 'create', label: 'Đóng góp câu hỏi', href: '/contribute' },
    role === 'lecturer'
      ? { icon: 'document-text-outline', activeIcon: 'document-text', label: 'Đề thi', href: '/exams' }
      : { icon: 'game-controller-outline', activeIcon: 'game-controller', label: 'Trò chơi dự đoán', href: '/games' },
    { icon: 'person-circle-outline', activeIcon: 'person-circle', label: 'Cá nhân', href: '/profile' },
  ];

  return (
    <View style={{ height: h, paddingTop: Platform.OS === 'web' ? 0 : insets.top, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: glass.border, ...glass.shadow }}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8 }}>
        <View style={wide ? { width: LEFT_W - 12, flexGrow: 0, flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: 8 } : { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Logo />
          <SearchBox />
        </View>

        {wide ? (
          <View style={{ flex: 1, minWidth: 0 }} />
        ) : null}

        <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 8, flexShrink: 0 }, wide && { width: 220, flexGrow: 0 }]}>
          {wide ? (
            <CircleButton icon="apps" size={22} label="Menu" on={menu === 'apps'} showLabel={menu !== 'apps'} onPress={() => { setOpen(false); setMenu(menu === 'apps' ? null : 'apps'); }} />
          ) : null}
          <CircleButton icon="chatbubble-ellipses" label="Tin nhắn" count={unreadMessages} on={onMessages || menu === 'chats'} showLabel={menu !== 'chats'}
            onPress={() => { setOpen(false); setMenu(onMessages || menu === 'chats' ? null : 'chats'); }} />
          <CircleButton icon="notifications" label="Thông báo" count={unread} on={open} showLabel={!open} onPress={() => { setMenu(null); setOpen(!open); }} />
          <Pressable onPress={() => { setOpen(false); setMenu(menu === 'account' ? null : 'account'); }} accessibilityRole="button" accessibilityLabel="Tài khoản">
            {(s) => (
              <>
                <View style={[smooth, hoverFade(s)]}><UserAvatar size={40} /></View>
                <View style={[{ position: 'absolute', right: -2, bottom: -2, width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: colors.card, alignItems: 'center', justifyContent: 'center' }, smooth, hoverFill(s, colors.secondary)]}>
                  <Ionicons name="chevron-down" size={11} color={colors.text} />
                </View>
                {menu !== 'account' && (s as Interaction).hovered ? <Tooltip label="Tài khoản" size={40} top={46} align="right" /> : null}
              </>
            )}
          </Pressable>
        </View>
      </View>
      {wide ? (
        <View pointerEvents="box-none" style={{ position: 'absolute', top: Platform.OS === 'web' ? 0 : insets.top, bottom: 0, left: tabsLeft, width: tabsWidth, flexDirection: 'row' }}>
          {tabs.map((t) => <CenterTab key={t.href} {...t} active={isActive(path, t.href)} />)}
        </View>
      ) : null}
    </View>
  );
}

function MenuRow({ icon, label, onPress }: { icon: any; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="menuitem" style={(s) => [{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: radius.md }, smooth, hoverBg(s)]}>
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={20} color={colors.text} />
      </View>
      <Text style={{ flex: 1, fontSize: font.md, fontWeight: '500', color: colors.text }}>{label}</Text>
    </Pressable>
  );
}

/** Menu thả xuống khi bấm ảnh đại diện: hồ sơ, cài đặt tài khoản, báo cáo, đăng xuất. */
export function AccountMenu({ menu, onClose, top }: { menu: MenuKind; onClose: () => void; top: number }) {
  const { user, role, signOut } = useAuth();
  const path = usePathname();
  const [busy, setBusy] = useState(false);
  if (!menu || menu === 'chats') return null;
  const go = (href: string) => { onClose(); openPage(path, href); };
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 30 }}>
      <Pressable style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} onPress={onClose} accessibilityLabel="Đóng menu" />
      <View style={{ position: 'absolute', top: top + 4, right: 10, width: 360, maxWidth: '96%', backgroundColor: colors.card, borderRadius: radius.md, padding: 8, gap: 2, ...glass.shadow, shadowOpacity: 0.25, shadowRadius: 12, elevation: 8 }}>
        {menu === 'apps' ? (
          <>
        <Text style={{ fontSize: font.xl, fontWeight: '700', color: colors.text, padding: 8 }}>Menu</Text>
        <MenuRow icon="people" label="Bạn bè & theo dõi" onPress={() => go('/friends')} />
        {MENU_ITEMS.filter((i) => !i.roles || i.roles.includes(role)).map((i) => (
          <MenuRow key={i.href} icon={i.icon.replace('-outline', '')} label={i.label} onPress={() => go(i.href)} />
        ))}
          </>
        ) : (
          <>
        <Pressable onPress={() => go('/profile')} style={(s) => [{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: radius.md }, smooth, hoverBg(s)]}>
          <UserAvatar size={40} />
          <Text style={{ flex: 1, fontSize: font.lg, fontWeight: '600', color: colors.text }} numberOfLines={1}>{user.name}</Text>
        </Pressable>
        <View style={{ height: 1, backgroundColor: colors.secondary, marginVertical: 4 }} />
        <MenuRow icon="person" label="Xem trang cá nhân" onPress={() => go('/profile')} />
        {SETTINGS_ITEMS.map((i) => <MenuRow key={i.href} icon={i.icon} label={i.label} onPress={() => go(i.href)} />)}
        <MenuRow icon="log-out" label={busy ? 'Đang đăng xuất...' : 'Đăng xuất'} onPress={() => { setBusy(true); void signOut(); }} />
          </>
        )}
      </View>
    </View>
  );
}
