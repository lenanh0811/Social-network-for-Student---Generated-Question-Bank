import { Avatar as SharedAvatar } from '@/components/avatar';
import type { social_user } from '@/modules/social-score/api/types';

/** Bọc ảnh đại diện dùng chung cho kiểu `social_user` của module. */
export function Avatar({ user, size = 40 }: { user: social_user; size?: number }) {
  return <SharedAvatar name={user.name} uri={user.avatarUrl} size={size} />;
}
