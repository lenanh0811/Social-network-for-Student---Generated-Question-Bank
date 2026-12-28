import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/text';
import { Avatar } from '@/components/avatar';
import { hoverBg, smooth, hoverFill } from '@/components/interaction';
import type { PhotoKind } from '@/modules/auth-user/components/use-profile-photo';
import { TabBar } from '@/components/tab-bar';
import { colors, coverGradient, font, glass, radius } from '@/theme';

/** Bề rộng nội dung trang cá nhân (đầu trang và phần thân bên dưới thẳng mép nhau). */
export const PROFILE_W = 1100;

/**
 * Đầu trang cá nhân kiểu Facebook: dải trắng trải hết chiều ngang (truyền vào `<Screen hero>`),
 * bên trong là ảnh bìa bo góc dưới, ảnh đại diện lớn đè lên bìa, tên + số liệu, nút hành động bên phải và thanh tab.
 * Dùng cho cả hồ sơ của tôi lẫn của người khác để hai trang giống hệt nhau.
 */
export function ProfileHero<T extends string>({ name, avatarUrl, coverUrl, frameUrl, subtitle, meta, bio, badge, action, tabs, tab, setTab, photo }: {
  name: string; avatarUrl?: string; coverUrl?: string; subtitle?: string;
  /** Khung trang trí avatar đang đeo (cửa hàng vật phẩm). */
  frameUrl?: string;
  /** Dòng số liệu dưới tên, vd "12 bạn bè · 30 người theo dõi". */
  meta?: ReactNode;
  bio?: string; badge?: ReactNode; action?: ReactNode;
  tabs: readonly (readonly [T, string])[]; tab: T; setTab: (t: T) => void;
  /** Chỉ trang của tôi: nút đổi ảnh bìa / ảnh đại diện. */
  photo?: { busy: PhotoKind | null; onChange: (kind: PhotoKind) => void };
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
            : <LinearGradient colors={coverGradient} locations={[0, 0.7, 1]} style={StyleSheet.absoluteFill} />}
          {photo ? (
            <Pressable
              onPress={() => photo.onChange('cover')} disabled={!!photo.busy} accessibilityRole="button"
              style={(st) => [s.coverBtn, smooth, hoverBg(st, { base: colors.card })]}
            >
              {photo.busy === 'cover' ? <ActivityIndicator size="small" color={colors.text} /> : <Ionicons name="camera" size={18} color={colors.text} />}
              {narrow ? null : <Text style={s.coverBtnText}>{photo.busy === 'cover' ? 'Đang tải ảnh…' : coverUrl ? 'Chỉnh sửa ảnh bìa' : 'Thêm ảnh bìa'}</Text>}
            </Pressable>
          ) : null}
        </View>
        <View style={[s.head, narrow && s.headNarrow]}>
          <View style={{ marginTop: narrow ? -size / 2 - 4 : -size / 2 + 8 }}>
            <Avatar name={name} uri={avatarUrl} size={size} ring={4} />
            {frameUrl ? (
              <Image source={{ uri: frameUrl }} pointerEvents="none" resizeMode="contain" accessibilityIgnoresInvertColors
                style={{ position: 'absolute', left: -size * 0.1, top: -size * 0.1, width: size * 1.2 + 8, height: size * 1.2 + 8 }} />
            ) : null}
            {photo?.busy === 'avatar' ? <View style={[s.avatarBusy, { borderRadius: size / 2 + 4 }]}><ActivityIndicator color={colors.onPrimary} /></View> : null}
            {photo ? (
              <Pressable
                onPress={() => photo.onChange('avatar')} disabled={!!photo.busy} accessibilityRole="button" accessibilityLabel="Đổi ảnh đại diện"
                style={(st) => [s.avatarBtn, smooth, hoverFill(st, colors.secondary)]}
              >
                <Ionicons name="camera" size={20} color={colors.text} />
              </Pressable>
            ) : null}
          </View>
          <View style={[s.info, narrow ? { alignItems: 'center' } : { paddingTop: 20 }]}>
            <Text style={[s.name, narrow && { textAlign: 'center', fontSize: font.xxl }]}>{name}</Text>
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
  band: { backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: glass.border, ...glass.shadow, zIndex: 2 },
  inner: { width: '100%', maxWidth: PROFILE_W, alignSelf: 'center', paddingHorizontal: 16 },
  cover: { borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.secondary },
  // Ảnh đại diện đè lên ảnh bìa; tên bắt đầu ngay dưới bìa; nút hành động bám đáy bên phải, hết chỗ thì xuống dòng.
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 16, paddingHorizontal: 24, paddingBottom: 16, zIndex: 1 }, // menu "…" phải nằm trên hàng tab
  headNarrow: { flexDirection: 'column', alignItems: 'center', gap: 8 },
  info: { flex: 1, minWidth: 280, gap: 4, paddingBottom: 4 },
  name: { fontSize: font.display, fontWeight: '700', color: colors.text, letterSpacing: -0.5 },
  sub: { fontSize: font.md, color: colors.muted },
  bio: { fontSize: font.md, color: colors.text, lineHeight: 20 },
  action: { alignSelf: 'flex-end', marginLeft: 'auto', paddingBottom: 4, zIndex: 3 },
  coverBtn: {
    position: 'absolute', right: 16, bottom: 16, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, height: 36, borderRadius: radius.pill,
    shadowColor: colors.shadow, shadowOpacity: 0.15, shadowRadius: 4, shadowOffset: { width: 0, height: 1 },
  },
  coverBtnText: { fontSize: font.md, fontWeight: '600', color: colors.text },
  avatarBtn: { position: 'absolute', right: 6, bottom: 10, width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.card },
  avatarBusy: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.scrimDark, alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1, backgroundColor: colors.hoverOnBg, marginHorizontal: 8 },
});
