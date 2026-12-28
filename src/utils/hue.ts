import { huePalette } from '@/theme';

/** Chọn màu cố định theo khoá (vd. mã môn): cùng khoá luôn ra cùng màu. */
export const hueOf = (key = '') => huePalette[[...key].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % huePalette.length];
