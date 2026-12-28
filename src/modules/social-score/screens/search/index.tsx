import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ErrorBox } from '@/components/error-box';
import { Loading } from '@/components/loading';
import { Empty } from '@/components/empty';
import { type Interaction } from '@/components/interaction';
import { Screen } from '@/components/screen';
import { TabBar } from '@/components/tab-bar';
import { useAuth } from '@/context/auth';
import { sendFriendRequest } from '@/modules/relationship-privacy/api/client';
import type { FriendState } from '@/modules/relationship-privacy/api/types';
import { socialApi } from '@/modules/social-score/api/social-api';
import type { post, search_question, search_results, search_session, search_subject, search_type, social_user } from '@/modules/social-score/api/types';
import { Avatar } from '@/modules/social-score/components/avatar';
import { PostCard } from '@/modules/social-score/components/post-card';
import { openSearch } from '@/modules/social-score/components/search-box';
import { colors, font, radius } from '@/theme';
import { go } from '@/utils/navigation';

const ROLE = { student: 'Sinh viên', lecturer: 'Giảng viên', admin: 'Quản trị viên' } as const;
const DIFFICULTY: Record<string, { label: string; fg: string; bg: string }> = {
  EASY: { label: 'Dễ', fg: colors.success, bg: colors.successSoft },
  MEDIUM: { label: 'Trung bình', fg: colors.warning, bg: colors.warningSoft },
  HARD: { label: 'Khó', fg: colors.danger, bg: colors.dangerSoft },
  UNCLASSIFIED: { label: 'Chưa phân loại', fg: colors.muted, bg: colors.secondary },
};
const STATUS: Record<string, { label: string; fg: string; bg: string }> = {
  PENDING: { label: 'Chờ duyệt', fg: colors.warning, bg: colors.warningSoft },
  REVIEWING: { label: 'Đang duyệt', fg: colors.primary, bg: colors.primarySoft },
  RESOLVED: { label: 'Đã xử lý', fg: colors.success, bg: colors.successSoft },
};

/** Các tab = các loại thực thể GET /search hỗ trợ (Swagger: ALL, POST, USER, QUESTION, SESSION, SUBJECT). */
const TABS: { value: search_type; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'POST', label: 'Bài viết' },
  { value: 'USER', label: 'Mọi người' },
  { value: 'QUESTION', label: 'Câu hỏi' },
  { value: 'SESSION', label: 'Phiên đóng góp' },
  { value: 'SUBJECT', label: 'Môn học' },
];
const EMPTY: search_results = { posts: [], users: [], questions: [], sessions: [], subjects: [], hasNext: false };
const merge = <T extends { id: string }>(a: T[], b: T[]) => [...new Map([...a, ...b].map((x) => [x.id, x])).values()];

/**
 * Kết quả tìm kiếm cho từ khoá `query`, chia tab theo loại; mỗi tab tải thêm theo con trỏ `after`.
 * Tab nằm trên URL (?type=…); route đặt `key` theo q + type nên đổi tab là một lần tải mới.
 */
export function SearchScreen({ query, initialType = 'ALL', onOpenPost }: {
  query: string; initialType?: search_type; onOpenPost: (post: post) => void;
}) {
  const type: search_type = TABS.some((t) => t.value === initialType) ? initialType : 'ALL';
  const [data, setData] = useState<search_results>(EMPTY);
  const [loading, setLoading] = useState(!!query);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (t: search_type, after?: string) => {
    const page = await socialApi.search(query, t, after, 20);
    setData((cur) => (after ? {
      posts: merge(cur.posts, page.posts), users: merge(cur.users, page.users), questions: merge(cur.questions, page.questions),
      sessions: merge(cur.sessions, page.sessions), subjects: merge(cur.subjects, page.subjects),
      totalHits: page.totalHits ?? cur.totalHits, after: page.after, hasNext: page.hasNext,
    } : page));
  }, [query]);

  useEffect(() => {
    if (!query) return;
    let alive = true;
    socialApi.search(query, type, undefined, 20)
      .then((page) => { if (alive) setData(page); })
      .catch((e) => { if (alive) setError(e instanceof Error ? e.message : 'Không thể tìm kiếm.'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [query, type]);

  const change = (t: search_type) => router.setParams({ type: t });
  const retry = () => {
    setError(null); setLoading(true);
    load(type).catch((e) => setError(e instanceof Error ? e.message : 'Không thể tìm kiếm.')).finally(() => setLoading(false));
  };
  const more = async () => {
    setLoadingMore(true);
    try { await load(type, data.after); } catch (e) { setError(e instanceof Error ? e.message : 'Không thể tải thêm.'); } finally { setLoadingMore(false); }
  };

  const total = data.posts.length + data.users.length + data.questions.length + data.sessions.length + data.subjects.length;
  const posts = data.posts.map((p) => (
    <PostCard key={p.id} post={p} onOpen={() => onOpenPost(p)}
      onUpdate={(next) => setData((d) => ({ ...d, posts: d.posts.map((x) => (x.id === next.id ? next : x)) }))}
      onDeleted={(id) => setData((d) => ({ ...d, posts: d.posts.filter((x) => x.id !== id) }))} />
  ));
  // Ở tab "Tất cả", mỗi nhóm chỉ hiện vài mục đầu kèm "Xem tất cả" để mở tab riêng.
  const cap = <T,>(list: T[], n: number) => (type === 'ALL' ? list.slice(0, n) : list);
  const seeAll = (t: search_type, count: number, n: number) => (type === 'ALL' && count > n ? <SeeAll onPress={() => change(t)} /> : null);

  return (
    <Screen>
      <Card style={{ padding: 0, gap: 0 }}>
        <View style={{ paddingHorizontal: 16, paddingTop: 14, gap: 2 }}>
          <Text style={st.heading} numberOfLines={2}>{query ? `Kết quả tìm kiếm cho “${query}”` : 'Tìm kiếm'}</Text>
          {query && !loading && data.totalHits !== undefined ? <Text style={st.muted}>Khoảng {data.totalHits} kết quả</Text> : null}
        </View>
        <TabBar value={type} options={TABS} onChange={change} />
      </Card>

      {!query ? <Card><Empty icon="search-outline" text="Nhập từ khoá vào ô tìm kiếm phía trên để tìm bài viết, mọi người, câu hỏi, phiên đóng góp và môn học." /></Card> : null}
      {loading ? <Loading /> : null}
      {error ? <ErrorBox message={error} onRetry={retry} /> : null}
      {query && !loading && !error && total === 0 ? (
        <Card><Empty icon="search-outline" text={`Không tìm thấy kết quả nào cho “${query}”. Hãy thử từ khoá khác hoặc chọn tab khác.`} /></Card>
      ) : null}

      {!loading && data.users.length ? (
        <Section title="Mọi người" action={seeAll('USER', data.users.length, 5)}>
          {cap(data.users, 5).map((u) => <PersonResult key={u.id} person={u} />)}
        </Section>
      ) : null}
      {!loading && data.subjects.length ? (
        <Section title="Môn học" action={seeAll('SUBJECT', data.subjects.length, 4)}>
          {cap(data.subjects, 4).map((s) => <SubjectResult key={s.id} subject={s} />)}
        </Section>
      ) : null}
      {!loading && data.questions.length ? (
        <Section title="Câu hỏi" action={seeAll('QUESTION', data.questions.length, 3)}>
          {cap(data.questions, 3).map((q) => <QuestionResult key={q.id} q={q} />)}
        </Section>
      ) : null}
      {!loading && data.sessions.length ? (
        <Section title="Phiên đóng góp" action={seeAll('SESSION', data.sessions.length, 3)}>
          {cap(data.sessions, 3).map((x) => <SessionResult key={x.id} s={x} />)}
        </Section>
      ) : null}
      {!loading && data.posts.length ? (
        <>
          <View style={st.sectionHead}><Text style={st.sectionTitle}>Bài viết</Text>{seeAll('POST', data.posts.length, 3)}</View>
          {cap(posts, 3)}
        </>
      ) : null}

      {!loading && data.hasNext && type !== 'ALL' ? (
        <View style={{ alignItems: 'center' }}>
          <Button small variant="outline" title={loadingMore ? 'Đang tải…' : 'Xem thêm kết quả'} onPress={more} loading={loadingMore} />
        </View>
      ) : null}
    </Screen>
  );
}

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Card style={{ gap: 4 }}>
      <View style={st.sectionHead}><Text style={st.sectionTitle}>{title}</Text>{action}</View>
      {children}
    </Card>
  );
}

function SeeAll({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" hitSlop={8}>
      {(s) => <Text style={[st.link, (s as Interaction).hovered && { textDecorationLine: 'underline' }]}>Xem tất cả</Text>}
    </Pressable>
  );
}

/** Dòng kết quả bấm được, đổi nền khi rê chuột. */
function ResultRow({ onPress, children }: { onPress?: () => void; children: ReactNode }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'link' : undefined}
      style={(s) => {
        const { hovered, pressed } = s as Interaction;
        return [st.row, { backgroundColor: onPress && (pressed || hovered) ? colors.hover : 'transparent' }];
      }}>
      {children}
    </Pressable>
  );
}

/** Một người: bấm để xem hồ sơ, có nút Kết bạn (chỉ với người cùng vai trò). */
function PersonResult({ person }: { person: social_user }) {
  const { user } = useAuth();
  const [state, setState] = useState<FriendState>('none');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const canFriend = person.id !== user.id && (!person.role || person.role === user.role);
  const add = async () => {
    setBusy(true); setError(undefined);
    try { setState(await sendFriendRequest(person.id)); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  const sub = [person.role ? ROLE[person.role] : undefined, person.code, person.faculty, person.major].filter(Boolean).join(' · ');
  return (
    <View>
      <ResultRow onPress={() => go(`/users/${person.id}`)}>
        <Avatar user={person} size={56} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={st.title} numberOfLines={1}>{person.name}</Text>
          {sub ? <Text style={st.muted} numberOfLines={1}>{sub}</Text> : null}
          {person.followers ? <Text style={st.muted}>{person.followers} người theo dõi</Text> : null}
        </View>
        {canFriend ? (
          state === 'none'
            ? <Button small icon="person-add" title="Thêm bạn bè" onPress={add} loading={busy} />
            : <Button small variant="outline" title={state === 'friends' ? 'Bạn bè' : 'Đã gửi lời mời'} onPress={() => go(`/users/${person.id}`)} />
        ) : null}
      </ResultRow>
      {error ? <Text style={{ color: colors.danger, fontSize: font.xs, marginLeft: 76 }}>{error}</Text> : null}
    </View>
  );
}

/** Môn học: bấm để tìm các câu hỏi của môn này. */
function SubjectResult({ subject }: { subject: search_subject }) {
  return (
    <ResultRow onPress={() => openSearch(subject.name, 'QUESTION')}>
      <View style={st.iconBox}><Ionicons name="book" size={24} color={colors.primary} /></View>
      <View style={{ flex: 1 }}>
        <Text style={st.title} numberOfLines={1}>{subject.name}</Text>
        <Text style={st.muted}>{subject.code ? `Mã môn ${subject.code} · ` : ''}Xem câu hỏi của môn này</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.muted} />
    </ResultRow>
  );
}

/** Câu hỏi: bấm để luyện tập trong phiên chứa câu hỏi (trang chi tiết câu hỏi cần dữ liệu của phiên). */
function QuestionResult({ q }: { q: search_question }) {
  const d = q.difficulty ? DIFFICULTY[q.difficulty] : undefined;
  return (
    <ResultRow onPress={q.sessionId && !q.confirmedError ? () => go(`/exam-bank/session/${q.sessionId}`) : undefined}>
      <View style={st.iconBox}><Ionicons name="help-circle" size={24} color={colors.primary} /></View>
      <View style={{ flex: 1, gap: 4 }}>
        <View style={st.badges}>
          {q.code ? <Badge label={q.code} fg={colors.text} bg={colors.secondary} /> : null}
          {d ? <Badge label={d.label} fg={d.fg} bg={d.bg} /> : null}
          {q.confirmedError ? <Badge label="Đã thu hồi do sai sót" fg={colors.danger} bg={colors.dangerSoft} /> : null}
        </View>
        <Text style={st.text} numberOfLines={3}>{q.content}</Text>
        <Text style={st.muted} numberOfLines={1}>
          {[q.subjectName, q.topicName].filter(Boolean).join(' · ')}
          {q.avgRating ? ` · ★ ${q.avgRating.toFixed(1)}${q.ratingCount ? ` (${q.ratingCount})` : ''}` : ''}
          {q.sessionId && !q.confirmedError ? ' · Bấm để luyện tập' : ''}
        </Text>
      </View>
    </ResultRow>
  );
}

/** Phiên đóng góp: phiên đã chốt thì mở trang luyện tập các câu hỏi trong phiên. */
function SessionResult({ s }: { s: search_session }) {
  const status = s.status ? STATUS[s.status] : undefined;
  const practicable = s.status === 'RESOLVED';
  return (
    <ResultRow onPress={practicable ? () => go(`/exam-bank/session/${s.id}`) : undefined}>
      <View style={st.iconBox}><Ionicons name="albums" size={24} color={colors.primary} /></View>
      <View style={{ flex: 1, gap: 4 }}>
        <View style={st.badges}>
          {s.code ? <Badge label={s.code} fg={colors.text} bg={colors.secondary} /> : null}
          {status ? <Badge label={status.label} fg={status.fg} bg={status.bg} /> : null}
        </View>
        <Text style={st.title} numberOfLines={2}>{s.title}</Text>
        <Text style={st.muted} numberOfLines={1}>
          {[s.subjectName, s.questionCount !== undefined ? `${s.questionCount} câu hỏi` : undefined].filter(Boolean).join(' · ')}
          {practicable ? ' · Bấm để luyện tập' : ''}
        </Text>
      </View>
    </ResultRow>
  );
}

const st = StyleSheet.create({
  heading: { fontSize: font.xl, fontWeight: '700', color: colors.text },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 },
  sectionTitle: { fontSize: font.xl, fontWeight: '700', color: colors.text },
  link: { fontSize: font.md, color: colors.primary },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: radius.lg },
  iconBox: { width: 48, height: 48, borderRadius: radius.lg, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: font.lg, fontWeight: '600', color: colors.text },
  text: { fontSize: font.md, color: colors.text, lineHeight: 20 },
  muted: { fontSize: font.sm, color: colors.muted },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
