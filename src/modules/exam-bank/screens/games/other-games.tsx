import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { hoverBg, hoverFill, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import { getGame6Round, submitGame6 } from '@/modules/exam-bank/api/client';
import { listMyErrorReports, type MyErrorReport } from '@/modules/exam-bank/api/extra';
import { go } from '@/utils/navigation';
import { LETTERS } from '@/modules/exam-bank/components/question-card';
import { GameShell } from './game-shell';
import { GAME_META } from './meta';
import { useLoad } from '@/hooks/use-load';
import { colors, font, radius } from '@/theme';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ErrorBox } from '@/components/error-box';
import { ImageGrid } from '@/components/image-grid';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';
import { fmtDate } from '@/utils/format-date';

const Note = ({ children }: { children: string }) => <Text style={{ color: colors.success, fontWeight: '600' }}>{children}</Text>;
const Err = ({ children }: { children: string }) => <Text style={{ color: colors.danger, fontWeight: '600' }}>{children}</Text>;

/** Game 3 – không cần thao tác riêng: dùng mức tự tin (0–4) bạn chọn khi đề xuất từng câu hỏi. */
export function Mg3({ onClose }: { onClose: () => void }) {
  const m = GAME_META.GAME_3_AUTHOR_CONFIDENCE;
  return (
    <GameShell onClose={onClose} color={m.color} no={m.no} title={m.title} icon={m.icon} reward="Tự động tính điểm"
      rule="Khi đề xuất câu hỏi, bạn chọn mức độ tự tin của mình về từng câu (0–4). Trò chơi này dùng chính mức tự tin đó để tính điểm — bạn không cần thao tác thêm ở đây.">
      <Muted>Hãy trung thực khi chọn mức tự tin trong form “Đề xuất câu hỏi”.</Muted>
    </GameShell>
  );
}

/** Game 5 – báo câu lỗi. Backend: báo lỗi = đánh giá câu hỏi với is_error (điểm 0); giảng viên sẽ xác nhận. */
export function Mg5({ onClose }: { onClose: () => void }) {
  const m = GAME_META.GAME_5_REPORT_ERROR;
  const rule = 'Phát hiện câu hỏi sai đề hoặc sai đáp án? Báo lỗi cho giảng viên thẩm định. Nếu giảng viên xác nhận là lỗi thật, bạn được cộng điểm còn tác giả bị trừ điểm.';
  return (
    <GameShell onClose={onClose} color={m.color} no={m.no} title={m.title} icon={m.icon} reward="Lỗi được xác nhận → cộng điểm" rule={rule}>
      <Card style={{ backgroundColor: colors.card }}>
        <Text style={{ color: colors.text }}>Mở một câu hỏi bất kỳ, vào tab <Text style={{ fontWeight: '600' }}>Đánh giá</Text> rồi bấm <Text style={{ fontWeight: '600' }}>“Báo câu này bị lỗi”</Text> kèm mô tả lỗi.</Text>
      </Card>
      <MyErrorReports />
    </GameShell>
  );
}

/** GET /games/error-reports/mine — các phiếu báo lỗi tôi đã gửi; server chỉ cho biết đã xem xét hay chưa, không cho biết kết quả. */
function MyErrorReports() {
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<MyErrorReport[]>([]);
  const { data, loading, error, reload } = useLoad(async () => {
    const r = await listMyErrorReports(page);
    setItems((cur) => (page ? [...cur, ...r.items] : r.items));
    return r;
  }, [page]);
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontWeight: '700', fontSize: font.lg, color: colors.text }}>Báo lỗi của tôi</Text>
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {loading && !items.length ? <Loading /> : null}
      {!loading && !error && !items.length ? <Muted>Bạn chưa gửi báo lỗi nào.</Muted> : null}
      {items.map((r) => (
        <Card key={`${r.questionId}-${r.submittedAt}`} onPress={r.sessionId ? () => go(`/exam-bank/session/${r.sessionId}`) : undefined} style={{ gap: 4 }}>
          <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
            <Muted style={{ flex: 1 }} >{[r.subjectName, r.submittedAt ? fmtDate(r.submittedAt) : undefined].filter(Boolean).join(' · ')}</Muted>
            {r.reviewed ? <Note>Đã xem xét</Note> : <Text style={{ color: colors.warning, fontWeight: '600' }}>Đang chờ</Text>}
          </Row>
          <Text style={{ color: colors.text }} numberOfLines={2}>{r.content}</Text>
          {r.description ? <Text style={{ color: colors.muted, fontSize: font.sm }} numberOfLines={2}>Lỗi bạn báo: {r.description}</Text> : null}
          {r.reviewed ? <Muted style={{ fontSize: font.sm }}>Kết quả và điểm thưởng được thông báo gần cuối kỳ.</Muted> : null}
        </Card>
      ))}
      {data?.hasMore ? <View style={{ alignItems: 'center' }}><Button small variant="outline" title="Xem thêm" loading={loading} onPress={() => setPage((p) => p + 1)} /></View> : null}
    </View>
  );
}

/** Game 6 – phiên mở Thứ 7 hàng tuần: đoán câu nào do LLM tạo (mỗi phiên nộp một lần). */
export function Mg6({ onClose }: { onClose: () => void }) {
  const m = GAME_META.GAME_6_LLM_IDENTIFICATION;
  const { data, loading, error, reload } = useLoad(getGame6Round);
  const [pick, setPick] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string }>();
  const [done, setDone] = useState(false);
  const toggle = (id: string) => setPick((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const send = async () => {
    setBusy(true); setMsg(undefined);
    try { await submitGame6(data!.sessionId, pick); setDone(true); setMsg({ ok: true, t: 'Đã nộp! Kết quả sẽ được tổng kết sau khi phiên kết thúc.' }); }
    catch (e) { setMsg({ ok: false, t: (e as Error).message }); } finally { setBusy(false); }
  };
  return (
    <GameShell onClose={onClose} color={m.color} no={m.no} title={m.title} icon={m.icon} reward="Đúng hết & nhanh nhất → cộng điểm"
      rule="Phiên chơi mở vào Thứ 7 hàng tuần với 7 câu hỏi. Bạn đoán câu nào do AI (LLM) tạo ra. Mỗi bạn chỉ được nộp một lần cho một phiên.">
      {loading && !data ? <Loading /> : error ? <ErrorBox message={error} onRetry={reload} /> : !data ? (
        <Muted>Hiện chưa có phiên Game 6 nào đang mở. Phiên mở vào Thứ 7 hàng tuần — hãy quay lại sau nhé!</Muted>
      ) : (
        <>
          <Muted>Tuần {data.weekNumber}/{data.year} · kết thúc {fmtDate(data.endTime)}. Chạm để đánh dấu câu bạn cho là do LLM tạo ({pick.length} đã chọn).</Muted>
          {data.questions.map((q, i) => {
            const on = pick.includes(q.id);
            return (
              <Pressable key={q.id} disabled={done} onPress={() => toggle(q.id)}
                style={(st) => [{ gap: 4, padding: 10, borderRadius: radius.md, borderWidth: 1, borderColor: on ? colors.primary : colors.border }, smooth, on ? hoverFill(st, colors.primarySoft) : hoverBg(st, { base: colors.card })]}>
                  <Row style={{ flexWrap: 'nowrap' }}>
                    <Ionicons name={on ? 'hardware-chip' : 'hardware-chip-outline'} size={22} color={on ? colors.primary : colors.muted} />
                    <Text style={{ flex: 1, color: colors.text, fontWeight: '600' }}>{i + 1}. {q.content}</Text>
                  </Row>
                  <ImageGrid urls={q.imageUrls ?? []} height={200} />
                  {q.options.map((o, k) => <Text key={k} style={{ color: colors.muted, marginLeft: 30 }}>{LETTERS[k]}. {o}</Text>)}
              </Pressable>
            );
          })}
          {msg ? (msg.ok ? <Note>{msg.t}</Note> : <Err>{msg.t}</Err>) : null}
          <Button full title="Nộp đáp án (một lần)" icon="send" disabled={done || !pick.length} loading={busy} onPress={send} />
        </>
      )}
    </GameShell>
  );
}
