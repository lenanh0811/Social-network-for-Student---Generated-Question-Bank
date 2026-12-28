import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Platform, TextInput, View } from 'react-native';
import { Text } from '@/components/text';
import { listSubjects } from '@/modules/exam-bank/api/client';
import { listPracticeCatalog, type PracticeSet } from '@/modules/exam-bank/api/extra';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Loading } from '@/components/loading';
import { Chip } from '@/components/chip';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { BandCard, CardGrid, cardText, PanelItem, PanelSection, PanelTitle, SectionHead, SidePanelLayout } from '@/components/side-panel-layout';
import { useLoad } from '@/hooks/use-load';
import { colors, font, radius } from '@/theme';
import { hueOf } from '@/utils/hue';
import { go } from '@/utils/navigation';
import { timeAgo } from '@/utils/time-ago';

/**
 * Kho luyện tập (GET /sessions/practice-catalog): các bộ câu hỏi đã chốt, lọc theo môn và tìm theo tiêu đề / mã phiên.
 * Cùng bố cục với Bạn bè / Đóng góp / Trò chơi (SidePanelLayout).
 */
export default function PracticeCatalog() {
  const subjects = useLoad(listSubjects);
  const [subjectId, setSubjectId] = useState<string>();
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const [items, setItems] = useState<PracticeSet[]>([]);
  const [after, setAfter] = useState<string>();
  const [more, setMore] = useState(false);

  // Tự tìm khi người dùng ngừng gõ 400ms.
  useEffect(() => {
    const t = setTimeout(() => setTerm(q.trim()), 400);
    return () => clearTimeout(t);
  }, [q]);

  const { data, loading, error, reload } = useLoad(async () => {
    const page = await listPracticeCatalog({ subjectId, q: term });
    setItems(page.items);
    setAfter(page.after);
    return page;
  }, [subjectId, term]);

  const loadMore = async () => {
    setMore(true);
    try {
      const page = await listPracticeCatalog({ subjectId, q: term, after });
      setItems((cur) => [...cur, ...page.items.filter((x) => !cur.some((c) => c.sessionId === x.sessionId))]);
      setAfter(page.after);
    } finally { setMore(false); }
  };

  const current = subjects.data?.find((s) => s.id === subjectId);
  const search = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.bg }}>
      <Ionicons name="search" size={18} color={colors.muted} />
      <TextInput
        value={q} onChangeText={setQ} placeholder="Tìm theo tên bộ câu hỏi hoặc mã phiên" placeholderTextColor={colors.muted}
        accessibilityLabel="Tìm bộ câu hỏi" returnKeyType="search" onSubmitEditing={() => setTerm(q.trim())}
        style={[{ flex: 1, fontSize: font.md, color: colors.text, padding: 0, minWidth: 0 }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
      />
      {q ? <Ionicons name="close-circle" size={18} color={colors.muted} onPress={() => setQ('')} accessibilityLabel="Xoá từ khoá" /> : null}
    </View>
  );

  const panel = (
    <>
      <PanelTitle>Kho luyện tập</PanelTitle>
      {search}
      <PanelSection>Môn học</PanelSection>
      <PanelItem icon="library" label="Tất cả môn" active={!subjectId} onPress={() => setSubjectId(undefined)} />
      {subjects.data?.map((s) => {
        const hue = hueOf(s.code || s.name);
        return <PanelItem key={s.id} icon="book" label={s.name} hint={s.code} iconBg={hue.bg} iconColor={hue.fg} active={subjectId === s.id} onPress={() => setSubjectId(s.id)} />;
      })}
    </>
  );
  const compact = (
    <View style={{ gap: 12 }}>
      <PanelTitle>Kho luyện tập</PanelTitle>
      {search}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <Chip label="Tất cả" active={!subjectId} onPress={() => setSubjectId(undefined)} />
        {subjects.data?.map((s) => <Chip key={s.id} label={s.code || s.name} active={subjectId === s.id} onPress={() => setSubjectId(s.id)} />)}
      </View>
    </View>
  );

  return (
    <SidePanelLayout panel={panel} compact={compact} onRefresh={reload} refreshing={loading && !!data}>
      <SectionHead title={term ? `Kết quả cho “${term}”` : current ? current.name : 'Tất cả bộ câu hỏi'} count={data ? `${items.length}${data.hasNext ? '+' : ''} bộ` : undefined} />
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {loading && !items.length ? <Loading /> : null}
      {!loading && !error && !items.length ? (
        <Card><Empty icon="library-outline" text={term ? `Không có bộ câu hỏi nào khớp “${term}”. Thử từ khoá khác hoặc chọn “Tất cả môn”.` : 'Môn này chưa có bộ câu hỏi nào được chốt để luyện tập.'} /></Card>
      ) : null}
      <CardGrid items={items} render={(s, w) => <SetCard key={s.sessionId} s={s} width={w} />} />
      {after && data?.hasNext ? <View style={{ alignItems: 'center' }}><Button variant="outline" title="Xem thêm bộ câu hỏi" loading={more} onPress={loadMore} /></View> : null}
    </SidePanelLayout>
  );
}

/** Một bộ câu hỏi: dải màu môn học (mã môn in to) + tiêu đề + số câu + nút luyện tập. */
function SetCard({ s, width }: { s: PracticeSet; width: number }) {
  const open = () => go(`/exam-bank/session/${s.sessionId}`);
  const social = [s.reactCount ? `${s.reactCount} cảm xúc` : '', s.commentCount ? `${s.commentCount} bình luận` : ''].filter(Boolean).join(' · ');
  return (
    <BandCard
      width={width} hue={hueOf(s.subjectCode || s.subjectName)} bandTitle={s.subjectCode || 'Bộ câu hỏi'} bandSub={s.subjectName}
      onPress={open} label={`${s.title}, ${s.questionCount} câu hỏi${s.code ? `, mã ${s.code}` : ''}`}
      footer={<Button title="Luyện tập" icon="play" onPress={open} />}
    >
      {(hovered) => (
        <>
          <Text style={[cardText.title, hovered && { textDecorationLine: 'underline' }]} numberOfLines={2}>{s.title}</Text>
          {s.content ? <Text style={cardText.content} numberOfLines={2}>{s.content}</Text> : null}
          <Text style={cardText.meta}>{s.questionCount} câu hỏi{s.createdAt ? ` · ${timeAgo(s.createdAt)}` : ''}</Text>
          {social ? <Text style={cardText.meta}>{social}</Text> : null}
        </>
      )}
    </BandCard>
  );
}
