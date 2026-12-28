import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { hoverBg, hoverFill, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import * as ImagePicker from 'expo-image-picker';
import { notify } from '@/modules/social-score/utils/dialog';
import { colors, font, radius } from '@/theme';
import { socialApi } from '@/modules/social-score/api/social-api';
import type { media_asset } from '@/modules/social-score/api/types';
import { useAuth } from '@/context/auth';

export function MediaUpload({
  value,
  onChange,
  renderTrigger,
}: {
  value: media_asset[];
  onChange: (assets: media_asset[]) => void;
  /** Tự vẽ nút chọn ảnh/video (vd. biểu tượng trong hộp "Thêm vào bài viết"). */
  renderTrigger?: (open: () => void, uploading: boolean, previews: ReactNode) => ReactNode;
}) {
  const [uploading, setUploading] = useState(false);
  const { role } = useAuth();
  /** Tiến độ tải video bài giảng theo phần (giảng viên). */
  const [progress, setProgress] = useState('');

  const chooseMedia = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        notify('Cần quyền truy cập', 'Cho phép truy cập thư viện ảnh/video để đính kèm media.');
        return;
      }

      const selection = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        allowsMultipleSelection: true,
        quality: 0.85,
      });
      if (selection.canceled) return;

      const selectedAssets = selection.assets;
      if (selectedAssets.length === 0) return;
      const containsVideo = selectedAssets.some((asset) => asset.type === 'video');
      const alreadyHasVideo = value.some((asset) => asset.mediaType === 'video');
      if ((containsVideo || alreadyHasVideo) && (selectedAssets.length > 1 || value.length > 0)) {
        notify('Tệp không hợp lệ', 'Một bài viết có thể đính kèm tối đa 4 ảnh hoặc 1 video.');
        return;
      }
      const existingImages = value.filter((asset) => asset.mediaType === 'image').length;
      if (!containsVideo && existingImages + selectedAssets.length > 4) {
        notify('Vượt giới hạn media', 'Một bài viết có thể đính kèm tối đa 4 ảnh.');
        return;
      }

      setUploading(true);
      let completed = [...value];
      for (const selected of selectedAssets) {
        const mimeType = selected.mimeType ?? (selected.type === 'video' ? 'video/mp4' : 'image/jpeg');
        const asset: media_asset = {
          uri: selected.uri,
          name: selected.fileName ?? `upload.${mimeType.split('/')[1] ?? 'bin'}`,
          mimeType,
          mediaType: selected.type === 'video' ? 'video' : 'image',
          size: selected.fileSize,
        };
        // Giảng viên đăng video MP4/WebM: tải theo phần (lecture-uploads), video lớn không bị giới hạn như upload thường.
        const lecture = asset.mediaType === 'video' && role !== 'student' && ['video/mp4', 'video/webm'].includes(mimeType.toLowerCase());
        const uploaded = lecture
          ? await socialApi.uploadLectureVideo(asset, { onProgress: (done, total) => setProgress(`Đang tải video: ${done}/${total} phần`) })
          : await socialApi.uploadMedia(asset);
        setProgress('');
        completed = [...completed, uploaded];
        onChange(completed);
      }
    } catch (error) {
      notify('Tải media thất bại', error instanceof Error ? error.message : 'Vui lòng thử lại.');
    } finally {
      setUploading(false);
      setProgress('');
    }
  };

  if (renderTrigger) {
    const previews = value.length > 0 ? (
      <View style={styles.previews}>
        {value.map((asset, index) => (
          <View key={asset.url ?? asset.uri} style={styles.preview}>
            {asset.mediaType === 'image' ? <Image source={{ uri: asset.url ?? asset.uri }} style={styles.previewImage} /> : <View style={[styles.previewImage, styles.videoPreview]}><Ionicons name="videocam" size={28} color={colors.muted} /></View>}
            <Pressable accessibilityRole="button" accessibilityLabel="Gỡ media" onPress={() => onChange(value.filter((_, i) => i !== index))} style={(st) => [styles.remove, smooth, hoverFill(st, colors.text)]}><Ionicons name="close" size={18} color={colors.onPrimary} /></Pressable>
          </View>
        ))}
      </View>
    ) : null;
    return <>{renderTrigger(chooseMedia, uploading, <>{previews}{progress ? <Text style={{ color: colors.primary, fontWeight: '600' }}>{progress}</Text> : null}</>)}</>;
  }

  return (
    <View style={styles.container}>
      {renderTrigger ? null : (
        <Pressable accessibilityRole="button" disabled={uploading} onPress={chooseMedia} style={(st) => [styles.chooseButton, smooth, hoverBg(st, { base: colors.card })]}>
          <Ionicons name="image-outline" size={22} color={colors.primary} />
          <Text style={styles.chooseLabel}>{uploading ? 'Đang tải lên…' : 'Ảnh / video'}</Text>
        </Pressable>
      )}
      <View style={styles.previews}>
        {value.map((asset, index) => (
          <View key={asset.url ?? asset.uri} style={styles.preview}>
            {asset.mediaType === 'image' ? (
              <Image source={{ uri: asset.url ?? asset.uri }} style={styles.previewImage} />
            ) : (
              <View style={[styles.previewImage, styles.videoPreview]}>
                <Ionicons name="videocam" size={28} color={colors.muted} />
              </View>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Gỡ media"
              onPress={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))}
              style={(st) => [styles.remove, smooth, hoverFill(st, colors.text)]}
            >
              <Ionicons name="close" size={18} color={colors.onPrimary} />
            </Pressable>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 10 },
  chooseButton: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
  },
  chooseLabel: { color: colors.text, fontSize: font.md, fontWeight: '600' },
  previews: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  preview: { width: '48%', position: 'relative' },
  previewImage: { width: '100%', height: 145, borderRadius: radius.md, backgroundColor: colors.bg },
  videoPreview: { alignItems: 'center', justifyContent: 'center' },
  videoText: { color: colors.text, fontWeight: '600' },
  remove: { position: 'absolute', top: 8, right: 8, height: 30, width: 30, borderRadius: 15, backgroundColor: colors.text, alignItems: 'center', justifyContent: 'center' },
  removeText: { color: colors.onPrimary, fontSize: 23, lineHeight: 26 },
});
