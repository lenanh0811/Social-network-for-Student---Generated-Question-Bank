import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { listMySubmissions } from '@/modules/exam-bank/api/client';
import type { Session, SessionStatus } from '@/modules/exam-bank/api/types';
import { questionCountOf } from '@/modules/exam-bank/api/types';
import { StatusBadge } from '@/modules/exam-bank/components/badges';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { BandCard, CardGrid, cardText, PanelItem, PanelSection, PanelTitle, SectionHead, SidePanelLayout } from '@/components/side-panel-layout';
import { useLoad } from '@/hooks/use-load';
import { colors } from '@/theme';
import type { IconName } from '@/types';
import { hueOf } from '@/utils/hue';
import { go } from '@/utils/navigation';
import { timeAgo } from '@/utils/time-ago';

type Filter = SessionStatus | 'all';
const FILTERS: { v: Filter; l: string; icon: IconName; empty: string }[] = [
  { v: 'all', l: 'Tất cả phiên gửi', icon: 'albums', empty: 'Bạn chưa gửi phiên câu hỏi nào.' },
  { v: 'pending', l: 'Chờ duyệt', icon: 'time', empty: 'Không có phiên nào đang chờ giảng viên duyệt.' },
  { v: 'reviewing', l: 'Đang duyệt', icon: 'eye', empty: 'Không có phiên nào đang được duyệt.' },
  { v: 'resolved', l: 'Đã xử lý', icon: 'checkmark-done', empty: 'Chưa có phiên nào được xử lý xong.' },
];
const STEPS: [IconName, string, string][] = [
  ['create', 'Soạn câu hỏi', 'Viết câu trắc nghiệm, chọn đáp án đúng, khai báo nguồn.'],
  ['paper-plane', 'Gửi duyệt', 'Mỗi lần gửi là một phiên gồm nhiều câu hỏi.'],
  ['shield-checkmark', 'Giảng viên duyệt', 'Câu được chọn vào ngân hàng đề và tính điểm cho bạn.'],
];
const TIPS = ['Đề rõ ràng, chỉ một đáp án đúng.', 'Đáp án gây nhiễu hợp lý, độ dài tương đương.', 'Có giải thích vì sao đáp án đúng.', 'Khai báo trung thực câu tự làm hay do AI tạo.'];

const newSubmission = () => go('/exam-bank/submission/form');

/** Đóng góp câu hỏi: các phiên tôi đã gửi (API 12), lọc theo trạng thái. Nút "Đề xuất câu hỏi" mở form (API 11). */
export default function MySubmissions() {
  const { data, loading, error, reload } = useLoad(() => listMySubmissions());
  const [filter, setFilter] = useState<Filter>('all');
  const count = (v: Filter) => (v === 'all' ? data?.length : data?.filter((s) => s.status === v).length);
  const list = data?.filter((s) => filter === 'all' || s.status === filter) ?? [];
  const f = FILTERS.find((x) => x.v === filter)!;

  const panel = (
    <>
      <PanelTitle>Đóng góp câu hỏi</PanelTitle>
      <Button title="Đề xuất câu hỏi" icon="add" onPress={newSubmission} />
      <PanelSection>Phiên của tôi</PanelSection>
      {FILTERS.map((x) => <PanelItem key={x.v} icon={x.icon} label={x.l} count={count(x.v)} active={filter === x.v} onPress={() => setFilter(x.v)} />)}
      <PanelSection>Quy trình đóng góp</PanelSection>
      {STEPS.map(([icon, title, desc], i) => (
        <View key={title} style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 8, alignItems: 'flex-start' }}>
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={icon} size={16} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '600', color: colors.text }}>{i + 1}. {title}</Text>
            <Text style={cardText.meta}>{desc}</Text>
          </View>
        </View>
      ))}
      <PanelSection>Mẹo để câu hỏi được chọn</PanelSection>
      <View style={{ gap: 4, paddingHorizontal: 8 }}>
        {TIPS.map((t) => (
          <View key={t} style={{ flexDirection: 'row', gap: 8 }}>
            <Ionicons name="bulb-outline" size={16} color={colors.accent} style={{ marginTop: 1 }} />
            <Text style={[cardText.meta, { flex: 1, color: colors.text }]}>{t}</Text>
          </View>
        ))}
      </View>
    </>
  );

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
    <SidePanelLayout panel={panel} compact={compact} onRefresh={reload} refreshing={loading && !!data}>
      <SectionHead title={f.l} count={data ? `${list.length} phiên` : undefined} />
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {loading && !data ? <ActivityIndicator color={colors.primary} style={{ margin: 32 }} /> : null}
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
            {questionCountOf(s)} câu hỏi{s.approvedQuestionCount !== undefined ? ` · ${s.approvedQuestionCount} được duyệt` : ''} · {timeAgo(s.createdAt)}
          </Text>
        </>
      )}
    </BandCard>
  );
}
