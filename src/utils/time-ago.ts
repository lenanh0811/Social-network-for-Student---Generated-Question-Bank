/** Thời gian tương đối kiểu Facebook: "vừa xong", "5 phút trước", "3 ngày trước", quá 30 ngày thì hiện ngày. */
export function timeAgo(iso?: string) {
  if (!iso) return '';
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return 'vừa xong';
  const m = Math.round((Date.now() - t) / 60_000);
  if (m < 1) return 'vừa xong';
  if (m < 60) return `${m} phút trước`;
  if (m < 1440) return `${Math.round(m / 60)} giờ trước`;
  if (m < 43_200) return `${Math.round(m / 1440)} ngày trước`;
  return new Date(iso).toLocaleDateString('vi-VN');
}
