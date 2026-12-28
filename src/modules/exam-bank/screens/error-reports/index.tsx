import { useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/text';
import { countErrorReports, listErrorReports, type ErrorReportItem, type ReportStatus } from '@/modules/exam-bank/api/extra';
import { listLecturerClasses } from '@/modules/exam-bank/api/client';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { Field } from '@/components/field';
import { Header } from '@/components/header';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { TabBar } from '@/components/tab-bar';
import { useLoad } from '@/hooks/use-load';
import { colors } from '@/theme';
import { fmtDate } from '@/utils/format-date';
import { go } from '@/utils/navigation';

/**
 * Game 5 – Thợ săn lỗi, phía người xét duyệt:
 * GET /games/error-reports/counts (số phiếu theo trạng thái) · GET /games/error-reports (câu hỏi bị báo lỗi, lọc theo trạng thái / lớp / từ khoá).
 */
export default function ErrorReports() {
  const counts = useLoad(countErrorReports);
  const classes = useLoad(listLecturerClasses);
  const [status, setStatus] = useState<ReportStatus>('PENDING');
  const [classId, setClassId] = useState<string>();
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<ErrorReportItem[]>([]);
  const { data, loading, error, reload } = useLoad(async () => {
    const r = await listErrorReports({ status, classId, q: term, page });
    setItems((cur) => (page ? [...cur, ...r.items] : r.items));
    return r;
  }, [status, classId, term, page]);
  const reset = (fn: () => void) => { fn(); setPage(0); };
  const c = counts.data;

  return (
    <Screen onRefresh={() => { counts.reload(); reset(() => undefined); reload(); }} refreshing={loading && !!data}>
      <Header title="Phiếu báo lỗi câu hỏi" />
      <Card style={{ padding: 0, gap: 0 }}>
        <TabBar value={status} onChange={(v) => reset(() => setStatus(v))} options={[
          { value: 'PENDING', label: 'Chờ xem xét', count: c?.pending },
          { value: 'CONFIRMED', label: 'Đã xác nhận', count: c?.confirmed },
          { value: 'REJECTED', label: 'Đã bác bỏ', count: c?.rejected },
        ]} />
      </Card>
      <Card>
        <Field label="Tìm câu hỏi" value={q} onChangeText={setQ} onSubmitEditing={() => reset(() => setTerm(q.trim()))} returnKeyType="search" placeholder="Từ khoá trong nội dung câu hỏi, nhấn Enter" />
        {classes.data?.length ? (
          <>
            <Muted>Lớp học phần</Muted>
            <Row>
              <Chip label="Tất cả" active={!classId} onPress={() => reset(() => setClassId(undefined))} />
              {classes.data.map((x) => <Chip key={x.id} label={x.classCode} active={classId === x.id} onPress={() => reset(() => setClassId(x.id))} />)}
            </Row>
          </>
        ) : null}
      </Card>
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {loading && !items.length ? <Loading /> : null}
      {!loading && !error && !items.length ? <Card><Empty icon="bug-outline" text="Không có câu hỏi nào trong mục này." /></Card> : null}
      {items.map((it) => (
        <Card key={it.questionId} onPress={() => go(`/exam-bank/error-reports/${it.questionId}`)}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Row>
              {it.subjectName ? <Badge label={it.subjectName} fg={colors.primary} bg={colors.primarySoft} /> : null}
              {it.classCode ? <Badge label={it.classCode} fg={colors.text} bg={colors.secondary} /> : null}
              {it.confirmedError ? <Badge label="Đã thu hồi" fg={colors.danger} bg={colors.dangerSoft} /> : null}
            </Row>
            <Text style={{ color: colors.danger, fontWeight: '700' }}>{it.reportCount} phiếu</Text>
          </Row>
          <Text style={{ color: colors.text }} numberOfLines={3}>{it.content}</Text>
          <View>{it.lastActivity ? <Muted>Cập nhật {fmtDate(it.lastActivity)}</Muted> : null}</View>
        </Card>
      ))}
      {data?.hasMore ? <View style={{ alignItems: 'center' }}><Button variant="outline" title="Xem thêm" loading={loading} onPress={() => setPage((p) => p + 1)} /></View> : null}
    </Screen>
  );
}
