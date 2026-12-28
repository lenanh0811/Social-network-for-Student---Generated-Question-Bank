import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { feed_page, post } from '@/modules/social-score/api/types';
import { useChangedPosts } from '@/modules/social-score/hooks/changed-posts';

const message = (cause: unknown, fallback: string) => (cause instanceof Error ? cause.message : fallback);

/**
 * Danh sách bài viết tải theo trang (con trỏ `after`): tải trang đầu, tải thêm, sửa hoặc gỡ một bài.
 * `initial` là dữ liệu lưu tạm để hiện ngay trong lúc tải bản mới.
 */
export function usePostPages(fetchPage: (after?: string) => Promise<feed_page>, { initial, onFirstPage }: {
  initial?: feed_page; onFirstPage?: (page: feed_page) => void;
} = {}) {
  const [posts, setPosts] = useState<post[]>(initial?.posts ?? []);
  const { deleted, edited } = useChangedPosts();
  const shown = useMemo(
    () => posts.filter((p) => !deleted.includes(p.id)).map((p) => (edited[p.id] ? { ...p, ...edited[p.id] } : p)),
    [posts, deleted, edited],
  );
  const [after, setAfter] = useState<string>();
  const [loading, setLoading] = useState(!initial);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newestAt, setNewestAt] = useState<number>();
  const latest = useRef(posts);
  useEffect(() => { latest.current = posts; }, [posts]);
  const busy = useRef(false);
  /** Tăng mỗi lần tải lại từ đầu, để bỏ kết quả của các lần gọi cũ về muộn. */
  const version = useRef(0);

  /** Tải lại trang đầu. `keepOlder`: giữ các bài cũ đã cuộn tới, để quay lại từ trang chi tiết không bị mất chỗ đang xem. */
  const refresh = useCallback(async ({ keepOlder = false } = {}) => {
    const mine = ++version.current;
    busy.current = true;
    try {
      const page = await fetchPage();
      if (mine !== version.current) return;
      const last = keepOlder ? latest.current.findIndex((p) => p.id === page.posts.at(-1)?.id) : -1;
      const older = last < 0 ? [] : latest.current.slice(last + 1).filter((p) => !page.posts.some((x) => x.id === p.id));
      setPosts([...page.posts, ...older]);
      if (!older.length) setAfter(page.hasNext ? page.after : undefined);
      setNewestAt(page.newestAt);
      setError(null);
      onFirstPage?.(page);
    } catch (cause) {
      if (mine === version.current) setError(message(cause, 'Không thể tải bài viết.'));
    } finally {
      if (mine === version.current) { busy.current = false; setLoading(false); }
    }
  }, [fetchPage, onFirstPage]);

  /** Tải trang tiếp theo. Gọi thừa khi đang tải hoặc đã hết bài thì được bỏ qua. */
  const loadMore = async () => {
    if (!after || busy.current) return;
    const mine = version.current;
    busy.current = true;
    setLoadingMore(true);
    try {
      const page = await fetchPage(after);
      if (mine !== version.current) return;
      setPosts((current) => [...current, ...page.posts.filter((p) => !current.some((x) => x.id === p.id))]);
      setAfter(page.hasNext && page.after !== after ? page.after : undefined);
      setError(null);
    } catch (cause) {
      if (mine === version.current) setError(message(cause, 'Không thể tải thêm bài viết.'));
    } finally {
      if (mine === version.current) busy.current = false;
      setLoadingMore(false);
    }
  };

  return {
    posts: shown, loading, loadingMore, error, newestAt, hasNext: !!after, refresh, loadMore,
    update: (next: post) => setPosts((current) => current.map((p) => (p.id === next.id ? next : p))),
    remove: (id: string) => setPosts((current) => current.filter((p) => p.id !== id)),
  };
}
