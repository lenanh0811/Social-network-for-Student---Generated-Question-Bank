import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Text } from '@/components/text';
import { listMySubmissions } from '@/modules/exam-bank/api/client';
import type { Session } from '@/modules/exam-bank/api/types';
import { questionCountOf } from '@/modules/exam-bank/api/types';
import { StatusBadge } from '@/modules/exam-bank/components/badges';
import { ContributePanel, FILTERS, newSubmission, type Filter } from '@/modules/exam-bank/components/contribute-panel';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Loading } from '@/components/loading';
import { Chip } from '@/components/chip';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { BandCard, CardGrid, cardText, PanelTitle, SectionHead, SidePanelLayout } from '@/components/side-panel-layout';
import { useLoad } from '@/hooks/use-load';
import { hueOf } from '@/utils/hue';
import { go } from '@/utils/navigation';
import { timeAgo } from '@/utils/time-ago';

/** Đóng góp câu hỏi: các phiên tôi đã gửi (API 12), lọc theo trạng thái. Nút "Đề xuất câu hỏi" mở form (API 11). */
export default function MySubmissions() {
  const { data, loading, error, reload } = useLoad(() => listMySubmissions());
  // Bộ lọc nằm trên đường dẫn để cột trái ở trang Đề xuất / Chi tiết phiên mở đúng mục.
  const params = useLocalSearchParams<{ filter?: string }>();
  const filter = FILTERS.find((x) => x.v === params.filter)?.v ?? 'all';
  const setFilter = (v: Filter) => router.setParams({ filter: v });
  const count = (v: Filter) => (v === 'all' ? data?.length : data?.filter((s) => s.status === v).length);
  const list = data?.filter((s) => filter === 'all' || s.status === filter) ?? [];
  const f = FILTERS.find((x) => x.v === filter)!;

  const compact = (
    <View style={{ gap: 12 }}>
      <PanelTitle>Đóng góp câu hỏi</PanelTitle>
      <Button title="Đề xuất câu hỏi" icon="add" onPress={newSubmission} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {FILTERS.map((x) => <Chip key={x.v} label={`${x.v === 'all' ? 'Tất cả' : x.l}${count(x.v) !== undefined ? ` · ${count(x.v)}` : ''}`} active={filter === x.v} onPress={() => setFilter(x.v)} />)}
      </View>
    </View>
  );

  return (
    <SidePanelLayout panel={<ContributePanel sessions={data} filter={filter} onFilter={setFilter} />} compact={compact} onRefresh={reload} refreshing={loading && !!data}>
      <SectionHead title={f.l} count={data ? `${list.length} phiên` : undefined} />
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {loading && !data ? <Loading /> : null}
      {data && !list.length ? (
        <Card>
          <Empty icon="document-text-outline" text={`${f.empty}${filter === 'all' ? ' Đề xuất bộ câu hỏi đầu tiên để góp vào ngân hàng đề của lớp.' : ''}`}
            action={filter === 'all' ? <Button title="Đề xuất câu hỏi" icon="add" onPress={newSubmission} /> : undefined} />
        </Card>
      ) : null}
      <CardGrid items={list} render={(s, w) => <SubmissionCard key={s.id} s={s} width={w} />} />
    </SidePanelLayout>
  );
}

/** Một phiên đã gửi: dải màu theo môn (trạng thái ở góc), tiêu đề, số câu, lớp, thời gian. */
function SubmissionCard({ s, width }: { s: Session; width: number }) {
  const open = () => go(`/exam-bank/submission/${s.id}`);
  return (
    <BandCard
      width={width} hue={hueOf(s.subject)} bandTitle={s.subject || 'Môn học'} bandSub={s.className}
      bandRight={<StatusBadge status={s.status} />}
      onPress={open} label={`${s.title}, ${questionCountOf(s)} câu hỏi`}
      footer={<Button variant="outline" title="Xem phiên" onPress={open} />}
    >
      {(hovered) => (
        <>
          <Text style={[cardText.title, hovered && { textDecorationLine: 'underline' }]} numberOfLines={2}>{s.title}</Text>
          {s.content ? <Text style={cardText.content} numberOfLines={2}>{s.content}</Text> : null}
          <Text style={cardText.meta}>
            {questionCountOf(s)} câu hỏi{s.approvedQuestionCount != null ? ` · ${s.approvedQuestionCount} được duyệt` : ''} · {timeAgo(s.createdAt)}
          </Text>
        </>
      )}
    </BandCard>
  );
}
