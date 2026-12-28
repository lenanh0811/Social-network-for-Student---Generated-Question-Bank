import { Text } from '@/components/text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Empty } from '@/components/empty';
import { NO_PERMISSION } from '@/api/http';
import { colors } from '@/theme';

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  // Không có quyền thì thử lại cũng vô ích: hiện như một màn trống, không tô đỏ.
  if (message === NO_PERMISSION) return <Card><Empty icon="lock-closed-outline" text={message} /></Card>;
  return (
    <Card style={{ backgroundColor: colors.dangerSoft }}>
      <Text style={{ color: colors.danger, fontWeight: '600' }}>{message}</Text>
      {onRetry ? <Button title="Thử lại" variant="outline" small onPress={onRetry} /> : null}
    </Card>
  );
}
