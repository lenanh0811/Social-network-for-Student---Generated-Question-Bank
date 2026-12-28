import { useEffect, useRef, type ComponentRef, type ReactNode, type Ref } from 'react';
import { usePathname } from 'expo-router';
import { contentMaxWidth, FULL_PAGE_MAX_W, hasLeftSidebar } from '@/components/side-menu';
import { Platform, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Glass } from '@/components/glass';
import { GlassBackdrop } from '@/components/glass-backdrop';
import { colors, space } from '@/theme';

const END_DISTANCE = 800;
const HEADER_H = Platform.OS === 'web' ? 56 : 100;

/** Khung một màn hình: nền kính, cuộn, kéo để làm mới, thanh hành động cố định ở đáy (`footer`). */
export function Screen({ children, onRefresh, refreshing, footer, noHeader, wide, hero, scrollRef, onEndReached }: {
  children: ReactNode; onRefresh?: () => void; refreshing?: boolean; footer?: ReactNode; noHeader?: boolean; wide?: boolean;
  /** Khối trải hết chiều ngang, sát dưới navbar (đầu trang cá nhân). Nội dung chính nằm bên dưới như thường. */
  hero?: ReactNode;
  /** Tham chiếu tới vùng cuộn, để màn hình tự cuộn tới một vị trí (VD: nhảy tới câu hỏi). */
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  /** Gọi khi còn cách đáy khoảng một màn hình. Có thể gọi nhiều lần, nên nơi dùng phải tự bỏ qua khi đang tải. */
  onEndReached?: () => void;
}) {
  const path = usePathname();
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
        contentContainerStyle={[styles.screen, wide && { paddingHorizontal: 24 }, { paddingTop: (noHeader ? (Platform.OS === 'web' ? 14 : 54) + 56 : HEADER_H) + space.md }]} keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.primary} progressViewOffset={HEADER_H} /> : undefined}
      >
        {hero ? <View style={[styles.hero, { marginHorizontal: wide ? -24 : -space.lg }]}>{hero}</View> : null}
        <View style={[styles.col, { maxWidth: maxW }, wide && { maxWidth: hasLeftSidebar(path) ? '100%' : FULL_PAGE_MAX_W }]}>{children}</View>
      </ScrollView>
      {footer ? (
        <Glass strong style={styles.footer}><View style={styles.col}>{footer}</View></Glass>
      ) : null}
    </GlassBackdrop>
  );
}

const styles = StyleSheet.create({
  screen: { padding: space.lg, paddingBottom: 120, alignItems: 'center' },
  col: { width: '100%', maxWidth: 720, gap: space.md },
  // zIndex: menu mở từ phần đầu trang phải nằm trên nội dung bên dưới.
  hero: { zIndex: 1, alignSelf: 'stretch', marginTop: -space.md, marginBottom: space.lg },
  footer: { position: 'absolute', left: 12, right: 12, bottom: 12, padding: space.md, borderRadius: 12, alignItems: 'center' },
});
