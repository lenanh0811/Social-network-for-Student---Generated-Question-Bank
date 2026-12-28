import { PanelItem, PanelTitle, SidePanel } from '@/components/side-panel-layout';
import type { IconName } from '@/types';

export type FriendsView = 'home' | 'requests' | 'friends' | 'followers' | 'following';

export const NAV: { value: FriendsView; label: string; icon: IconName }[] = [
  { value: 'home', label: 'Trang chủ', icon: 'people' },
  { value: 'requests', label: 'Lời mời kết bạn', icon: 'person-add' },
  { value: 'friends', label: 'Tất cả bạn bè', icon: 'list' },
  { value: 'followers', label: 'Người theo dõi', icon: 'person' },
  { value: 'following', label: 'Đang theo dõi', icon: 'eye' },
];

/** Cột trái của trang Bạn bè: cùng kiểu với cột trái của Đóng góp, Trò chơi, Cài đặt. */
export function FriendsNav({ value, onChange, requests }: { value: FriendsView; onChange: (v: FriendsView) => void; requests?: number }) {
  return (
    <SidePanel>
      <PanelTitle>Bạn bè</PanelTitle>
      {NAV.map((n) => (
        <PanelItem key={n.value} icon={n.icon} label={n.label} active={value === n.value} onPress={() => onChange(n.value)}
          count={n.value === 'requests' && requests ? requests : undefined} />
      ))}
    </SidePanel>
  );
}
