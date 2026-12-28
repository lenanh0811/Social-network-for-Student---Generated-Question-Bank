import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { hoverFade, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import { ImageViewer } from '@/components/image-viewer';
import { colors, font } from '@/theme';

/** Lưới ảnh kiểu Facebook: 1 ảnh trải hết bề ngang, 2 ảnh chia đôi, từ 3 ảnh xếp ô; bấm vào ảnh để xem toàn màn hình. */
export function ImageGrid({ urls, height = 320 }: { urls: string[]; height?: number }) {
  const [viewing, setViewing] = useState<number | null>(null);
  if (!urls.length) return null;
  const shown = urls.slice(0, 4);
  const rows = shown.length <= 2 ? [shown] : [shown.slice(0, shown.length - 2), shown.slice(-2)];
  const hidden = urls.length - shown.length;
  return (
    <View style={{ gap: 2 }}>
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', gap: 2 }}>
          {row.map((url, c) => {
            const index = r === 0 ? c : rows[0].length + c;
            return (
              <Pressable key={index} onPress={() => setViewing(index)} accessibilityRole="imagebutton" accessibilityLabel={`Xem ảnh ${index + 1}`} style={(st) => [{ flex: 1 }, smooth, hoverFade(st)]}>
                <Image source={{ uri: url }} style={{ width: '100%', height: height / rows.length, backgroundColor: colors.border }} resizeMode="cover" />
                {hidden && index === shown.length - 1 ? <View style={s.more}><Text style={s.moreText}>+{hidden}</Text></View> : null}
              </Pressable>
            );
          })}
        </View>
      ))}
      <ImageViewer urls={urls} index={viewing} onIndex={setViewing} onClose={() => setViewing(null)} />
    </View>
  );
}

const s = StyleSheet.create({
  more: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrimDark, alignItems: 'center', justifyContent: 'center' },
  moreText: { color: colors.onPrimary, fontSize: font.xxl, fontWeight: '700' },
});
