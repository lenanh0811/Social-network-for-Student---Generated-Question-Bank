import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert, Platform } from 'react-native';
import { useAuth } from '@/context/auth';
import { updateProfilePhoto } from '@/modules/auth-user/api/client';
import { socialApi } from '@/modules/social-score/api/social-api';

export type PhotoKind = 'avatar' | 'cover';

const say = (title: string, message: string) => (Platform.OS === 'web' ? window.alert(`${title}\n${message}`) : Alert.alert(title, message));

/**
 * Đổi ảnh đại diện / ảnh bìa của tôi: chọn ảnh → POST /medias/upload → PUT /users/me (avatar_url / cover_url).
 * Trả về `busy` để giao diện hiện vòng xoay đúng chỗ đang tải.
 */
export function useProfilePhoto() {
  const { user, setUser } = useAuth();
  const [busy, setBusy] = useState<PhotoKind | null>(null);

  const change = async (kind: PhotoKind) => {
    if (busy) return;
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return say('Cần quyền truy cập', 'Cho phép truy cập thư viện ảnh để đổi ảnh.');
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true, // cắt ảnh: vuông cho ảnh đại diện, ngang cho ảnh bìa
      aspect: kind === 'avatar' ? [1, 1] : [16, 6],
      quality: 0.85,
    });
    if (picked.canceled || !picked.assets[0]) return;
    const a = picked.assets[0];
    const mimeType = a.mimeType ?? 'image/jpeg';
    setBusy(kind);
    try {
      const uploaded = await socialApi.uploadMedia({
        uri: a.uri, name: a.fileName ?? `${kind}.${mimeType.split('/')[1] ?? 'jpg'}`, mimeType, mediaType: 'image', size: a.fileSize,
      });
      if (!uploaded.url) throw new Error('Máy chủ không trả về đường dẫn ảnh.');
      setUser(await updateProfilePhoto(user, kind === 'avatar' ? { avatarUrl: uploaded.url } : { coverUrl: uploaded.url }));
    } catch (e) {
      say(kind === 'avatar' ? 'Không thể đổi ảnh đại diện' : 'Không thể đổi ảnh bìa', e instanceof Error ? e.message : 'Vui lòng thử lại.');
    } finally {
      setBusy(null);
    }
  };

  return { busy, change };
}
