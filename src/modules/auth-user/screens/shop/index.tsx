import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, View } from 'react-native';
import { Text } from '@/components/text';
import { useAuth } from '@/context/auth';
import { getMe } from '@/modules/auth-user/api/client';
import {
  buyCosmetic, COSMETIC_TYPE, equipCosmetic, getInventory, getShop, RARITY, unequipCosmetic, type Cosmetic, type CosmeticType,
} from '@/modules/auth-user/api/extra';
import { Notice } from '@/modules/auth-user/components/auth-ui';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { Header } from '@/components/header';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { TabBar } from '@/components/tab-bar';
import { useLoad } from '@/hooks/use-load';
import { colors, font, radius } from '@/theme';
import { fmtDate } from '@/utils/format-date';

type Sort = 'NEWEST' | 'PRICE_ASC' | 'PRICE_DESC' | 'RARITY';
const SORTS: { value: Sort; label: string }[] = [
  { value: 'NEWEST', label: 'Mới nhất' }, { value: 'PRICE_ASC', label: 'Giá thấp' }, { value: 'PRICE_DESC', label: 'Giá cao' }, { value: 'RARITY', label: 'Độ hiếm' },
];
const ACQUIRE: Record<string, string> = { ACHIEVEMENT: 'Thành tích', SHOP_PURCHASE: 'Mua ở cửa hàng', EVENT: 'Sự kiện', SYSTEM_GIFT: 'Quà hệ thống' };

/** Ảnh vật phẩm (khung / bong bóng), không có ảnh thì dùng icon theo loại. */
function Preview({ c }: { c: Cosmetic }) {
  const color = c.rarity ? RARITY[c.rarity].color : colors.primary;
  return (
    <View style={{ width: 72, height: 72, borderRadius: radius.lg, backgroundColor: `${color}18`, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {c.assetUrl ? <Image source={{ uri: c.assetUrl }} style={{ width: 72, height: 72 }} resizeMode="contain" />
        : <Ionicons name={c.type === 'CHAT_BUBBLE' ? 'chatbubble-ellipses' : 'aperture'} size={36} color={color} />}
    </View>
  );
}

/**
 * Cửa hàng vật phẩm trang trí (SQB Coins):
 * GET /cosmetics/shop · POST /cosmetics/{id}/buy · GET /cosmetics/my-inventory · PUT /cosmetics/equip · PUT /cosmetics/unequip.
 */
export default function ShopScreen() {
  const { setUser } = useAuth();
  const [tab, setTab] = useState<'shop' | 'bag'>('shop');
  const [type, setType] = useState<CosmeticType>();
  const [sort, setSort] = useState<Sort>('NEWEST');
  const shop = useLoad(() => getShop({ type, sortBy: sort }), [type, sort]);
  const bag = useLoad(() => getInventory({ type }), [type]);
  const [busy, setBusy] = useState<string>();
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string }>();

  // Khung avatar mới đeo / tháo cần cập nhật hồ sơ (frame_url) để hiện ngay trên trang cá nhân.
  const refreshMe = () => getMe().then(setUser).catch(() => undefined);
  const run = async (key: string, fn: () => Promise<string>) => {
    setBusy(key); setMsg(undefined);
    try { setMsg({ tone: 'success', text: await fn() }); } catch (e) { setMsg({ tone: 'danger', text: (e as Error).message }); } finally { setBusy(undefined); }
  };
  const buy = (c: Cosmetic) => run(`b${c.id}`, async () => { await buyCosmetic(c.id); shop.reload(); bag.reload(); return `Đã mua “${c.name}”. Vào Túi đồ để trang bị.`; });
  const equip = (c: Cosmetic, on: boolean) => run(`e${c.id}`, async () => {
    if (on) await equipCosmetic(c.id); else await unequipCosmetic(c.id);
    bag.reload(); void refreshMe();
    return on ? `Đã trang bị “${c.name}”.` : `Đã tháo “${c.name}”.`;
  });

  return (
    <Screen onRefresh={() => { shop.reload(); bag.reload(); }} refreshing={shop.loading && !!shop.data}>
      <Header title="Cửa hàng vật phẩm" />
      <Card style={{ padding: 0, gap: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 14 }}>
          <Text style={{ fontSize: font.xl, fontWeight: '700', color: colors.text }}>Vật phẩm trang trí</Text>
          {shop.data ? (
            <Row style={{ gap: 4 }}><Ionicons name="wallet" size={18} color={colors.accent} /><Text style={{ fontWeight: '700', color: colors.text }}>{shop.data.points} SQB Coins</Text></Row>
          ) : null}
        </View>
        <TabBar value={tab} onChange={setTab} options={[{ value: 'shop', label: 'Cửa hàng' }, { value: 'bag', label: 'Túi đồ', count: bag.data?.totalUnlocked }]} />
      </Card>
      <Row>
        <Chip label="Tất cả" active={!type} onPress={() => setType(undefined)} />
        {(Object.keys(COSMETIC_TYPE) as CosmeticType[]).map((t) => <Chip key={t} label={COSMETIC_TYPE[t]} active={type === t} onPress={() => setType(t)} />)}
      </Row>
      {msg ? <Notice tone={msg.tone}>{msg.text}</Notice> : null}

      {tab === 'shop' ? (
        <>
          <Row>{SORTS.map((x) => <Chip key={x.value} label={x.label} active={sort === x.value} onPress={() => setSort(x.value)} />)}</Row>
          {shop.error ? <ErrorBox message={shop.error} onRetry={shop.reload} /> : null}
          {shop.loading && !shop.data ? <Loading /> : null}
          {shop.data && !shop.data.items.length ? <Card><Empty icon="storefront-outline" text="Cửa hàng chưa có vật phẩm nào." /></Card> : null}
          {shop.data?.items.map((c) => {
            const short = (c.price ?? 0) > shop.data!.points;
            return (
              <Card key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Preview c={c} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ fontSize: font.lg, fontWeight: '700', color: colors.text }}>{c.name}</Text>
                  <Row>
                    {c.rarity ? <Badge label={RARITY[c.rarity].label} fg={RARITY[c.rarity].color} bg={`${RARITY[c.rarity].color}18`} /> : null}
                    {c.type ? <Muted>{COSMETIC_TYPE[c.type]}</Muted> : null}
                  </Row>
                  {c.description ? <Muted>{c.description}</Muted> : null}
                  {c.availableUntil ? <Text style={{ color: colors.warning, fontSize: font.sm }}>Mở bán tới {fmtDate(c.availableUntil)}</Text> : null}
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Text style={{ fontWeight: '700', color: colors.text }}>{c.price ?? 0} coins</Text>
                  {c.originalPrice && c.originalPrice > (c.price ?? 0) ? <Text style={{ color: colors.muted, textDecorationLine: 'line-through', fontSize: font.xs }}>{c.originalPrice}</Text> : null}
                  {c.owned ? <Text style={{ color: colors.success, fontWeight: '600' }}>Đã sở hữu</Text>
                    : <Button small title={short ? 'Không đủ xu' : 'Mua'} disabled={short} loading={busy === `b${c.id}`} onPress={() => buy(c)} />}
                </View>
              </Card>
            );
          })}
        </>
      ) : (
        <>
          {bag.error ? <ErrorBox message={bag.error} onRetry={bag.reload} /> : null}
          {bag.loading && !bag.data ? <Loading /> : null}
          {bag.data ? <Muted>Đã mở khoá {bag.data.totalUnlocked} vật phẩm · hoàn thành {Math.round(bag.data.completion)}% bộ sưu tập</Muted> : null}
          {bag.data && !bag.data.items.length ? <Card><Empty icon="bag-outline" text="Túi đồ trống. Mua vật phẩm ở tab Cửa hàng." /></Card> : null}
          {bag.data?.items.map((c) => {
            const on = bag.data!.equippedIds.includes(c.id);
            return (
              <Card key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Preview c={c} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ fontSize: font.lg, fontWeight: '700', color: colors.text }}>{c.name}</Text>
                  <Muted>{[c.type ? COSMETIC_TYPE[c.type] : undefined, c.acquireMethod ? ACQUIRE[c.acquireMethod] ?? c.acquireMethod : undefined, c.unlockedAt ? `nhận ${fmtDate(c.unlockedAt)}` : undefined].filter(Boolean).join(' · ')}</Muted>
                </View>
                <Button small variant={on ? 'outline' : 'primary'} title={on ? 'Tháo ra' : 'Trang bị'} loading={busy === `e${c.id}`} onPress={() => equip(c, !on)} />
              </Card>
            );
          })}
        </>
      )}
    </Screen>
  );
}
