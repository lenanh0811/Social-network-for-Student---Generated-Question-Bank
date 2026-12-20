export const colors = {
  primary: '#1877F2',
  primaryDark: '#166FE5',
  primarySoft: '#E7F3FF',
  accent: '#E8A317',
  accentSoft: '#FDF3DC',
  blue: '#1877F2',
  blueSoft: '#E7F3FF',
  bg: '#F0F2F5',
  card: '#FFFFFF',
  text: '#050505',
  muted: '#65676B',
  border: '#CED0D4',
  success: '#1E8E4E',
  successSoft: '#E3F5EA',
  danger: '#D32F2F',
  dangerSoft: '#FDE8E8',
  warning: '#B26A00',
  warningSoft: '#FFF1D6',
  /** Nút xám phụ (Huỷ, Chỉnh sửa…) như Facebook. */
  secondary: '#E4E6EB',
  /** Nền khi rê chuột lên một mục nằm trên bề mặt trắng (dòng menu, nút Thích…). */
  hover: '#F2F2F2',
  /** Nền khi rê chuột lên một mục nằm trên nền xám của trang (sidebar). */
  hoverOnBg: '#E4E6EB',
  /** Nền khi đang nhấn. */
  pressed: '#E4E6EB',
  /** Màu từng loại cảm xúc (giống Facebook). */
  like: '#1877F2',
  love: '#F33E58',
  wow: '#F7B125',
};

/** Hover nền tối hơn một nấc cho từng màu nút. */
export const hoverOf: Record<string, string> = {
  [colors.primary]: '#166FE5',
  [colors.success]: '#197A43',
  [colors.danger]: '#BF2A2A',
  [colors.secondary]: '#D8DADF',
  [colors.primarySoft]: '#DBE7F2',
  [colors.hover]: '#E4E6EB',
};
export const radius = { sm: 6, md: 8, lg: 12, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

/** Bề mặt phẳng kiểu Facebook: nền trắng, viền mảnh, bóng nhẹ. */
export const glass = {
  tint: '#FFFFFF',
  tintStrong: '#FFFFFF',
  border: '#E4E6EB',
  edge: 'rgba(0,0,0,0.06)',
  blur: 0,
  shadow: { shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
};
