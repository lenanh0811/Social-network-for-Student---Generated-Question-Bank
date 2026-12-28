import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/text';
import { answerQuestion, getCachedQuestion, getQuestionStatistics, listRatings, rateQuestion } from '@/modules/exam-bank/api/client';
import type { AnswerResult, Question } from '@/modules/exam-bank/api/types';
import { LETTERS } from '@/modules/exam-bank/components/question-card';
import { OptionButton } from '@/modules/exam-bank/components/option-button';
import { ReportQuestion } from '@/modules/exam-bank/components/report-question';
import { ApiError } from '@/api/backend';
import { Bar } from '@/components/bar';
import { Button } from '@/components/button';
import { ImageGrid } from '@/components/image-grid';
import { Card } from '@/components/card';
import { ErrorBox } from '@/components/error-box';
import { Field } from '@/components/field';
import { fmtDate } from '@/utils/format-date';
import { go } from '@/utils/navigation';
import { H2 } from '@/components/heading';
import { Header } from '@/components/header';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { Segmented } from '@/components/segmented';
import { Stars } from '@/components/stars';
import { DifficultyBadge } from '@/modules/exam-bank/components/badges';
import { useAuth } from '@/context/auth';
import { useLoad } from '@/hooks/use-load';
import { colors, font } from '@/theme';

type Tab = 'answer' | 'stats' | 'ratings';

/** Chi tiết câu hỏi: Trả lời (17) · Thống kê (18) · Đánh giá (19, 20). Giảng viên có thêm Sửa (25) & AI (26, 27). */
export default function QuestionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { role } = useAuth();
  const [, bump] = useState(0);
  useFocusEffect(useCallback(() => bump((n) => n + 1), [])); // đọc lại cache sau khi sửa / áp dụng AI
  const q = getCachedQuestion(id);
  const [tab, setTab] = useState<Tab>('answer');
  if (!q) return <Screen><Header title="Câu hỏi" /><ErrorBox message="Không có dữ liệu câu hỏi. Hãy mở từ danh sách câu hỏi." /></Screen>;
  return (
    <Screen>
      <Header title="Câu hỏi" />
      <Card>
        <Row>{q.difficulty ? <DifficultyBadge d={q.difficulty} /> : null}<Muted>{[q.topic, q.subject].filter(Boolean).join(' · ')}</Muted></Row>
        <Text style={{ fontSize: font.lg, fontWeight: '600', color: colors.text }}>{q.content}</Text>
        <ImageGrid urls={q.imageUrls ?? []} height={280} />
        {q.authorName ? <Muted>Đóng góp bởi {q.authorName}</Muted> : null}
        {role === 'lecturer' ? (
          <Row>
            <Button small variant="outline" icon="create-outline" title="Sửa" onPress={() => go(`/exam-bank/question/edit/${id}`)} />
            <Button small variant="soft" icon="sparkles" title="Tinh chỉnh bằng AI" onPress={() => go(`/exam-bank/question/ai/${id}`)} />
          </Row>
        ) : null}
      </Card>
      <Segmented value={tab} onChange={setTab} options={[{ value: 'answer', label: 'Trả lời' }, { value: 'stats', label: 'Thống kê' }, { value: 'ratings', label: 'Đánh giá' }]} />
      {tab === 'answer' ? <AnswerTab q={q} /> : tab === 'stats' ? <StatsTab id={id} options={q.options} correct={q.correctIndex} /> : <RatingsTab q={q} />}
    </Screen>
  );
}

function AnswerTab({ q }: { q: Question }) {
  const { id, options, myAnswer } = q;
  // Đã trả lời trước đó (backend chỉ cho nộp mỗi câu một lần): hiện lại kết quả đã lưu, không cho nộp nữa.
  const [pick, setPick] = useState<number | undefined>(myAnswer && myAnswer.selectedIndex >= 0 ? myAnswer.selectedIndex : undefined);
  const [res, setRes] = useState<AnswerResult | undefined>(myAnswer && myAnswer.selectedIndex >= 0 ? { correct: myAnswer.correct, correctIndex: q.correctIndex, explanation: q.explanation } : undefined);
  const [answered, setAnswered] = useState(!!myAnswer);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string>();
  const [reporting, setReporting] = useState(false);
  const submit = async () => {
    setBusy(true); setErr(undefined);
    try { setRes(await answerQuestion(id, pick!)); setAnswered(true); }
    catch (e) { if (e instanceof ApiError && e.status === 409) setAnswered(true); else setErr((e as Error).message); }
    finally { setBusy(false); }
  };
  return (
    <>
      {options.map((o, i) => (
        <OptionButton key={i} index={i} text={o} selected={pick === i} disabled={answered} onPress={() => setPick(i)}
          verdict={res ? (i === res.correctIndex ? 'correct' : pick === i && !res.correct ? 'wrong' : undefined) : undefined} />
      ))}
      {res ? (
        <Card style={{ backgroundColor: res.correct ? colors.successSoft : colors.dangerSoft, borderColor: res.correct ? colors.success : colors.danger }}>
          <Text style={{ fontWeight: '600', fontSize: font.lg, color: res.correct ? colors.success : colors.danger }}>{res.correct ? 'Chính xác!' : `Chưa đúng — đáp án đúng là ${LETTERS[res.correctIndex]}`}</Text>
          {res.explanation ? <Text style={{ color: colors.text }}>{res.explanation}</Text> : null}
        </Card>
      ) : answered ? (
        <Muted>Bạn đã trả lời câu này trước đó. Mỗi câu chỉ được nộp một lần.</Muted>
      ) : (
        <>
          {err ? <Text style={{ color: colors.danger, fontWeight: '600' }}>{err}</Text> : null}
          <Button title="Nộp đáp án" disabled={pick === undefined} loading={busy} onPress={submit} />
        </>
      )}
      {answered ? (
        reporting ? <ReportQuestion q={q} suggest={pick} onClose={() => setReporting(false)} />
          : <Row><Button small variant="outline" icon="flag-outline" title="Đáp án sai? Báo lỗi cho giảng viên" onPress={() => setReporting(true)} /></Row>
      ) : null}
    </>
  );
}

function StatsTab({ id, options, correct }: { id: string; options: string[]; correct: number }) {
  const { data, loading, error, reload } = useLoad(() => getQuestionStatistics(id, options.length), [id, options.length]);
  if (loading && !data) return <Loading />;
  if (!data) return <ErrorBox message={error ?? 'Lỗi'} onRetry={reload} />;
  const max = Math.max(1, ...data.distribution);
  return (
    <Card>
      <Row style={{ justifyContent: 'space-around' }}>
        <View style={{ alignItems: 'center' }}><Text style={{ fontSize: font.xxl, fontWeight: '600', color: colors.primary }}>{data.totalAnswers}</Text><Muted>lượt trả lời</Muted></View>
        <View style={{ alignItems: 'center' }}><Text style={{ fontSize: font.xxl, fontWeight: '600', color: colors.success }}>{Math.round(data.correctRate * 100)}%</Text><Muted>trả lời đúng</Muted></View>
      </Row>
      {data.rating ? (
        <Row style={{ gap: 8 }}>
          <Stars value={data.rating.average} size={18} />
          <Muted>{data.rating.total ? `${data.rating.average.toFixed(1)}/5 từ ${data.rating.total} đánh giá` : 'Chưa có đánh giá'}</Muted>
        </Row>
      ) : null}
      <H2>Phân bố lựa chọn</H2>
      {options.map((o, i) => (
        <View key={i} style={{ gap: 4 }}>
          <Text numberOfLines={1} style={{ fontSize: font.sm, color: colors.text }}>{LETTERS[i]}. {o}{i === correct ? '  ✓' : ''}</Text>
          <Row style={{ flexWrap: 'nowrap' }}>
            <Bar ratio={data.distribution[i] / max} color={i === correct ? colors.success : colors.blue} />
            <Text style={{ width: 28, textAlign: 'right', fontWeight: '600' }}>{data.distribution[i]}</Text>
          </Row>
        </View>
      ))}
    </Card>
  );
}

function RatingsTab({ q }: { q: Question }) {
  const { id } = q;
  const { data, loading, error, reload } = useLoad(() => listRatings(id), [id]);
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string>();
  const send = async () => {
    setBusy(true); setErr(undefined);
    try { await rateQuestion(id, stars, comment.trim() || undefined); setStars(0); setComment(''); await reload(); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <>
      <Card>
        <H2>Đánh giá câu hỏi này</H2>
        <Stars value={stars} onChange={setStars} size={32} />
        <Field label="Nhận xét (không bắt buộc)" value={comment} onChangeText={setComment} multiline placeholder="Câu hỏi có rõ ràng, đáp án có chính xác không?" />
        {err ? <Text style={{ color: colors.danger, fontWeight: '600' }}>{err}</Text> : null}
        <Button title="Gửi đánh giá" disabled={!stars} loading={busy} onPress={send} />
      </Card>
      <ReportCard q={q} />
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {loading && !data ? <Loading /> : null}
      {data && !data.length ? <Muted style={{ textAlign: 'center' }}>Chưa có đánh giá nào.</Muted> : null}
      {data?.map((r) => (
        <Card key={r.id}>
          <Row style={{ justifyContent: 'space-between' }}><Text style={{ fontWeight: '600' }}>{r.userName}</Text><Muted>{fmtDate(r.createdAt)}</Muted></Row>
          <Stars value={r.stars} size={14} />
          {r.comment ? <Text style={{ color: colors.text }}>{r.comment}</Text> : null}
        </Card>
      ))}
    </>
  );
}

/** Minigame 5 – báo câu sai đề / sai đáp án. Giảng viên sẽ thẩm định. */
function ReportCard({ q }: { q: Question }) {
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <H2>Câu hỏi có lỗi?</H2>
      {open ? <ReportQuestion q={q} suggest={q.myAnswer?.selectedIndex} onClose={() => setOpen(false)} />
        : <Row><Button small title={q.myReport !== undefined ? 'Sửa báo lỗi đã gửi' : 'Báo câu này bị lỗi'} icon="flag-outline" variant="outline" onPress={() => setOpen(true)} /></Row>}
    </Card>
  );
}
