/** Bảng màu dịu cho dải màu thẻ (môn học, trò chơi…): nền nhạt + chữ đậm cùng tông, đủ tương phản để đọc. */
export const HUES = [
  { bg: '#E7F3FF', fg: '#1259B8' },
  { bg: '#E3F5EA', fg: '#17703F' },
  { bg: '#F1E9FB', fg: '#6B3FA0' },
  { bg: '#FFF1D6', fg: '#8A5300' },
  { bg: '#E0F4F4', fg: '#13706F' },
  { bg: '#FDE8EF', fg: '#A3264F' },
] as const;

/** Chọn màu cố định theo khoá (vd. mã môn): cùng khoá luôn ra cùng màu. */
export const hueOf = (key = '') => HUES[[...key].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % HUES.length];
