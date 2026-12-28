import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/text';
import type { Interaction } from '@/components/interaction';
import { colors, font } from '@/theme';

const MAX_LINES = 5;
/** Ước lượng bài dài theo số ký tự và số lần xuống dòng, vì web không báo được chữ có bị cắt hay không. */
const isLong = (text: string) => text.length > 400 || text.split('\n').length > MAX_LINES;

/** Nội dung bài viết. Bài dài có nút "Xem thêm"; mở ra rồi thì không thu lại được (theo đề). */
export function ExpandableText({ text, onPress, full }: { text: string; onPress?: () => void; full?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const collapsed = !full && !expanded && isLong(text);
  if (!text) return null;
  return (
    <>
      <Pressable onPress={onPress}><Text style={s.content} numberOfLines={collapsed ? MAX_LINES : undefined}>{text}</Text></Pressable>
      {collapsed ? (
        <Pressable onPress={() => setExpanded(true)} accessibilityRole="button" style={s.more}>
          {(st) => <Text style={[s.moreText, (st as Interaction).hovered && { textDecorationLine: 'underline' }]}>Xem thêm</Text>}
        </Pressable>
      ) : null}
    </>
  );
}

const s = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 14, color: colors.text, fontSize: font.md, lineHeight: 22 },
  more: { alignSelf: 'flex-start', paddingHorizontal: 16, paddingBottom: 14, marginTop: -10 },
  moreText: { color: colors.muted, fontSize: font.md, fontWeight: '600' },
});
