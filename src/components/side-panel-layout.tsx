import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Card } from '@/components/card';
import { hoverBg, smooth, type Interaction } from '@/components/interaction';
import { useTopBarHeight, WIDE_BREAKPOINT } from '@/components/top-bar';
import { colors } from '@/theme';
import type { IconName } from '@/types';

/**
 * Bố cục trang kiểu Facebook (Bạn bè, Kho luyện tập, Đóng góp, Trò chơi):
 * màn rộng = cột trắng bên trái (`panel`) + nội dung cuộn bên phải; màn hẹp = `compact` ở đầu trang rồi tới nội dung.
 * Trang phải nằm trong (tabs) và có tên trong NO_LEFT_SIDEBAR (side-menu.tsx) để ẩn sidebar chung.
 */
export function SidePanelLayout({ panel, compact, children, onRefresh, refreshing }: {
  panel: ReactNode; compact: ReactNode; children: ReactNode; onRefresh?: () => void; refreshing?: boolean;
}) {
  const top = useTopBarHeight();
  const wide = useWindowDimensions().width >= WIDE_BREAKPOINT;
  return (
    // Nền đặc: trang nằm trong (tabs), nền trong suốt sẽ lộ các tab khác bên dưới.
    <View style={s.root}>
      {wide ? (
        <ScrollView style={s.panel} contentContainerStyle={[s.panelContent, { paddingTop: top + 12 }]} showsVerticalScrollIndicator={false}>
          {panel}
        </ScrollView>
      ) : null}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[s.main, { paddingTop: top + (wide ? 24 : 12) }, wide && { paddingHorizontal: 32 }]}
        keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.primary} progressViewOffset={top} /> : undefined}
      >
        {wide ? null : <Card>{compact}</Card>}
        {children}
      </ScrollView>
    </View>
  );
}

/** Tiêu đề lớn của cột trái. */
export const PanelTitle = ({ children }: { children: ReactNode }) => <Text style={s.panelTitle} accessibilityRole="header">{children}</Text>;
/** Tiêu đề nhóm trong cột trái. */
export const PanelSection = ({ children }: { children: ReactNode }) => <Text style={s.panelSection}>{children}</Text>;

/** Một dòng điều hướng trong cột trái: icon tròn (nền xanh khi đang chọn), nhãn, dòng phụ, số đếm. */
export function PanelItem({ icon, label, hint, count, active, onPress, iconBg, iconColor }: {
  icon: IconName; label: string; hint?: string; count?: number; active?: boolean; onPress: () => void;
  /** Màu riêng cho ô icon (vd. màu môn học); mặc định xám, xanh khi đang chọn. */
  iconBg?: string; iconColor?: string;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: !!active }}
      style={(st) => [s.item, smooth, active ? { backgroundColor: colors.hover } : hoverBg(st)]}>
      <View style={[s.icon, { backgroundColor: active && !iconBg ? colors.primary : iconBg ?? colors.secondary }]}>
        <Ionicons name={icon} size={20} color={active && !iconBg ? colors.onPrimary : iconColor ?? colors.text} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[s.itemLabel, active && { color: colors.primary }]} numberOfLines={2}>{label}</Text>
        {hint ? <Text style={s.hint} numberOfLines={1}>{hint}</Text> : null}
      </View>
      {count !== undefined ? <Text style={[s.count, active && { color: colors.primary }]}>{count}</Text> : null}
    </Pressable>
  );
}

/** Tiêu đề phần nội dung bên phải: "Tất cả bộ câu hỏi  5 bộ" + thao tác bên phải (nếu có). */
export function SectionHead({ title, count, action }: { title: string; count?: string; action?: ReactNode }) {
  return (
    <View style={s.head}>
      <Text style={s.headTitle} numberOfLines={1}>{title}</Text>
      {count ? <Text style={s.headCount}>{count}</Text> : null}
      <View style={{ flex: 1 }} />
      {action}
    </View>
  );
}

/** Lưới thẻ tự chia số cột theo bề rộng (thẻ tối thiểu `min` px); các thẻ trong một hàng rộng và cao bằng nhau. */
export function CardGrid<T>({ items, render, min = 260 }: { items: T[]; render: (item: T, width: number) => ReactNode; min?: number }) {
  const [w, setW] = useState(0);
  const gap = 16;
  const cols = Math.max(1, Math.floor((w + gap) / (min + gap)));
  const width = w ? Math.floor((w - gap * (cols - 1)) / cols) : 0;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {width ? items.map((it) => render(it, width)) : null}
    </View>
  );
}

/**
 * Thẻ có dải màu phía trên (chữ lớn + dòng phụ trong dải), phần thân và nút ở đáy (luôn thẳng hàng giữa các thẻ).
 * Dải màu là điểm nhận diện duy nhất của thẻ; phần còn lại giữ trung tính.
 */
export function BandCard({ width, hue, bandTitle, bandSub, bandRight, onPress, label, children, footer }: {
  width: number; hue: { bg: string; fg: string }; bandTitle: string; bandSub?: string; bandRight?: ReactNode;
  onPress?: () => void; label: string; children: (hovered: boolean) => ReactNode; footer?: ReactNode;
}) {
  return (
    <View style={[s.card, { width }]}>
      <Pressable onPress={onPress} disabled={!onPress} style={{ flexGrow: 1 }} accessibilityRole={onPress ? 'link' : undefined} accessibilityLabel={label}>
        {(state) => {
          const hovered = !!onPress && !!(state as Interaction).hovered;
          return (
            <>
              <View style={[s.band, { backgroundColor: hue.bg }]}>
                {bandRight ? <View style={s.bandRight}>{bandRight}</View> : null}
                <Text style={[s.bandTitle, { color: hue.fg }]} numberOfLines={1}>{bandTitle}</Text>
                {bandSub ? <Text style={[s.bandSub, { color: hue.fg }]} numberOfLines={1}>{bandSub}</Text> : null}
                <View style={[StyleSheet.absoluteFill, smooth, { backgroundColor: hovered ? colors.tint : 'transparent' }]} />
              </View>
              <View style={s.body}>{children(hovered)}</View>
            </>
          );
        }}
      </Pressable>
      {footer ? <View style={s.footer}>{footer}</View> : <View style={{ height: 14 }} />}
    </View>
  );
}

/** Chữ trong thân thẻ. */
export const cardText = StyleSheet.create({
  title: { fontSize: 17, fontWeight: '700', color: colors.text, lineHeight: 22 },
  content: { fontSize: 14, color: colors.text, lineHeight: 19 },
  meta: { fontSize: 13, color: colors.muted },
});

const s = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', backgroundColor: colors.bg },
  panel: { width: 360, flexGrow: 0, backgroundColor: colors.card, borderRightWidth: 1, borderRightColor: colors.hoverOnBg, shadowColor: colors.shadow, shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 1, height: 0 } },
  panelContent: { paddingHorizontal: 12, paddingBottom: 24, gap: 10 },
  panelTitle: { fontSize: 24, fontWeight: '700', color: colors.text, paddingHorizontal: 4 },
  panelSection: { fontSize: 17, fontWeight: '700', color: colors.text, paddingHorizontal: 4, marginTop: 6 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 999 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  itemLabel: { fontSize: 15, fontWeight: '600', color: colors.text },
  hint: { fontSize: 13, color: colors.muted },
  count: { fontSize: 15, fontWeight: '600', color: colors.muted, paddingRight: 6 },
  main: { padding: 16, paddingBottom: 48, gap: 16 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headTitle: { flexShrink: 1, fontSize: 20, fontWeight: '700', color: colors.text },
  headCount: { flexShrink: 0, fontSize: 17, color: colors.muted },
  card: { backgroundColor: colors.card, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: colors.hoverOnBg, shadowColor: colors.shadow, shadowOpacity: 0.06, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } },
  band: { height: 96, paddingHorizontal: 16, justifyContent: 'flex-end', paddingBottom: 12 },
  bandRight: { position: 'absolute', top: 12, right: 12 },
  bandTitle: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  bandSub: { fontSize: 13, fontWeight: '600', opacity: 0.85 },
  body: { paddingHorizontal: 16, paddingTop: 12, gap: 4 },
  footer: { padding: 16, paddingTop: 12 },
});
