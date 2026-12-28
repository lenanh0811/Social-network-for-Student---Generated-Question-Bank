import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/text';
import { hoverBg, smooth } from '@/components/interaction';
import { WIDE_BREAKPOINT } from '@/components/sections';
import { socialApi } from '@/modules/social-score/api/social-api';
import type { saved_searches, search_results } from '@/modules/social-score/api/types';
import { Avatar } from '@/modules/social-score/components/avatar';
import { colors, font, radius } from '@/theme';

/** Swagger: POST /search/saved nhận từ khoá 2–200 ký tự. */
const canRecord = (q: string) => q.trim().length >= 2 && q.trim().length <= 200;
const record = (q: string) => { if (canRecord(q)) socialApi.recordSavedSearch(q).catch(() => undefined); };

/** Mở trang kết quả tìm kiếm (và lưu vào lịch sử). `type` chọn sẵn một tab. */
export function openSearch(q: string, type?: string) {
  const query = q.trim();
  if (!query) return;
  record(query);
  router.push(`/search?q=${encodeURIComponent(query)}${type ? `&type=${type}` : ''}` as never);
}

/**
 * Ô "Tìm kiếm trên QuizHub" trên navbar, kiểu Facebook:
 * - Bấm vào (chưa gõ): tìm kiếm gần đây (xoá được từng mục) + từ khoá thịnh hành (GET /search/saved).
 * - Đang gõ: gợi ý nhanh mọi người và môn học (GET /search, không lưu lịch sử), dòng cuối "Tìm kiếm …".
 * - Enter / chọn một kết quả: lưu lịch sử (POST /search/saved) rồi mở trang tương ứng.
 */
export function SearchBox() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState<saved_searches | null>(null);
  const [live, setLive] = useState<search_results | null>(null);
  const [loading, setLoading] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const { width } = useWindowDimensions();
  const term = q.trim();

  // Gợi ý khi đang gõ: chờ người dùng ngừng gõ 300ms rồi mới gọi API.
  useEffect(() => {
    if (!open || !term) return;
    let alive = true;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const [users, subjects] = await Promise.all([socialApi.search(term, 'USER', undefined, 5), socialApi.search(term, 'SUBJECT', undefined, 3)]);
        if (alive) setLive({ ...users, subjects: subjects.subjects });
      } catch {
        if (alive) setLive(null);
      } finally {
        if (alive) setLoading(false);
      }
    }, 300);
    return () => { alive = false; clearTimeout(t); };
  }, [term, open]);

  const focus = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
    socialApi.getSavedSearches().then(setSaved).catch(() => setSaved({ recent: [], trending: [] }));
  };
  // Đóng sau một nhịp để kịp nhận cú bấm vào bảng gợi ý (ô nhập mất focus trước khi cú bấm hoàn tất).
  const blur = () => { closeTimer.current = setTimeout(() => setOpen(false), 200); };
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const done = () => { setOpen(false); setQ(''); setLive(null); };
  const submit = (value = term) => { if (!value.trim()) return; openSearch(value); done(); };
  const remove = (id: string) => {
    // Bấm nút xoá làm ô nhập mất focus: giữ bảng gợi ý mở và đưa con trỏ về ô nhập.
    clearTimeout(closeTimer.current);
    input.current?.focus();
    setSaved((s) => (s ? { ...s, recent: s.recent.filter((r) => r.id !== id) } : s));
    socialApi.deleteSavedSearch(id).catch(() => undefined);
  };

  return (
    <View style={{ flex: 1, minWidth: 0 }}>
      <View style={s.field}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          ref={input} value={q} onChangeText={setQ} onFocus={focus} onBlur={blur} onSubmitEditing={() => submit()} returnKeyType="search"
          onKeyPress={(e) => { if ((e.nativeEvent as { key?: string }).key === 'Escape') setOpen(false); }}
          placeholder={width < WIDE_BREAKPOINT ? 'Tìm kiếm' : 'Tìm kiếm trên QuizHub'} placeholderTextColor={colors.muted} accessibilityLabel="Tìm kiếm trên QuizHub"
          style={[s.input, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
        />
        {q ? <Ionicons name="close-circle" size={18} color={colors.muted} onPress={() => { setQ(''); setLive(null); }} accessibilityLabel="Xoá từ khoá" /> : null}
      </View>

      {open ? (
        <View style={[s.panel, { width: Math.min(360, width - 16) }]} accessibilityRole="menu">
          {term ? (
            <>
              {loading && !live ? <ActivityIndicator color={colors.primary} style={{ margin: 12 }} /> : null}
              {live?.users.map((u) => (
                <Row key={`u${u.id}`} onPress={() => { record(term); done(); router.push(`/users/${u.id}` as never); }}>
                  <Avatar user={u} size={36} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.title} numberOfLines={1}>{u.name}</Text>
                    {u.code || u.faculty ? <Text style={s.sub} numberOfLines={1}>{[u.code, u.faculty].filter(Boolean).join(' · ')}</Text> : null}
                  </View>
                </Row>
              ))}
              {live?.subjects.map((sj) => (
                <Row key={`s${sj.id}`} onPress={() => { openSearch(sj.name, 'QUESTION'); done(); }}>
                  <View style={s.iconCircle}><Ionicons name="book" size={18} color={colors.primary} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.title} numberOfLines={1}>{sj.name}</Text>
                    <Text style={s.sub}>Môn học{sj.code ? ` · ${sj.code}` : ''}</Text>
                  </View>
                </Row>
              ))}
              <Row onPress={() => submit()}>
                <View style={[s.iconCircle, { backgroundColor: colors.primary }]}><Ionicons name="search" size={18} color={colors.onPrimary} /></View>
                <Text style={[s.title, { flex: 1, color: colors.primary }]} numberOfLines={1}>Tìm kiếm “{term}”</Text>
              </Row>
            </>
          ) : (
            <>
              <Text style={s.heading}>Tìm kiếm gần đây</Text>
              {!saved ? <ActivityIndicator color={colors.primary} style={{ margin: 12 }} /> : null}
              {saved && !saved.recent.length ? <Text style={s.empty}>Chưa có tìm kiếm nào gần đây.</Text> : null}
              {saved?.recent.slice(0, 8).map((r) => (
                <Row key={r.id} onPress={() => submit(r.query)}>
                  <View style={s.iconCircle}><Ionicons name="time-outline" size={18} color={colors.muted} /></View>
                  <Text style={[s.title, { flex: 1, fontWeight: '400' }]} numberOfLines={1}>{r.query}</Text>
                  <Pressable onPress={() => remove(r.id)} accessibilityRole="button" accessibilityLabel={`Xoá "${r.query}" khỏi lịch sử`} hitSlop={6}
                    style={(st) => [s.remove, smooth, hoverBg(st)]}>
                    <Ionicons name="close" size={18} color={colors.muted} />
                  </Pressable>
                </Row>
              ))}
              {saved?.trending.length ? (
                <>
                  <Text style={[s.heading, { marginTop: 8 }]}>Thịnh hành</Text>
                  <View style={s.chips}>
                    {saved.trending.map((t) => (
                      <Pressable key={t} onPress={() => submit(t)} accessibilityRole="button" style={(st) => [s.chip, smooth, hoverBg(st, { onBg: true, base: colors.bg })]}>
                        <Ionicons name="trending-up" size={14} color={colors.primary} />
                        <Text style={s.chipText} numberOfLines={1}>{t}</Text>
                      </Pressable>
                    ))}
                  </View>
                </>
              ) : null}
            </>
          )}
        </View>
      ) : null}
    </View>
  );
}

function Row({ onPress, children }: { onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="menuitem" style={(st) => [s.row, smooth, hoverBg(st)]}>
      {children}
    </Pressable>
  );
}

const s = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.bg },
  input: { flex: 1, fontSize: font.md, color: colors.text, padding: 0, minWidth: 0 },
  panel: {
    position: 'absolute', top: 46, left: -52, backgroundColor: colors.card, borderRadius: radius.lg, padding: 8, zIndex: 50,
    shadowColor: colors.shadow, shadowOpacity: 0.2, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 10,
  },
  heading: { fontSize: font.lg, fontWeight: '700', color: colors.text, paddingHorizontal: 8, paddingVertical: 6 },
  empty: { color: colors.muted, fontSize: font.md, paddingHorizontal: 8, paddingBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: radius.md },
  title: { fontSize: font.md, fontWeight: '600', color: colors.text },
  sub: { fontSize: font.xs, color: colors.muted },
  iconCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' },
  remove: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 8, paddingBottom: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill, maxWidth: '100%' },
  chipText: { fontSize: font.md, fontWeight: '600', color: colors.text },
});
