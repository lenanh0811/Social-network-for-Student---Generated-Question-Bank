/** Ngày kiểu Việt Nam: 05/11/2026. */
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

const HM = { hour: '2-digit', minute: '2-digit', hour12: false } as const;
const isToday = (d: Date) => d.toDateString() === new Date().toDateString();
/** Giờ kiểu 24h: hôm nay "14:28"; ngày khác "27/12" (`withTime`: "14:28, 27/12"). */
export function fmtTime(iso: string, withTime = false) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString('vi-VN', HM);
  if (isToday(d)) return time;
  const day = [d.getDate(), d.getMonth() + 1].map((n) => String(n).padStart(2, '0')).join('/');
  return withTime ? `${time}, ${day}` : day;
}
