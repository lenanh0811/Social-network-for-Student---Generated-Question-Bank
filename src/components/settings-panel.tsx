import { usePathname } from 'expo-router';
import { SETTINGS_ITEMS } from '@/constants';
import { openPage } from '@/components/open-page';
import { PanelItem, PanelTitle, SidePanel } from '@/components/side-panel-layout';

/** Cột trái của các trang cài đặt (/account/*, /report), như trang Cài đặt của Facebook. */
export function SettingsPanel() {
  const path = usePathname();
  return (
    <SidePanel>
      <PanelTitle>Cài đặt tài khoản</PanelTitle>
      {SETTINGS_ITEMS.map((i) => (
        <PanelItem key={i.href} icon={i.icon} label={i.label} active={path === i.href} onPress={() => openPage(path, i.href)} />
      ))}
    </SidePanel>
  );
}
