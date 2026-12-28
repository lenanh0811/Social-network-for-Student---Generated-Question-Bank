/**
 * Mỗi đường dẫn thuộc mục nào: tab nào sáng trên navbar, cột trái là gì, nội dung rộng bao nhiêu, nút quay lại về đâu.
 * Thêm trang mới thì khai báo ở đây để trang đó có cùng khung với các trang khác.
 */
export const SIDEBAR_W = 280;
export const PANEL_W = 360;
/** Màn đủ rộng để có sidebar trái và các tab trên navbar. */
export const WIDE_BREAKPOINT = 900;
/** Cột "Người liên hệ" chỉ hiện khi bảng tin vẫn còn đủ chỗ. */
export const CONTACTS_BREAKPOINT = 1200;

const under = (path: string, ...roots: string[]) => roots.some((r) => path === r || path.startsWith(r.endsWith('/') ? r : `${r}/`));

const isSettings = (path: string) => under(path, '/account');
const isSubmission = (path: string) => under(path, '/exam-bank/submission');
const isReview = (path: string) => under(path, '/review', '/exam-bank/review', '/exam-bank/question/ai', '/exam-bank/question/edit');

/** Tab trên navbar (và mục trong sidebar) ứng với trang đang mở. */
export function sectionOf(path: string): string {
  if (isSettings(path)) return '/profile';
  if (isSubmission(path)) return '/contribute';
  if (isReview(path)) return '/review';
  if (under(path, '/exam-bank/exam')) return '/exams';
  if (under(path, '/exam-bank/session', '/exam-bank/question', '/exam-bank/user')) return '/practice';
  if (under(path, '/exam-bank/class')) return '/exam-bank/classes';
  return path;
}
export const isActive = (path: string, href: string) => under(sectionOf(path), href);

/**
 * Cột trái do khung chung vẽ. `none`: trang tự có cột riêng (Bạn bè, Tin nhắn, Kho luyện tập…), trang cá nhân (ảnh bìa trải ngang),
 * hoặc trang làm bài (để người làm tập trung).
 */
export type LeftColumn = 'menu' | 'settings' | 'contribute' | 'none';
export function leftColumnOf(path: string): LeftColumn {
  if (isSettings(path)) return 'settings';
  if (isSubmission(path)) return 'contribute';
  return under(path, '/profile', '/users', '/friends', '/messages', '/practice', '/contribute', '/games', '/exam-bank/session') ? 'none' : 'menu';
}
/** Chỉ bảng tin có cột bạn bè bên phải. */
export const hasRightSidebar = (path: string) => path === '/' || under(path, '/social');

/** Bề rộng cột nội dung: 680 cho nơi đọc và điền form, 960 cho danh sách. */
export const FULL_PAGE_MAX_W = 1280;
export const contentMaxWidth = (path: string) =>
  (hasRightSidebar(path) || (isSettings(path) && !under(path, '/account/shop', '/account/badges')) || isSubmission(path)
    || under(path, '/posts', '/videos', '/report', '/exam-bank/session', '/exam-bank/question', '/exam-bank/exam/generate', '/exam-bank/exam/chat') ? 680 : 960);

/** Trang cha, dùng cho nút quay lại khi mở thẳng bằng link (không có trang trước). */
export function parentOf(path: string): string {
  const section = sectionOf(path);
  return section === path ? '/social' : section;
}
/** Trang nằm trong nhóm (tabs); các trang còn lại mở chồng lên trên. */
export const isTabPage = (path: string) => !isSettings(path) && !under(path, '/exam-bank', '/report');
