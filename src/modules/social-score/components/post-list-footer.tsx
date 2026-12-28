import { ActivityIndicator, Text } from 'react-native';
import { ErrorBox } from '@/components/error-box';
import { colors } from '@/theme';

/** Cuối danh sách bài viết: đang tải thêm, lỗi kèm nút thử lại, hoặc đã hết bài. */
export function PostListFooter({ error, hasNext, onRetry, endText }: { error: string | null; hasNext: boolean; onRetry: () => void; endText: string }) {
  if (error) return <ErrorBox message={error} onRetry={onRetry} />;
  if (hasNext) return <ActivityIndicator color={colors.primary} style={{ margin: 12 }} />;
  return <Text style={{ textAlign: 'center', color: colors.muted, fontSize: 13 }}>{endText}</Text>;
}
