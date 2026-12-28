import { useEffect, useRef, type ComponentRef, type ReactNode, type Ref } from 'react';
import { usePathname } from 'expo-router';
import { contentMaxWidth, FULL_PAGE_MAX_W, leftColumnOf, WIDE_BREAKPOINT } from '@/components/sections';
import { useTopBarHeight } from '@/components/top-bar';
import { RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Glass } from '@/components/glass';
import { GlassBackdrop } from '@/components/glass-backdrop';
import { colors, glass, radius, space } from '@/theme';

const END_DISTANCE = 800;

/** Khung một màn hình: nền kính, cuộn, kéo để làm mới, thanh hành động cố định ở đáy (`footer`). */
export function Screen({ children, onRefresh, refreshing, footer, wide, hero, scrollRef, onEndReached }: {
  children: ReactNode; onRefresh?: () => void; refreshing?: boolean; footer?: ReactNode; wide?: boolean;
  /** Khối trải hết chiều ngang, sát dưới navbar (đầu trang cá nhân). Nội dung chính nằm bên dưới như thường. */
  hero?: ReactNode;
  /** Tham chiếu tới vùng cuộn, để màn hình tự cuộn tới một vị trí (VD: nhảy tới câu hỏi). */
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  /** Gọi khi còn cách đáy khoảng một màn hình. Có thể gọi nhiều lần, nên nơi dùng phải tự bỏ qua khi đang tải. */
  onEndReached?: () => void;
}) {
  const path = usePathname();
  const top = useTopBarHeight();
  const maxW = contentMaxWidth(path);
  const size = useRef({ view: 0, content: 0, y: 0 });
  const checkEnd = () => {
    const { view, content, y } = size.current;
    if (view && content && content - y - view < END_DISTANCE) onEndReached?.(); // view = 0: trang đang ẩn
  };
  // Trang vừa tải quá ngắn, chưa đủ để cuộn, thì tải tiếp luôn.
  useEffect(checkEnd);
  return (
    <GlassBackdrop>
      <ScrollView
        ref={scrollRef}
        onLayout={(e) => { size.current.view = e.nativeEvent.layout.height; checkEnd(); }}
        onContentSizeChange={(_, h) => { size.current.content = h; checkEnd(); }}
        onScroll={(e) => { size.current.y = e.nativeEvent.contentOffset.y; checkEnd(); }}
        scrollEventThrottle={100}
        contentContainerStyle={[styles.screen, wide && { paddingHorizontal: 24 }, { paddingTop: top + space.lg }, footer ? { paddingBottom: 120 } : null]} keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.primary} progressViewOffset={top} /> : undefined}
      >
        {hero ? <View style={[styles.hero, { marginHorizontal: wide ? -24 : -space.lg }]}>{hero}</View> : null}
        <View style={[styles.col, { maxWidth: maxW }, wide && { maxWidth: leftColumnOf(path) === 'none' ? FULL_PAGE_MAX_W : '100%' }]}>{children}</View>
      </ScrollView>
      {footer ? (
        <View style={styles.footerWrap} pointerEvents="box-none"><Glass strong style={[styles.footer, { maxWidth: maxW }]}>{footer}</Glass></View>
      ) : null}
    </GlassBackdrop>
  );
}

/** Một nút chính trong `footer`: nằm bên phải ở màn rộng, trải hết chiều ngang ở màn hẹp. */
export function FooterAction({ children }: { children: ReactNode }) {
  const wide = useWindowDimensions().width >= WIDE_BREAKPOINT;
  return <View style={wide ? { alignSelf: 'flex-end', minWidth: 180 } : null}>{children}</View>;
}

const styles = StyleSheet.create({
  screen: { padding: space.lg, paddingBottom: 48, alignItems: 'center' },
  col: { width: '100%', gap: space.lg },
  // zIndex: menu mở từ phần đầu trang phải nằm trên nội dung bên dưới.
  hero: { zIndex: 1, alignSelf: 'stretch', marginTop: -space.lg, marginBottom: space.lg },
  // Thẳng mép với cột nội dung ở trên.
  footerWrap: { position: 'absolute', left: space.lg, right: space.lg, bottom: 12, alignItems: 'center' },
  footer: { width: '100%', padding: space.md, gap: space.sm, borderRadius: radius.lg, ...glass.shadow, shadowOpacity: 0.15, shadowRadius: 12 },
});
