import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { hoverFill, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import { Button } from '@/components/button';
import { socialApi } from '@/modules/social-score/api/social-api';
import { colors, font, radius } from '@/theme';

const MAX_IMAGES = 4;

/** Chọn ảnh minh hoạ cho câu hỏi. Ảnh được tải lên ngay (purpose=QUESTION), câu hỏi chỉ giữ URL. */
export function QuestionImagesField({ urls, onChange }: { urls: string[]; onChange: (urls: string[]) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const pick = async () => {
    setError(undefined);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) { setError('Hãy cho phép truy cập thư viện ảnh.'); return; }
      const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, quality: 0.85 });
      if (picked.canceled) return;
      if (urls.length + picked.assets.length > MAX_IMAGES) { setError(`Mỗi câu hỏi tối đa ${MAX_IMAGES} ảnh.`); return; }
      setBusy(true);
      const uploaded: string[] = [];
      for (const a of picked.assets) {
        const mimeType = a.mimeType ?? 'image/jpeg';
        const media = await socialApi.uploadMedia({
          uri: a.uri, name: a.fileName ?? `question.${mimeType.split('/')[1]}`, mimeType, mediaType: 'image', size: a.fileSize,
        }, 'QUESTION');
        uploaded.push(media.url!); // uploadMedia báo lỗi nếu máy chủ không trả URL
      }
      onChange([...urls, ...uploaded]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: 8 }}>
      <Text style={s.label}>Ảnh minh hoạ (không bắt buộc, tối đa {MAX_IMAGES} ảnh, mỗi ảnh tối đa 4 MB)</Text>
      <View style={s.row}>
        {urls.map((url, i) => (
          <View key={url}>
            <Image source={{ uri: url }} style={s.image} resizeMode="cover" accessibilityLabel={`Ảnh minh hoạ ${i + 1}`} />
            <Pressable onPress={() => onChange(urls.filter((u) => u !== url))} accessibilityRole="button" accessibilityLabel={`Gỡ ảnh ${i + 1}`} style={(st) => [s.remove, smooth, hoverFill(st, colors.scrimDark)]}>
              <Ionicons name="close" size={16} color={colors.onPrimary} />
            </Pressable>
          </View>
        ))}
        {urls.length < MAX_IMAGES ? <Button small variant="outline" icon="image-outline" title="Thêm ảnh" loading={busy} onPress={pick} /> : null}
      </View>
      {error ? <Text style={{ color: colors.danger, fontSize: font.xs }}>{error}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  label: { fontSize: font.sm, fontWeight: '600', color: colors.text },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  image: { width: 96, height: 96, borderRadius: radius.md, backgroundColor: colors.bg },
  remove: { position: 'absolute', top: 4, right: 4, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.scrimDark, alignItems: 'center', justifyContent: 'center' },
});
