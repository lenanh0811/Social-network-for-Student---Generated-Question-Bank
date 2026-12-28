import { Text } from '@/components/text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { colors } from '@/theme';

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Card style={{ backgroundColor: colors.dangerSoft }}>
      <Text style={{ color: colors.danger, fontWeight: '600' }}>{message}</Text>
      {onRetry ? <Button title="Thử lại" variant="outline" small onPress={onRetry} /> : null}
    </Card>
  );
}
