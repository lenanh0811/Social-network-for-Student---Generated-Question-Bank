import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/text';
import { listAllBadges, listMyBadges, TIER, type Badge } from '@/modules/auth-user/api/extra';
import { BadgeDetail, BadgeIcon } from '@/modules/auth-user/components/badges-card';
import { Card } from '@/components/card';
import { ErrorBox } from '@/components/error-box';
import { Header } from '@/components/header';
import { hoverBg, smooth } from '@/components/interaction';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Screen } from '@/components/screen';
import { useLoad } from '@/hooks/use-load';
import { colors, font } from '@/theme';

/** Danh mục huy hiệu (GET /badges), đánh dấu các huy hiệu tôi đã đạt (GET /badges/me). */
export default function BadgesScreen() {
  const all = useLoad(listAllBadges);
  const mine = useLoad(listMyBadges);
  const [open, setOpen] = useState<Badge | null>(null);
  const earned = new Map((mine.data ?? []).map((b) => [b.id, b]));
  const done = (all.data ?? []).filter((b) => earned.has(b.id)).length;
  return (
    <Screen onRefresh={() => { all.reload(); mine.reload(); }} refreshing={all.loading && !!all.data}>
      <Header title="Huy hiệu" />
      {all.error ? <ErrorBox message={all.error} onRetry={all.reload} /> : null}
      {all.loading && !all.data ? <Loading /> : null}
      {all.data ? <Muted>Bạn đã đạt {done}/{all.data.length} huy hiệu.</Muted> : null}
      {all.data?.map((b) => {
        const got = earned.get(b.id);
        return (
          <Pressable key={b.id} onPress={() => setOpen(got ?? b)} accessibilityRole="button">
            {(st) => (
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, opacity: got ? 1 : 0.6, ...(hoverBg(st, { base: colors.card }) as object), ...(smooth as object) }}>
                <BadgeIcon b={b} size={56} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ fontSize: font.lg, fontWeight: '700', color: colors.text }}>{b.name}</Text>
                  {b.description ? <Text style={{ color: colors.text }}>{b.description}</Text> : null}
                  <Muted>{[b.tier ? `Hạng ${TIER[b.tier].label}` : undefined, b.totalEarned !== undefined ? `${b.totalEarned} người đã đạt` : undefined, b.active ? undefined : 'Đã ngừng trao'].filter(Boolean).join(' · ')}</Muted>
                </View>
                <Text style={{ color: got ? colors.success : colors.muted, fontWeight: '600' }}>{got ? 'Đã đạt' : 'Chưa đạt'}</Text>
              </Card>
            )}
          </Pressable>
        );
      })}
      <BadgeDetail badge={open} onClose={() => setOpen(null)} />
    </Screen>
  );
}
