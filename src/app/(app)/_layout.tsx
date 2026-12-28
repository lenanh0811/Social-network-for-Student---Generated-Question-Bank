import { Stack, usePathname } from 'expo-router';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NotificationPopover } from '@/components/notification-popover';
import { CONTACTS_BREAKPOINT, hasRightSidebar, leftColumnOf, WIDE_BREAKPOINT } from '@/components/sections';
import { SettingsPanel } from '@/components/settings-panel';
import { BottomNav, ContactsSidebar, Sidebar } from '@/components/side-menu';
import { AccountMenu, TopBar, type MenuKind, useTopBarHeight } from '@/components/top-bar';
import { ChatProvider } from '@/context/chat';
import { NotificationProvider } from '@/context/notifications';
import { SubmissionPanel } from '@/modules/exam-bank/components/contribute-panel';
import { MessagePopover } from '@/modules/messaging-notification/components/message-popover';
import { MessagePopup } from '@/modules/messaging-notification/components/message-popup';
import { colors } from '@/theme';

/** Các trang chính luôn nằm dưới cùng, kể cả khi mở thẳng một trang con bằng link. */
export const unstable_settings = { initialRouteName: '(tabs)' };

/**
 * Khung kiểu Facebook cho MỌI trang sau đăng nhập: TopBar cố định trên cùng, cột trái theo mục đang mở (màn rộng) hoặc BottomNav (màn hẹp).
 * Trang nào có cột gì, sáng tab nào: xem components/sections.ts. Các trang chính ở (tabs), trang con mở chồng lên bằng Stack.
 */
export default function AppLayout() {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_BREAKPOINT;
  const barH = useTopBarHeight();
  const path = usePathname();
  const bottom = useSafeAreaInsets().bottom;
  const [menu, setMenu] = useState<MenuKind>(null);
  const left = wide ? leftColumnOf(path) : 'none';
  return (
    <NotificationProvider><ChatProvider>
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <View style={{ flex: 1, flexDirection: 'row' }}>
          {left === 'menu' ? <Sidebar top={barH} /> : left === 'settings' ? <SettingsPanel /> : left === 'contribute' ? <SubmissionPanel /> : null}
          <View style={{ flex: 1 }}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
          </View>
          {width >= CONTACTS_BREAKPOINT && hasRightSidebar(path) ? <ContactsSidebar top={barH} /> : null}
        </View>
        {wide ? null : <BottomNav bottomInset={bottom} />}
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }}><TopBar menu={menu} setMenu={setMenu} /></View>
        <NotificationPopover />
        <MessagePopup />
        {menu === 'chats' ? <MessagePopover top={barH} onClose={() => setMenu(null)} /> : null}
        <AccountMenu menu={menu} onClose={() => setMenu(null)} top={barH} />
      </View>
    </ChatProvider></NotificationProvider>
  );
}
