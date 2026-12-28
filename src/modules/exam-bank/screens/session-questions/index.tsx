import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, View, type ScrollView } from 'react-native';
import { Text } from '@/components/text';
import { ApiError } from '@/api/backend';
import { answerQuestion, getPracticeSession } from '@/modules/exam-bank/api/client';
import type { AnswerResult, Question, Session } from '@/modules/exam-bank/api/types';
import { DifficultyBadge } from '@/modules/exam-bank/components/badges';
import { LETTERS } from '@/modules/exam-bank/components/question-card';
import { OptionButton } from '@/modules/exam-bank/components/option-button';
import { ReportQuestion } from '@/modules/exam-bank/components/report-question';
import { Bar } from '@/components/bar';
import { Button } from '@/components/button';
import { ImageGrid } from '@/components/image-grid';
import { Card } from '@/components/card';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { H1 } from '@/components/heading';
import { Header } from '@/components/header';
import { smooth, type Interaction, hoverFade } from '@/components/interaction';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { Segmented } from '@/components/segmented';
import { Stars } from '@/components/stars';
import { useLoad } from '@/hooks/use-load';
import { go } from '@/utils/navigation';
import { colors, font, radius } from '@/theme';

/**
 * Luyện tập một phiên (GET /sessions/{id}/questions): làm cả bài ngay trên một trang.
 * - Thi thử: chọn đáp án cho mọi câu rồi bấm Nộp bài, chấm cả bài một lần (POST /questions/{id}/answer cho từng câu đã chọn).
 * - Ôn tập: chấm ngay khi chọn, hiện đáp án đúng và giải thích.
 */
export default function SessionQuestions() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const { data: s, loading, error, reload } = useLoad(() => getPracticeSession(sessionId), [sessionId]);
  if (s) return <Practice key={s.id} s={s} reload={reload} refreshing={loading} />;
  return (
    <Screen onRefresh={reload}>
      <Header title="Luyện tập" />
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {loading ? <Loading /> : null}
    </Screen>
  );
}

type Mode = 'exam' | 'review';

/** Kết quả đã lưu của một câu (đã trả lời trước đó) để hiển thị lại. `prior` = đã trả lời nhưng backend không cho biết chọn gì. */
function savedOf(q: Question): { pick?: number; result?: AnswerResult; prior?: boolean } {
  const a = q.myAnswer;
  if (!a) return {};
  if (a.selectedIndex < 0) {
    return q.correctIndex >= 0
      ? { prior: true, result: { correct: false, correctIndex: q.correctIndex, explanation: q.explanation } }
      : { prior: true };
  }
  return { pick: a.selectedIndex, result: { correct: a.correct, correctIndex: q.correctIndex, explanation: q.explanation } };
}

/** Kết quả đã lưu trên backend (câu đã trả lời trước đó), dùng làm trạng thái ban đầu. */
function savedState(qs: Question[]) {
  const picks: Record<string, number> = {};
  const results: Record<string, AnswerResult> = {};
  const prior: Record<string, boolean> = {};
  for (const q of qs) {
    const v = savedOf(q);
    if (v.pick !== undefined) picks[q.id] = v.pick;
    if (v.result) results[q.id] = v.result;
    if (v.prior) prior[q.id] = true;
  }
  return { picks, results, prior, all: qs.length > 0 && qs.every((q) => q.myAnswer) };
}

function Practice({ s, reload, refreshing }: { s: Session; reload: () => void; refreshing: boolean }) {
  const qs = s.questions;
  const [saved] = useState(() => savedState(qs));
  const [mode, setMode] = useState<Mode>('exam');
  const [picks, setPicks] = useState<Record<string, number>>(saved.picks);
  const [results, setResults] = useState<Record<string, AnswerResult>>(saved.results);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(saved.all);
  const [prior, setPrior] = useState<Record<string, boolean>>(saved.prior);
  /**
   * Đáp án đúng đã biết của từng câu (backend chỉ cho trả lời mỗi câu một lần, lần sau báo 409).
   * Câu đã biết đáp án thì khi làm lại được chấm ngay trên máy, không gửi lên backend.
   */
  const known = useRef<Record<string, { correctIndex: number; explanation?: string }>>(
    Object.fromEntries(qs.filter((q) => q.correctIndex >= 0).map((q) => [q.id, { correctIndex: q.correctIndex, explanation: q.explanation }])),
  );
  const [retake, setRetake] = useState(false);
  const [confirmSkip, setConfirmSkip] = useState(false);

  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const listY = useRef(0);
  const ys = useRef<Record<string, number>>({});
  const jump = (id: string) => scroll.current?.scrollTo({ y: Math.max(0, listY.current + (ys.current[id] ?? 0) - 8), animated: true });

  const answered = qs.filter((q) => picks[q.id] !== undefined).length;
  const graded = qs.filter((q) => results[q.id]);
  const correct = graded.filter((q) => results[q.id].correct).length;
  const busy = Object.values(pending).some(Boolean);
  const done = mode === 'exam' ? submitted : graded.length === qs.length && qs.length > 0;

  const reset = () => {
    setPicks({}); setResults({}); setErrors({}); setPending({}); setSubmitted(false); setConfirmSkip(false); setPrior({});
    setRetake(Object.keys(known.current).length > 0);
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  /** Chấm một câu: đã biết đáp án thì chấm tại chỗ, chưa thì gửi lên backend (lần trả lời chính thức). */
  const gradeOne = async (q: Question, choice: number) => {
    const k = known.current[q.id];
    if (k) { setResults((m) => ({ ...m, [q.id]: { correct: choice === k.correctIndex, ...k } })); return; }
    setPending((p) => ({ ...p, [q.id]: true }));
    setErrors((e) => { const n = { ...e }; delete n[q.id]; return n; });
    try {
      const r = await answerQuestion(q.id, choice);
      if (r.correctIndex >= 0) known.current[q.id] = { correctIndex: r.correctIndex, explanation: r.explanation };
      setResults((m) => ({ ...m, [q.id]: r }));
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) await recoverAnswered(q);
      else setErrors((m) => ({ ...m, [q.id]: (e as Error).message }));
    } finally { setPending((p) => ({ ...p, [q.id]: false })); }
  };

  /** Tải lại phiên một lần cho mọi câu cùng bị 409 trong một lượt nộp. */
  const refetch = useRef<Promise<Session> | null>(null);
  /** 409 = câu đã được trả lời trước đó (backend không cho nộp lại): lấy lại kết quả đã lưu để hiển thị. */
  const recoverAnswered = async (q: Question) => {
    refetch.current ??= getPracticeSession(s.id).finally(() => setTimeout(() => { refetch.current = null; }, 0));
    let fresh: Question | undefined;
    try { fresh = (await refetch.current).questions.find((x) => x.id === q.id); } catch { /* giữ thông báo bên dưới */ }
    if (fresh && fresh.correctIndex >= 0) known.current[q.id] = { correctIndex: fresh.correctIndex, explanation: fresh.explanation };
    const v = fresh ? savedOf(fresh) : {};
    if (v.pick !== undefined) setPicks((m) => ({ ...m, [q.id]: v.pick! }));
    if (v.result) setResults((m) => ({ ...m, [q.id]: v.result! }));
    setPrior((m) => ({ ...m, [q.id]: !v.result || !!v.prior }));
  };

  /** Chấm các câu đã chọn nhưng chưa có kết quả (song song). */
  const grade = (list: Question[]) =>
    Promise.all(list.filter((q) => picks[q.id] !== undefined && !results[q.id]).map((q) => gradeOne(q, picks[q.id])));

  const pick = (q: Question, i: number) => {
    setPicks((p) => ({ ...p, [q.id]: i }));
    setConfirmSkip(false);
    if (mode === 'review') gradeOne(q, i); // Ôn tập: chấm ngay câu vừa chọn.
  };

  const submit = async () => {
    const left = qs.length - answered;
    if (left > 0 && !confirmSkip) { setConfirmSkip(true); return; }
    setSubmitted(true); setConfirmSkip(false);
    await grade(qs);
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  const failed = qs.filter((q) => errors[q.id]);

  const footer = !qs.length ? undefined : (
    <View style={{ gap: 8 }}>
      {confirmSkip ? <Text style={{ color: colors.warning, fontWeight: '600', textAlign: 'center' }}>Còn {qs.length - answered} câu chưa làm. Bấm “Nộp bài” lần nữa để nộp luôn.</Text> : null}
      <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
        <View style={{ flexShrink: 1 }}>
          {mode === 'exam' && !submitted
            ? <Text style={{ fontWeight: '600', color: colors.text }}>Đã làm {answered}/{qs.length} câu</Text>
            : <Text style={{ fontWeight: '600', color: colors.text }}>Đúng {correct}/{mode === 'exam' ? qs.length : graded.length} câu</Text>}
          {mode === 'review' && !done ? <Muted>Đã làm {graded.length}/{qs.length}</Muted> : null}
        </View>
        <Row style={{ flexWrap: 'nowrap' }}>
          {failed.length && !busy ? <Button small variant="outline" icon="refresh" title={`Gửi lại ${failed.length} câu lỗi`} onPress={() => grade(failed)} /> : null}
          {mode === 'exam' && !submitted
            ? <Button icon="send" title="Nộp bài" disabled={!answered} loading={busy} onPress={submit} />
            : <Button variant={done ? 'primary' : 'outline'} icon="reload" title="Làm lại" disabled={busy} onPress={reset} />}
        </Row>
      </Row>
    </View>
  );

  return (
    <Screen onRefresh={reload} refreshing={refreshing} footer={footer} scrollRef={scroll}>
      <Header title="Luyện tập" />
      <Card>
        <H1>{s.title}</H1>
        {s.content ? <Muted>{s.content}</Muted> : null}
        <Muted>{[s.subject, `${s.questionCount ?? qs.length} câu hỏi`].filter(Boolean).join(' · ')}</Muted>
        {retake ? <Muted>Bạn đang làm lại để ôn: câu đã từng trả lời được chấm ngay trên máy, không lưu thêm lượt mới.</Muted>
          : saved.all ? <Muted>Bạn đã làm phiên này. Kết quả bên dưới là lần trả lời đã lưu, bấm “Làm lại” để ôn lại.</Muted> : null}
        {qs.length ? (
          <>
            <Segmented<Mode> value={mode} onChange={(m) => { if (m !== mode) { setMode(m); reset(); } }} options={[
              { value: 'exam', label: 'Thi thử · nộp cả bài' },
              { value: 'review', label: 'Ôn tập · xem đáp án ngay' },
            ]} />
            <Row style={{ flexWrap: 'nowrap' }}>
              <Bar ratio={(mode === 'exam' ? answered : graded.length) / qs.length} color={colors.primary} />
              <Muted>{mode === 'exam' ? answered : graded.length}/{qs.length}</Muted>
            </Row>
            <Navigator qs={qs} picks={picks} results={results} onJump={jump} />
          </>
        ) : null}
      </Card>

      {done ? <Summary total={qs.length} correct={correct} wrong={graded.length - correct} skipped={qs.length - answered} /> : null}

      {!qs.length ? <Card><Empty text="Phiên này chưa có câu hỏi nào." /></Card> : null}
      <View style={{ gap: 12 }} onLayout={(e) => { listY.current = e.nativeEvent.layout.y; }}>
        {qs.map((q, i) => (
          <View key={q.id} onLayout={(e) => { ys.current[q.id] = e.nativeEvent.layout.y; }}>
            <QuestionBlock
              q={q} index={i} pick={picks[q.id]} result={results[q.id]} error={errors[q.id]} pending={!!pending[q.id]}
              locked={(mode === 'exam' && submitted) || !!results[q.id] || !!pending[q.id] || !!prior[q.id]}
              skipped={mode === 'exam' && submitted && picks[q.id] === undefined && !prior[q.id]} prior={!!prior[q.id]}
              onPick={(o) => pick(q, o)}
            />
          </View>
        ))}
      </View>
    </Screen>
  );
}

/** Lưới số câu: xanh dương = đã chọn, xanh lá = đúng, đỏ = sai. Bấm để cuộn tới câu đó. */
function Navigator({ qs, picks, results, onJump }: {
  qs: Question[]; picks: Record<string, number>; results: Record<string, AnswerResult>; onJump: (id: string) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {qs.map((q, i) => {
        const r = results[q.id];
        const bg = r ? (r.correct ? colors.success : colors.danger) : picks[q.id] !== undefined ? colors.primary : undefined;
        return (
          <Pressable key={q.id} onPress={() => onJump(q.id)} accessibilityRole="button" accessibilityLabel={`Tới câu ${i + 1}`}
            style={(st) => [smooth, {
              width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
              backgroundColor: bg ?? ((st as Interaction).hovered ? colors.hover : colors.card), borderWidth: 1, borderColor: bg ?? colors.border,
            }]}>
            <Text style={{ fontWeight: '600', fontSize: font.sm, color: bg ? colors.onPrimary : colors.text }}>{i + 1}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Summary({ total, correct, wrong, skipped }: { total: number; correct: number; wrong: number; skipped: number }) {
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const tone = pct >= 80 ? colors.success : pct >= 50 ? colors.warning : colors.danger;
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <View>
          <Muted>Kết quả</Muted>
          <Text style={{ fontSize: font.display, fontWeight: '700', color: tone }}>{correct}/{total}</Text>
        </View>
        <Text style={{ fontSize: font.xl, fontWeight: '700', color: tone }}>{pct}%</Text>
      </Row>
      <Bar ratio={pct / 100} color={tone} />
      <Row style={{ gap: 16 }}>
        <Stat icon="checkmark-circle" color={colors.success} label={`${correct} đúng`} />
        <Stat icon="close-circle" color={colors.danger} label={`${wrong} sai`} />
        {skipped ? <Stat icon="remove-circle" color={colors.muted} label={`${skipped} bỏ qua`} /> : null}
      </Row>
      <Muted>{pct >= 80 ? 'Rất tốt!' : pct >= 50 ? 'Khá ổn, xem lại các câu sai bên dưới nhé.' : 'Cần ôn thêm, xem giải thích từng câu bên dưới.'}</Muted>
    </Card>
  );
}

const Stat = ({ icon, color, label }: { icon: 'checkmark-circle' | 'close-circle' | 'remove-circle'; color: string; label: string }) => (
  <Row style={{ gap: 4 }}><Ionicons name={icon} size={18} color={color} /><Text style={{ color: colors.text, fontWeight: '600' }}>{label}</Text></Row>
);

function QuestionBlock({ q, index, pick, result, error, pending, locked, skipped, prior, onPick }: {
  q: Question; index: number; pick?: number; result?: AnswerResult; error?: string; pending: boolean; locked: boolean; skipped: boolean; prior: boolean;
  onPick: (i: number) => void;
}) {
  const edge = result && !prior ? (result.correct ? colors.success : colors.danger) : undefined;
  const [reporting, setReporting] = useState(false);
  return (
    <Card style={edge ? { borderLeftWidth: 4, borderLeftColor: edge } : undefined}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row>
          <Text style={{ fontWeight: '700', color: colors.primary }}>Câu {index + 1}</Text>
          {q.difficulty ? <DifficultyBadge d={q.difficulty} /> : null}
          {q.topic ? <Muted>{q.topic}</Muted> : null}
        </Row>
        {pending ? <Muted>Đang chấm…</Muted> : null}
      </Row>
      <Text style={{ fontSize: font.lg, fontWeight: '600', color: colors.text }}>{q.content}</Text>
      <ImageGrid urls={q.imageUrls ?? []} height={280} />
      <View style={{ gap: 8 }}>
        {q.options.map((o, i) => (
          <OptionButton
            key={i} index={i} text={o} selected={pick === i} disabled={locked} onPress={() => onPick(i)}
            verdict={!result ? undefined : i === result.correctIndex || (pick === i && result.correct) ? 'correct' : pick === i ? 'wrong' : undefined}
          />
        ))}
      </View>
      {skipped ? <Muted>Bạn chưa trả lời câu này.</Muted> : null}
      {prior ? (
        <Muted>{result ? 'Bạn đã trả lời câu này trước đó. Đáp án đúng được tô xanh ở trên.' : 'Bạn đã trả lời câu này trước đó. Hệ thống chỉ cho nộp mỗi câu một lần nhưng không trả lại kết quả lần trước.'}</Muted>
      ) : null}
      {error ? <Text style={{ color: colors.danger, fontWeight: '600' }}>Không chấm được: {error}</Text> : null}
      {result && !prior ? (
        <View style={{ gap: 4, padding: 12, borderRadius: radius.md, backgroundColor: result.correct ? colors.successSoft : colors.dangerSoft }}>
          <Text style={{ fontWeight: '600', color: result.correct ? colors.success : colors.danger }}>
            {result.correct ? 'Chính xác!' : result.correctIndex >= 0 ? `Chưa đúng. Đáp án đúng là ${LETTERS[result.correctIndex]}.` : 'Chưa đúng.'}
          </Text>
          {result.explanation ? <Text style={{ color: colors.text }}>{result.explanation}</Text> : null}
        </View>
      ) : null}
      <Row style={{ justifyContent: 'space-between' }}>
        <Row style={{ gap: 6 }}><Stars value={q.avgRating} size={14} /><Muted>({q.ratingCount}) · {q.answerCount} lượt trả lời</Muted></Row>
        <Row style={{ gap: 14 }}>
          <Pressable onPress={() => setReporting((v) => !v)} accessibilityRole="button" style={(st) => [smooth, hoverFade(st)]}>
            <Row style={{ gap: 4 }}>
              <Ionicons name={q.myReport !== undefined ? 'flag' : 'flag-outline'} size={14} color={colors.danger} />
              <Text style={{ color: colors.danger, fontWeight: '600', fontSize: font.sm }}>{q.myReport !== undefined ? 'Đã báo lỗi' : 'Báo lỗi'}</Text>
            </Row>
          </Pressable>
          <Pressable onPress={() => go(`/exam-bank/question/${q.id}`)} accessibilityRole="link">
            {(st) => <Text style={{ color: colors.primary, fontWeight: '600', fontSize: font.sm, textDecorationLine: (st as Interaction).hovered ? 'underline' : 'none' }}>Thống kê · Đánh giá ›</Text>}
          </Pressable>
        </Row>
      </Row>
      {reporting ? <ReportQuestion q={q} suggest={pick} onClose={() => setReporting(false)} /> : null}
    </Card>
  );
}
