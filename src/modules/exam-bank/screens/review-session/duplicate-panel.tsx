import { useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/text';
import { listDuplicateMatches, resolveDuplicateMatch, retryDuplicateCheck, type DuplicateMatch } from '@/modules/exam-bank/api/extra';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { ImageGrid } from '@/components/image-grid';
import { Card } from '@/components/card';
import { Field } from '@/components/field';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';
import { colors } from '@/theme';

/**
 * Dò trùng cho một câu đang duyệt:
 * - GET …/duplicate-matches: xem câu đối sánh trong ngân hàng (phương án, đáp án đúng, lời giải).
 * - POST …/duplicate-matches/{matchId}/resolve: thu hồi câu trong ngân hàng hoặc đề nghị xem xét (tuỳ quyền server cho phép).
 * - POST /lecturer/questions/{id}/retry-duplicate-check: đưa câu vào hàng chờ dò trùng lại.
 */
export function DuplicatePanel({ sessionId, questionId, hasWarning, pending }: {
  sessionId: string; questionId: string; hasWarning: boolean; pending: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [matches, setMatches] = useState<DuplicateMatch[]>();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string }>();

  const load = async () => {
    setOpen(true); setLoading(true); setMsg(undefined);
    try { setMatches(await listDuplicateMatches(sessionId, questionId)); } catch (e) { setMsg({ ok: false, t: (e as Error).message }); } finally { setLoading(false); }
  };
  const retry = async () => {
    setMsg(undefined);
    try { await retryDuplicateCheck(questionId); setMsg({ ok: true, t: 'Đã đưa câu hỏi vào hàng chờ dò trùng lại. Tải lại trang sau ít phút để xem kết quả.' }); }
    catch (e) { setMsg({ ok: false, t: (e as Error).message }); }
  };

  return (
    <View style={{ marginLeft: 36, gap: 6 }}>
      <Row>
        {hasWarning ? <Button small variant="soft" icon="git-compare-outline" title={open ? 'Tải lại câu đối sánh' : 'Xem câu đối sánh'} onPress={load} /> : null}
        {pending ? <Button small variant="outline" icon="refresh" title="Dò trùng lại" onPress={retry} /> : null}
      </Row>
      {msg ? <Text style={{ color: msg.ok ? colors.success : colors.danger, fontWeight: '600' }}>{msg.t}</Text> : null}
      {open && loading ? <Loading /> : null}
      {open && !loading && matches && !matches.length ? <Muted>Không có câu đối sánh nào được lưu cho câu này.</Muted> : null}
      {open && matches?.map((m) => (
        <MatchCard key={m.questionId} m={m} onResolved={(patch) => setMatches((list) => list?.map((x) => (x.questionId === m.questionId ? { ...x, ...patch } : x)))}
          resolve={(action, reason) => resolveDuplicateMatch(sessionId, questionId, m.questionId, action, reason)} />
      ))}
    </View>
  );
}

function MatchCard({ m, resolve, onResolved }: {
  m: DuplicateMatch;
  resolve: (action: 'WITHDRAW' | 'REQUEST_REVIEW', reason?: string) => Promise<void>;
  onResolved: (patch: Partial<DuplicateMatch>) => void;
}) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string>();
  const act = async () => {
    if (!m.bankAction) return;
    setBusy(true); setErr(undefined);
    try {
      await resolve(m.bankAction, reason);
      onResolved(m.bankAction === 'WITHDRAW' ? { withdrawn: true } : { reviewRequested: true });
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  const done = m.withdrawn || m.reviewRequested;
  return (
    <Card style={{ gap: 6, backgroundColor: colors.warningSoft }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={{ fontWeight: '700', color: colors.text }}>Câu #{m.questionId} trong ngân hàng</Text>
        {m.withdrawn ? <Badge label="Đã thu hồi" fg={colors.danger} bg={colors.dangerSoft} /> : m.reviewRequested ? <Badge label="Đã đề nghị xem xét" fg={colors.primary} bg={colors.primarySoft} /> : null}
      </Row>
      <Text style={{ color: colors.text }}>{m.content}</Text>
      <ImageGrid urls={m.imageUrls} height={240} />
      {m.options.map((o) => (
        <Text key={o.key} style={{ color: o.correct ? colors.success : colors.text, fontWeight: o.correct ? '700' : '400' }}>
          {o.key}. {o.text}{o.correct ? '  ✓ đáp án đúng' : ''}
        </Text>
      ))}
      {m.explanation ? <Muted>Lời giải: {m.explanation}</Muted> : null}
      {!done && m.bankAction ? (
        <>
          {m.bankAction === 'REQUEST_REVIEW' ? (
            <Field label="Lý do đề nghị xem xét" value={reason} onChangeText={setReason} placeholder="VD: Đáp án của câu này mâu thuẫn với câu đang duyệt" multiline />
          ) : null}
          <Button small variant={m.bankAction === 'WITHDRAW' ? 'danger' : 'primary'} loading={busy} onPress={act}
            title={m.bankAction === 'WITHDRAW' ? 'Thu hồi câu này khỏi ngân hàng' : 'Gửi đề nghị xem xét'} />
        </>
      ) : null}
      {err ? <Text style={{ color: colors.danger }}>{err}</Text> : null}
    </Card>
  );
}
