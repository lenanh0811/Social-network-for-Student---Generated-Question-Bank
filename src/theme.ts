export const colors = {
  primary: '#1877F2',
  primarySoft: '#E7F3FF',
  /** Nền và chữ của mục đang chọn (Chip): đủ rõ cả trên nền trắng lẫn nền xám của trang. */
  selected: '#CFE3FB',
  onSelected: '#0F5DC7',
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
  /** Nền khi rê chuột lên một dòng điều hướng ở cột trái. */
  navHover: '#ECEDEF',
  /** Nền khi rê chuột lên một mục nằm trên nền xám của trang (sidebar). */
  hoverOnBg: '#E4E6EB',
  /** Nền khi đang nhấn. */
  pressed: '#E4E6EB',
  /** Màu từng loại cảm xúc (giống Facebook). */
  like: '#1877F2',
  /** Chữ, biểu tượng nằm trên nền màu hoặc nền tối. */
  onPrimary: '#FFFFFF',
  /** Nút, chữ đang bị khoá. */
  disabled: '#BCC0C4',
  /** Chấm số thông báo. */
  badge: '#E41E3F',
  /** Đang hoạt động. */
  online: '#31A24C',
  /** Biểu tượng chọn ảnh, video. */
  photo: '#45BD62',
  /** Nút xám phụ khi đang nhấn. */
  secondaryPressed: '#BFC2C9',
  /** Lớp phủ rất nhạt: rãnh thanh tiến độ, nền ô phụ, ảnh khi rê chuột. */
  tint: 'rgba(0,0,0,0.06)',
  /** Biểu tượng mờ ở màn trống. */
  faint: 'rgba(0,0,0,0.18)',
  /** Nền mờ phía sau hộp thoại. */
  scrim: 'rgba(244,245,247,0.85)',
  /** Lớp phủ tối trên ảnh. */
  scrimDark: 'rgba(0,0,0,0.5)',
  /** Nền màn xem ảnh lớn. */
  viewer: 'rgba(0,0,0,0.92)',
  /** Nền chú thích khi rê chuột. */
  tooltip: 'rgba(0,0,0,0.8)',
  /** Nút trong suốt trên nền tối. */
  onDarkSoft: 'rgba(255,255,255,0.2)',
  /** Chữ phụ trên nền màu. */
  onPrimaryMuted: 'rgba(255,255,255,0.8)',
  black: '#000000',
  shadow: '#000000',
};

/** Nền nhạt + chữ đậm cùng tông cho dải màu thẻ (môn học, trò chơi…), đủ tương phản để đọc. */
export const huePalette = [
  { bg: '#E7F3FF', fg: '#1259B8' },
  { bg: '#E3F5EA', fg: '#17703F' },
  { bg: '#F1E9FB', fg: '#6B3FA0' },
  { bg: '#FFF1D6', fg: '#8A5300' },
  { bg: '#E0F4F4', fg: '#13706F' },
  { bg: '#FDE8EF', fg: '#A3264F' },
] as const;
/** Màu riêng của trò chơi 1 và 6; các trò khác dùng `colors`. */
export const gameColors = { participants: '#4472C4', llm: '#7B4DD6' };
/** Hạng huy hiệu. */
export const tierColors = { bronze: '#B87333', silver: '#8A949E', gold: colors.accent, platinum: '#5B8DB8' };
/** Độ hiếm vật phẩm. */
export const rarityColors = { common: colors.muted, rare: colors.primary, epic: '#8E44AD', legendary: colors.accent };
/** Hạng 1, 2, 3 trên bảng xếp hạng. */
export const medalColors = [colors.accent, '#9AA0AB', '#C4824B'];
/** Ảnh bìa khi người dùng chưa chọn ảnh. */
export const coverGradient = [colors.bg, '#DADDE1', '#B9BCC2'] as const;

/** Hover nền tối hơn một nấc cho từng màu nút. */
export const hoverOf: Record<string, string> = {
  [colors.primary]: '#0F5DC7',
  [colors.success]: '#166B3A',
  [colors.danger]: '#AB2020',
  [colors.secondary]: '#CFD2D8',
  [colors.primarySoft]: '#CFE3FB',
  [colors.selected]: '#BAD6F8',
  [colors.hover]: '#E4E6EB',
  [colors.text]: '#3A3B3C',
  [colors.scrimDark]: 'rgba(0,0,0,0.75)',
  [colors.onDarkSoft]: 'rgba(255,255,255,0.38)',
};
/**
 * Độ bo góc: `sm` nhãn nhỏ · `md` ô nhập, dòng menu · `lg` thẻ, hộp thoại · `bubble` bong bóng chat, bình luận ·
 * `pill` cho ô tìm kiếm, ô viết bình luận và mọi nút bấm (Button, Chip, Segmented). Không ghi số trực tiếp trong component (trừ hình tròn).
 */
export const radius = { sm: 6, md: 8, lg: 12, bubble: 18, pill: 999 };
/**
 * Cỡ chữ: `xs` thời gian, số đếm · `sm` chú thích, nhãn ô nhập · `md` nội dung, nút · `lg` tiêu đề thẻ · `xl` tiêu đề phần ·
 * `xxl` tiêu đề trang · `display` tên ở trang cá nhân, điểm số lớn. Dùng với `Text` ở components/text.tsx.
 */
export const font = { xs: 12, sm: 13, md: 15, lg: 17, xl: 20, xxl: 24, display: 32 };
const LINE: Record<number, number> = { 12: 16, 13: 18, 15: 20, 17: 22, 20: 26, 24: 30, 32: 38 };
export const lineHeightOf = (size: number) => LINE[size] ?? Math.round(size * 1.25);
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

/** Bề mặt phẳng kiểu Facebook: nền trắng, viền mảnh, bóng nhẹ. */
export const glass = {
  tint: '#FFFFFF',
  tintStrong: '#FFFFFF',
  border: '#E4E6EB',
  edge: colors.tint,
  blur: 0,
  shadow: { shadowColor: colors.shadow, shadowOpacity: 0.1, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
};
