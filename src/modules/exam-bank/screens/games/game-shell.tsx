import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { View } from 'react-native';
import { colors, radius } from '@/theme';
import { Badge } from '@/components/badge';
import { Dialog } from '@/components/dialog';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Hộp thoại của một trò chơi đang mở: phần thưởng, luật chơi, nội dung chơi. */
export function GameShell({ no, title, icon, rule, reward, color = colors.primary, onClose, children }: {
  no: number; title: string; icon: IconName; rule: string; reward: string; color?: string; onClose: () => void; children: ReactNode;
}) {
  return (
    <Dialog visible width={560} title={`Trò ${no}: ${title}`} onClose={onClose}>
      <Row style={{ flexWrap: 'nowrap', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ width: 48, height: 48, borderRadius: radius.lg, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={26} color={colors.onPrimary} />
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          <Badge label={reward} fg={colors.warning} bg={colors.warningSoft} />
          <Muted>{rule}</Muted>
        </View>
      </Row>
      {children}
    </Dialog>
  );
}
