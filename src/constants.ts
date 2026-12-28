import type { IconName, Role } from "@/types";

// ───────── Thương hiệu ─────────
/** Tên web (tạm: QuizHub) — đổi ở đây là cập nhật logo trên navbar. */
export const BRAND = { first: "Quiz", second: "Hub", initial: "Q" };

// ───────── Menu 3 gạch ─────────
export interface MenuItem {
  label: string;
  icon: IconName;
  /** Đường dẫn route (khớp tên file trong src/app). */
  href: string;
  /** Chỉ hiện với các vai trò này (bỏ trống = tất cả). */
  roles?: Role[];
  /** Trang phụ: có trong sidebar / menu nhưng không chen vào thanh điều hướng dưới cùng (màn hẹp). */
  secondary?: boolean;
}

/**
 * Danh sách mục trong menu 3 gạch. Mỗi module thêm mục của mình vào đây
 * (và tạo file route tương ứng trong src/app/(app)/(tabs)/ + khai báo trong (tabs)/_layout.tsx và components/sections.ts).
 */
export const MENU_ITEMS: MenuItem[] = [
  { label: "Bảng tin mạng xã hội", icon: "home-outline", href: "/social" },
  { label: "Tin nhắn", icon: "chatbubble-ellipses-outline", href: "/messages" },
  {
    label: "Đóng góp câu hỏi",
    icon: "create-outline",
    href: "/contribute",
    roles: ["student"],
  },
  {
    label: "Duyệt câu hỏi",
    icon: "shield-checkmark-outline",
    href: "/review",
    roles: ["lecturer"],
  },
  {
    label: "Trò chơi dự đoán",
    icon: "game-controller-outline",
    href: "/games",
    roles: ["student"],
  },
  {
    label: "Đề thi",
    icon: "document-text-outline",
    href: "/exams",
    roles: ["lecturer"],
  },
  { label: "Video bài giảng", icon: "videocam-outline", href: "/videos", secondary: true },
  { label: "Kho luyện tập", icon: "library-outline", href: "/practice", secondary: true },
  { label: "Lớp học phần", icon: "school-outline", href: "/exam-bank/classes", roles: ["lecturer"], secondary: true },
  { label: "Chủ đề môn học", icon: "pricetags-outline", href: "/exam-bank/topics", roles: ["lecturer"], secondary: true },
  { label: "Phiếu báo lỗi", icon: "bug-outline", href: "/exam-bank/error-reports", roles: ["lecturer"], secondary: true },
  { label: "Cá nhân", icon: "person-outline", href: "/profile" },
];

/** Các trang cài đặt: cột trái của trang cài đặt và menu ở ảnh đại diện dùng chung danh sách này. */
export const SETTINGS_ITEMS: { label: string; icon: IconName; href: string }[] = [
  { label: "Chỉnh sửa hồ sơ", icon: "create", href: "/account/edit" },
  { label: "Cửa hàng vật phẩm", icon: "storefront", href: "/account/shop" },
  { label: "Huy hiệu", icon: "medal", href: "/account/badges" },
  { label: "Cài đặt thông báo", icon: "notifications", href: "/account/notifications" },
  { label: "Đổi mật khẩu", icon: "key", href: "/account/password" },
  { label: "Người dùng đã chặn", icon: "ban", href: "/account/blocked" },
  { label: "Thiết bị đăng nhập", icon: "phone-portrait", href: "/account/devices" },
  { label: "Báo cáo sự cố", icon: "alert-circle", href: "/report" },
];
