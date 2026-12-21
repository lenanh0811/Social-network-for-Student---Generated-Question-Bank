import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { hoverBg, smooth, type Interaction } from '@/components/interaction';
import type { visibility_type } from '@/modules/social-score/api/types';
import { colors } from '@/theme';

export const AUDIENCE: Record<visibility_type, { label: string; hint: string; icon: keyof typeof Ionicons.glyphMap }> = {
  PUBLIC: { label: 'Công khai', hint: 'Bất kỳ ai trên QuizHub', icon: 'earth' },
  FRIENDS: { label: 'Bạn bè', hint: 'Bạn bè của bạn trên QuizHub', icon: 'people' },
  ONLY_ME: { label: 'Chỉ mình tôi', hint: 'Chỉ bạn xem được bài viết này', icon: 'lock-closed' },
};

/** Icon nhỏ cạnh thời gian đăng (🌐 / 👥 / 🔒) cho biết ai xem được bài; rê chuột hiện tên quyền xem. */
export function VisibilityIcon({ value }: { value: visibility_type }) {
  const a = AUDIENCE[value];
  return (
    <Pressable accessibilityRole="image" accessibilityLabel={`Đối tượng: ${a.label}`} style={{ marginLeft: 4 }}>
      {(st) => (
        <>
          <Ionicons name={a.icon} size={12} color={colors.muted} />
          {(st as Interaction).hovered ? (
            <View pointerEvents="none" style={s.tip}><Text style={s.tipText} numberOfLines={1}>{a.label}</Text></View>
          ) : null}
        </>
      )}
    </Pressable>
  );
}

/** Nút "Công khai ▾" dưới tên trong hộp thoại tạo bài viết. Bấm để mở bảng chọn đối tượng. */
export function AudienceButton({ value, onPress }: { value: visibility_type; onPress: () => void }) {
  const a = AUDIENCE[value];
  return (
    <Pressable
      onPress={onPress} accessibilityRole="button" accessibilityLabel={`Đối tượng xem bài viết: ${a.label}. Bấm để thay đổi`}
      style={(st) => [s.pill, smooth, hoverBg(st, { base: colors.secondary })]}
    >
      <Ionicons name={a.icon} size={13} color={colors.text} />
      <Text style={s.pillText}>{a.label}</Text>
      <Ionicons name="caret-down" size={11} color={colors.text} />
    </Pressable>
  );
}

/**
 * Màn "Chọn đối tượng" kiểu Facebook, hiện thay nội dung hộp thoại tạo bài viết.
 * Chọn tạm trong danh sách; chỉ áp dụng khi bấm "Xong".
 */
export function AudiencePicker({ value, onDone, onCancel }: {
  value: visibility_type; onDone: (v: visibility_type) => void; onCancel: () => void;
}) {
  const [draft, setDraft] = useState(value);
  return (
    <View style={{ gap: 12 }}>
      <View>
        <Text style={s.title}>Ai có thể xem bài viết của bạn?</Text>
        <Text style={s.desc}>Bài viết của bạn sẽ hiển thị ở Bảng tin, trang cá nhân và kết quả tìm kiếm.</Text>
      </View>
      <View accessibilityRole="radiogroup" style={{ gap: 2 }}>
        {(Object.keys(AUDIENCE) as visibility_type[]).map((k) => {
          const a = AUDIENCE[k];
          const on = draft === k;
          return (
            <Pressable
              key={k} onPress={() => setDraft(k)} accessibilityRole="radio" accessibilityState={{ checked: on }}
              style={(st) => [s.row, smooth, on ? { backgroundColor: colors.primarySoft } : hoverBg(st)]}
            >
              <View style={s.icon}><Ionicons name={a.icon} size={22} color={colors.text} /></View>
              <View style={{ flex: 1 }}>
                <Text style={s.label}>{a.label}</Text>
                <Text style={s.hint}>{a.hint}</Text>
              </View>
              <View style={[s.radio, on && { borderColor: colors.primary }]}>{on ? <View style={s.dot} /> : null}</View>
            </Pressable>
          );
        })}
      </View>
      <View style={s.footer}>
        <Button title="Huỷ" variant="outline" onPress={onCancel} />
        <Button title="Xong" onPress={() => onDone(draft)} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  tip: { position: 'absolute', top: 18, left: -10, backgroundColor: 'rgba(0,0,0,0.8)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, zIndex: 20 },
  tipText: { color: '#fff', fontSize: 12, fontWeight: '500' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999, alignSelf: 'flex-start' },
  pillText: { fontSize: 13, fontWeight: '600', color: colors.text },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  desc: { fontSize: 15, color: colors.muted, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 999 },
  icon: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 17, fontWeight: '600', color: colors.text },
  hint: { fontSize: 13, color: colors.muted },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.muted, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
  footer: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, borderTopWidth: 1, borderTopColor: colors.hoverOnBg, paddingTop: 12 },
});
