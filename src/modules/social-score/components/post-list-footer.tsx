import { ActivityIndicator } from 'react-native';
import { Text } from '@/components/text';
import { ErrorBox } from '@/components/error-box';
import { colors, font } from '@/theme';

/** Cuối danh sách bài viết: đang tải thêm, lỗi kèm nút thử lại, hoặc đã hết bài. */
export function PostListFooter({ error, hasNext, onRetry, endText }: { error: string | null; hasNext: boolean; onRetry: () => void; endText: string }) {
  if (error) return <ErrorBox message={error} onRetry={onRetry} />;
  if (hasNext) return <ActivityIndicator color={colors.primary} style={{ margin: 12 }} />;
  return <Text style={{ textAlign: 'center', color: colors.muted, fontSize: font.sm }}>{endText}</Text>;
}
