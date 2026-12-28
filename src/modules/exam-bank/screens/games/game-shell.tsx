import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { hoverFade, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import { colors, font, radius } from '@/theme';
import { Badge } from '@/components/badge';
import { Card } from '@/components/card';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Khung một minigame đang mở: tiêu đề, phần thưởng, luật chơi, nội dung chơi. */
export function GameShell({ no, title, icon, rule, reward, color = colors.primary, onClose, children }: {
  no: number; title: string; icon: IconName; rule: string; reward: string; color?: string; onClose?: () => void; children: ReactNode;
}) {
  return (
    <Card style={{ gap: 14 }}>
      <Row style={{ flexWrap: 'nowrap' }}>
        <View style={{ width: 48, height: 48, borderRadius: radius.lg, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={26} color={colors.onPrimary} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ fontWeight: '600', fontSize: font.lg, color: colors.text }}>Minigame {no}: {title}</Text>
          <Badge label={reward} fg={colors.warning} bg={colors.warningSoft} />
        </View>
        {onClose ? <Pressable onPress={onClose} hitSlop={8} accessibilityRole="button" accessibilityLabel="Đóng" style={(st) => [smooth, hoverFade(st)]}><Ionicons name="close-circle" size={28} color={colors.muted} /></Pressable> : null}
      </Row>
      <View style={{ backgroundColor: colors.card, borderRadius: radius.md, padding: 12 }}>
        <Row style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
          <Ionicons name="information-circle" size={18} color={colors.blue} />
          <Muted style={{ flex: 1 }}>{rule}</Muted>
        </Row>
      </View>
      {children}
    </Card>
  );
}
