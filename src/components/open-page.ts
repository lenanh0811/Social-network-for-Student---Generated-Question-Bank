import { router } from 'expo-router';
import { isTabPage } from '@/components/sections';

/**
 * Mở một trang từ navbar / sidebar / menu. Đang ở trang con mà bấm về trang chính thì gỡ các trang con ra
 * (không mở thêm một bản thứ hai của các trang chính).
 */
export function openPage(from: string, href: string) {
  const to = href.split('?')[0];
  if (!isTabPage(from) && isTabPage(to)) router.dismissTo(href as never);
  else if (!isTabPage(from) && !isTabPage(to)) router.replace(href as never); // chuyển mục trong cùng cột trái: nút quay lại vẫn về trang trước đó
  else router.navigate(href as never);
}
