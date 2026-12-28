import { useState } from 'react';
import { Image, View } from 'react-native';
import { Text } from '@/components/text';
import { colors } from '@/theme';
import { hueOf } from '@/utils/hue';

/** Chữ cái đầu của hai từ cuối trong tên tiếng Việt: "Nguyễn Văn An" -> "VA". */
export const initialsOf = (name: string) =>
  name.trim().split(/\s+/).slice(-2).map((w) => w[0] ?? '').join('').toUpperCase() || '?';

/**
 * Ảnh đại diện DÙNG CHUNG cho cả app: ảnh nếu có, không thì chữ cái đầu trên nền màu riêng của từng tên.
 * Ảnh lỗi (link hỏng, 404, bị chặn) cũng quay về chữ cái đầu thay vì để vòng tròn trống.
 * `online`: chấm xanh ở góc (danh sách liên hệ, tin nhắn).
 */
export function Avatar({ name, uri, size = 40, online, ring }: {
  name: string; uri?: string | null; size?: number; online?: boolean;
  /** Viền trắng quanh ảnh (ảnh đại diện đè lên ảnh bìa). */
  ring?: number;
}) {
  const [failed, setFailed] = useState<string | null>(null); // nhớ theo URL: đổi ảnh mới thì thử tải lại
  const showImage = !!uri && failed !== uri;
  const hue = hueOf(name.trim());
  const box = { width: size, height: size, borderRadius: size / 2 };
  const dot = Math.max(10, Math.round(size * 0.3));
  return (
    <View style={[box, ring ? { borderWidth: ring, borderColor: colors.card, width: size + ring * 2, height: size + ring * 2, borderRadius: size / 2 + ring } : null]}>
      {showImage ? <Image source={{ uri }} style={box} onError={() => setFailed(uri)} accessibilityIgnoresInvertColors /> : (
        <View style={[box, { backgroundColor: hue.bg, alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ color: hue.fg, fontWeight: '600', fontSize: size * 0.38 }}>{initialsOf(name)}</Text>
        </View>
      )}
      {online ? (
        <View style={{ position: 'absolute', right: 0, bottom: 0, width: dot, height: dot, borderRadius: dot / 2, backgroundColor: colors.online, borderWidth: 2, borderColor: colors.card }} />
      ) : null}
    </View>
  );
}
