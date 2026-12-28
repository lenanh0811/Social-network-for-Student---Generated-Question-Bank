import { useSyncExternalStore } from 'react';

/** Trạng thái mạng dùng chung. Web: theo sự kiện online/offline của trình duyệt. Điện thoại: theo kết quả lần gọi API gần nhất. */
const isBrowser = typeof window !== 'undefined' && typeof window.addEventListener === 'function';
let online = !(isBrowser && navigator.onLine === false);
const listeners = new Set<() => void>();

const setOnline = (value: boolean) => {
  if (value === online) return;
  online = value;
  listeners.forEach((fn) => fn());
};
if (isBrowser) {
  window.addEventListener('online', () => setOnline(true));
  window.addEventListener('offline', () => setOnline(false));
}

/** http.ts báo lại sau mỗi lần gọi. Trên web chỉ tin trình duyệt: gọi lỗi có thể do máy chủ, không phải mất mạng. */
export const reportRequest = (ok: boolean) => { if (!isBrowser) setOnline(ok); };

export const useOnline = () => useSyncExternalStore(
  (fn) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
  () => online,
  () => true,
);
