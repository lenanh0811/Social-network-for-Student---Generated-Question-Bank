import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, View } from 'react-native';
import { Text } from '@/components/text';
import { getErrorReport, reviewErrorReport, type ErrorReportDetail } from '@/modules/exam-bank/api/extra';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ErrorBox } from '@/components/error-box';
import { Field } from '@/components/field';
import { H2 } from '@/components/heading';
import { Header } from '@/components/header';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { useLoad } from '@/hooks/use-load';
import { colors, font, radius } from '@/theme';
import { fmtDate } from '@/utils/format-date';

const STATUS = {
  PENDING: { label: 'Chờ xem xét', fg: colors.warning, bg: colors.warningSoft },
  CONFIRMED: { label: 'Đã xác nhận lỗi', fg: colors.danger, bg: colors.dangerSoft },
  REJECTED: { label: 'Đã bác bỏ', fg: colors.muted, bg: colors.secondary },
} as const;

/**
 * GET /games/error-reports/{questionId}: nội dung câu hỏi, đáp án, lời giải và từng phiếu báo lỗi.
 * POST …/review: xác nhận câu hỏi có sai sót (người báo được cộng điểm) hoặc bác bỏ phiếu.
 */
export default function ErrorReportDetailScreen() {
  const { questionId } = useLocalSearchParams<{ questionId: string }>();
  const { data, loading, error, reload, setData } = useLoad(() => getErrorReport(questionId), [questionId]);

  if (loading && !data) return <Screen><Header title="Phiếu báo lỗi" /><Loading /></Screen>;
  if (!data) return <Screen><Header title="Phiếu báo lỗi" /><ErrorBox message={error ?? 'Không tải được phiếu.'} onRetry={reload} /></Screen>;

  return (
    <Screen onRefresh={reload} refreshing={loading}>
      <Header title="Phiếu báo lỗi" />
      <Card>
        <Row>
          {data.subjectName ? <Badge label={data.subjectName} fg={colors.primary} bg={colors.primarySoft} /> : null}
          {data.classCode ? <Badge label={data.classCode} fg={colors.text} bg={colors.secondary} /> : null}
          {data.confirmedError ? <Badge label="Câu hỏi đã bị thu hồi" fg={colors.danger} bg={colors.dangerSoft} /> : null}
        </Row>
        <Text style={{ fontSize: font.lg, color: colors.text, lineHeight: 22 }}>{data.content}</Text>
        {data.imageUrls.map((u) => <Image key={u} source={{ uri: u }} style={{ width: '100%', height: 200, borderRadius: radius.lg }} resizeMode="contain" />)}
        {data.options.map((o) => (
          <Text key={o.key} style={{ color: o.correct ? colors.success : colors.text, fontWeight: o.correct ? '700' : '400' }}>
            {o.key}. {o.text}{o.correct ? '  ✓ đáp án đúng hiện tại' : ''}
          </Text>
        ))}
        {data.explanation ? <Muted>Lời giải: {data.explanation}</Muted> : null}
      </Card>
      <H2>{data.reports.length} phiếu báo lỗi</H2>
      {data.reports.map((r) => (
        <ReportCard key={r.key} r={r} questionId={data.questionId}
          onDone={(patch) => setData((d) => (d ? { ...d, reports: d.reports.map((x) => (x.key === r.key ? { ...x, ...patch } : x)) } : d))} />
      ))}
    </Screen>
  );
}

type Report = ErrorReportDetail['reports'][number];

function ReportCard({ r, questionId, onDone }: { r: Report; questionId: string; onDone: (patch: Partial<Report>) => void }) {
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState<'yes' | 'no'>();
  const [err, setErr] = useState<string>();
  const st = STATUS[r.status];
  const review = async (confirmed: boolean) => {
    setBusy(confirmed ? 'yes' : 'no'); setErr(undefined);
    try {
      await reviewErrorReport(questionId, r.key, confirmed, notes);
      onDone({ status: confirmed ? 'CONFIRMED' : 'REJECTED', reviewNote: notes.trim() || undefined, reviewedAt: new Date().toISOString() });
    } catch (e) { setErr((e as Error).message); } finally { setBusy(undefined); }
  };
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row><Badge label={st.label} fg={st.fg} bg={st.bg} />{r.staffRequest ? <Badge label="Đề nghị từ giảng viên" fg={colors.primary} bg={colors.primarySoft} /> : null}</Row>
        {r.createdAt ? <Muted>{fmtDate(r.createdAt)}</Muted> : null}
      </Row>
      <Text style={{ color: colors.text }}>{r.description || 'Người báo không ghi mô tả.'}</Text>
      {r.status === 'PENDING' ? (
        <View style={{ gap: 8 }}>
          <Field label="Ghi chú khi xử lý (không bắt buộc)" value={notes} onChangeText={setNotes} multiline />
          <Row>
            <Button small variant="danger" icon="checkmark" title="Xác nhận có lỗi" loading={busy === 'yes'} disabled={!!busy} onPress={() => review(true)} />
            <Button small variant="outline" icon="close" title="Bác bỏ" loading={busy === 'no'} disabled={!!busy} onPress={() => review(false)} />
          </Row>
        </View>
      ) : (
        <Muted>{r.reviewedAt ? `Xử lý ngày ${fmtDate(r.reviewedAt)}` : 'Đã xử lý'}{r.reviewNote ? ` · Ghi chú: ${r.reviewNote}` : ''}</Muted>
      )}
      {err ? <Text style={{ color: colors.danger }}>{err}</Text> : null}
    </Card>
  );
}
