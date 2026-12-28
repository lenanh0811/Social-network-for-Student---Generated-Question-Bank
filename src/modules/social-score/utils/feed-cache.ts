import type { feed_page } from '@/modules/social-score/api/types';

/**
 * Trang đầu của bảng tin lần xem trước, để hiện ngay khi mở app rồi tải bản mới ở nền.
 * Web lưu ở localStorage; điện thoại chỉ giữ trong bộ nhớ (SecureStore không dành cho dữ liệu lớn).
 */
const PREFIX = 'quizhub.feed.';
const memory = new Map<string, feed_page>();
const disk = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };

export function readFeedCache(userId: string): feed_page | undefined {
  const cached = memory.get(userId);
  if (cached) return cached;
  try {
    const page = JSON.parse(disk()?.getItem(PREFIX + userId) ?? 'null') as feed_page | null;
    return Array.isArray(page?.posts) ? page : undefined;
  } catch { return undefined; }
}

export function writeFeedCache(userId: string, page: feed_page) {
  memory.set(userId, page);
  try { disk()?.setItem(PREFIX + userId, JSON.stringify(page)); } catch { /* hết chỗ hoặc bị chặn: bỏ qua */ }
}

/** Gọi khi đăng xuất, để người dùng sau trên cùng máy không thấy bảng tin của người trước. */
export function clearFeedCache() {
  memory.clear();
  try {
    const store = disk();
    Object.keys(store ?? {}).filter((key) => key.startsWith(PREFIX)).forEach((key) => store?.removeItem(key));
  } catch { /* bỏ qua */ }
}
