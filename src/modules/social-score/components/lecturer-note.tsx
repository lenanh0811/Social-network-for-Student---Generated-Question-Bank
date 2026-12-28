import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { socialApi } from '@/modules/social-score/api/social-api';
import type { post } from '@/modules/social-score/api/types';
import { colors, font, radius } from '@/theme';

/** Ghi chú của giảng viên trên bài báo câu hỏi được duyệt. Ai cũng xem được; chỉ giảng viên phụ trách lớp mới sửa được. */
export function LecturerNote({ post, onUpdate }: { post: post; onUpdate: (post: post) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  if (!post.lecturerNote && !post.canEditLecturerNote) return null;

  const save = async () => {
    const note = draft?.trim();
    if (!note) { setError('Nhập nội dung ghi chú.'); return; }
    setSaving(true);
    setError(undefined);
    try {
      await socialApi.updateLecturerNote(post.id, note);
      onUpdate(await socialApi.getPost(post.id)); // lấy lại để có tên giảng viên vừa ghi chú
      setDraft(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={s.wrap}>
      {draft !== null ? (
        <View style={s.box}>
          <Field label="Ghi chú của giảng viên" value={draft} onChangeText={setDraft} multiline placeholder="Nhận xét về câu hỏi được duyệt" error={error} />
          <View style={s.row}>
            <Button small title="Lưu ghi chú" loading={saving} onPress={save} />
            <Button small variant="outline" title="Huỷ" disabled={saving} onPress={() => { setDraft(null); setError(undefined); }} />
          </View>
        </View>
      ) : (
        <>
          {post.lecturerNote ? (
            <View style={s.box}>
              <View style={s.row}>
                <Ionicons name="school-outline" size={16} color={colors.primary} />
                <Text style={s.title}>Ghi chú của {post.lecturerNoteAuthor ?? 'giảng viên'}</Text>
              </View>
              <Text style={s.note}>{post.lecturerNote}</Text>
            </View>
          ) : null}
          {post.canEditLecturerNote ? (
            <View style={s.row}>
              <Button small variant="outline" icon="create-outline" title={post.lecturerNote ? 'Sửa ghi chú' : 'Thêm ghi chú'} onPress={() => setDraft(post.lecturerNote ?? '')} />
            </View>
          ) : null}
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  box: { backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: 12, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { color: colors.primary, fontSize: font.sm, fontWeight: '600' },
  note: { color: colors.text, fontSize: font.md, lineHeight: 20 },
});
