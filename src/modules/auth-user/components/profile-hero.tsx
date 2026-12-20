import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Avatar } from '@/components/avatar';
import { TabBar } from '@/components/tab-bar';
import { colors, glass, radius } from '@/theme';

/** Bề rộng nội dung trang cá nhân (đầu trang và phần thân bên dưới thẳng mép nhau). */
export const PROFILE_W = 1100;

/**
 * Đầu trang cá nhân kiểu Facebook: dải trắng trải hết chiều ngang (truyền vào `<Screen hero>`),
 * bên trong là ảnh bìa bo góc dưới, ảnh đại diện lớn đè lên bìa, tên + số liệu, nút hành động bên phải và thanh tab.
 * Dùng cho cả hồ sơ của tôi lẫn của người khác để hai trang giống hệt nhau.
 */
export function ProfileHero<T extends string>({ name, avatarUrl, coverUrl, subtitle, meta, bio, badge, action, tabs, tab, setTab }: {
  name: string; avatarUrl?: string; coverUrl?: string; subtitle?: string;
  /** Dòng số liệu dưới tên, vd "12 bạn bè · 30 người theo dõi". */
  meta?: ReactNode;
  bio?: string; badge?: ReactNode; action?: ReactNode;
  tabs: readonly (readonly [T, string])[]; tab: T; setTab: (t: T) => void;
}) {
  const { width } = useWindowDimensions();
  const narrow = width < 700;
  const size = narrow ? 128 : 168;
  return (
    // Không dùng overflow: hidden ở khung ngoài để menu "…" của nút hành động không bị cắt.
    <View style={s.band}>
      <View style={s.inner}>
        <View style={[s.cover, { height: narrow ? 180 : Math.min(400, Math.max(240, width * 0.24)) }]}>
          {coverUrl
            ? <Image source={{ uri: coverUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            : <LinearGradient colors={['#F0F2F5', '#DADDE1', '#B9BCC2']} locations={[0, 0.7, 1]} style={StyleSheet.absoluteFill} />}
        </View>
        <View style={[s.head, narrow && s.headNarrow]}>
          <View style={{ marginTop: narrow ? -size / 2 - 4 : -size / 2 + 8 }}>
            <Avatar name={name} uri={avatarUrl} size={size} ring={4} />
          </View>
          <View style={[s.info, narrow ? { alignItems: 'center' } : { paddingTop: 20 }]}>
            <Text style={[s.name, narrow && { textAlign: 'center', fontSize: 26 }]}>{name}</Text>
            {meta}
            {subtitle ? <Text style={[s.sub, narrow && { textAlign: 'center' }]}>{subtitle}</Text> : null}
            {bio ? <Text style={[s.bio, narrow && { textAlign: 'center' }]}>{bio}</Text> : null}
            {badge}
          </View>
          {action ? <View style={[s.action, narrow ? { alignSelf: 'center', marginLeft: 0 } : null]}>{action}</View> : null}
        </View>
        <View style={s.divider} />
        <TabBar value={tab} options={tabs.map(([value, label]) => ({ value, label }))} onChange={setTab} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  band: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: glass.border, ...glass.shadow, zIndex: 2 },
  inner: { width: '100%', maxWidth: PROFILE_W, alignSelf: 'center', paddingHorizontal: 16 },
  cover: { borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.secondary },
  // Ảnh đại diện đè lên ảnh bìa; tên bắt đầu ngay dưới bìa; nút hành động bám đáy bên phải, hết chỗ thì xuống dòng.
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 16, paddingHorizontal: 24, paddingBottom: 16 },
  headNarrow: { flexDirection: 'column', alignItems: 'center', gap: 8 },
  info: { flex: 1, minWidth: 280, gap: 4, paddingBottom: 4 },
  name: { fontSize: 32, fontWeight: '700', color: colors.text, letterSpacing: -0.5 },
  sub: { fontSize: 15, color: colors.muted },
  bio: { fontSize: 15, color: colors.text, lineHeight: 20 },
  action: { alignSelf: 'flex-end', marginLeft: 'auto', paddingBottom: 4, zIndex: 3 },
  divider: { height: 1, backgroundColor: colors.hoverOnBg, marginHorizontal: 8 },
});
