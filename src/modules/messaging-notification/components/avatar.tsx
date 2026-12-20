import { Avatar as SharedAvatar } from "@/components/avatar";

type Props = { name: string; uri?: string | null; size?: number; online?: boolean };

/** Bọc ảnh đại diện dùng chung (giữ props cũ của module). */
export function Avatar({ name, uri, size = 48, online }: Props) {
  return <SharedAvatar name={name} uri={uri} size={size} online={online} />;
}
