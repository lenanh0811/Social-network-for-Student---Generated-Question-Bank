import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { hoverBg, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import { doCheckIn, getCheckIn, getLeaderboard, listMyPredictions, listSubjects } from '@/modules/exam-bank/api/client';
import { searchLeaderboard } from '@/modules/exam-bank/api/extra';
import { Field } from '@/components/field';
import type { GameType, Prediction } from '@/modules/exam-bank/api/types';
import { Mg1, Mg2, Mg4 } from './number-games';
import { Mg3, Mg5, Mg6 } from './other-games';
import { GAME_META, describeData } from './meta';
import { useLoad } from '@/hooks/use-load';
import { colors, font, glass, huePalette, medalColors, radius } from '@/theme';
import { Badge } from '@/components/badge';
import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { fmtDate } from '@/utils/format-date';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';
import { Button } from '@/components/button';
import { BandCard, CardGrid, cardText, PanelItem, PanelSection, PanelTitle, SectionHead, SidePanelLayout } from '@/components/side-panel-layout';
import { TabBar } from '@/components/tab-bar';
import { Segmented } from '@/components/segmented';

const GAMES: { game: GameType; reward: string; Comp: (p: { onClose?: () => void }) => React.JSX.Element }[] = [
  { game: 'GAME_1_PARTICIPANTS', reward: 'Đoán đúng → điểm', Comp: Mg1 },
  { game: 'GAME_2_APPROVED_QUESTIONS', reward: 'Cộng điểm', Comp: Mg2 },
  { game: 'GAME_3_AUTHOR_CONFIDENCE', reward: 'Tự động', Comp: Mg3 },
  { game: 'GAME_4_SUBJECT_BANK_SIZE', reward: 'Top 3 chính xác', Comp: Mg4 },
  { game: 'GAME_5_REPORT_ERROR', reward: 'Lỗi thật → điểm', Comp: Mg5 },
  { game: 'GAME_6_LLM_IDENTIFICATION', reward: 'Thứ 7 hàng tuần', Comp: Mg6 },
];
type Tab = 'play' | 'mine' | 'board';
const TABS: { value: Tab; label: string; icon: 'game-controller' | 'time' | 'trophy' }[] = [
  { value: 'play', label: 'Chọn trò chơi', icon: 'game-controller' },
  { value: 'mine', label: 'Lịch sử chơi', icon: 'time' },
  { value: 'board', label: 'Xếp hạng', icon: 'trophy' },
];

/** Điểm, hạng, số dự đoán đang chờ, chuỗi điểm danh và thao tác điểm danh. */
function useGameStats() {
  const board = useLoad(() => getLeaderboard('SEMESTER'));
  const mine = useLoad(listMyPredictions);
  const checkin = useLoad(getCheckIn);
  const [busy, setBusy] = useState(false);
  const checkIn = async () => { setBusy(true); try { checkin.setData(await doCheckIn()); } finally { setBusy(false); } };
  return { me: board.data?.myRank, played: mine.data?.length, pending: mine.data?.filter((p) => p.status === 'pending').length, ci: checkin.data, busy, checkIn };
}

/**
 * Trò chơi dự đoán, cùng bố cục với Bạn bè / Kho luyện tập: cột trái = thống kê + điểm danh + mục; bên phải = mục đang chọn.
 * Game 1/2/4/6 đặt dự đoán · Game 3 dùng mức tự tin khi đề xuất · Game 5 báo lỗi qua đánh giá.
 */
export default function Games() {
  const [tab, setTab] = useState<Tab>('play');
  const st = useGameStats();
  const stats = <StatsBox {...st} />;
  const panel = (
    <>
      <PanelTitle>Trò chơi dự đoán</PanelTitle>
      {stats}
      <PanelSection>Mục</PanelSection>
      {TABS.map((t) => (
        <PanelItem key={t.value} icon={t.icon} label={t.label} active={tab === t.value} onPress={() => setTab(t.value)}
          count={t.value === 'mine' ? st.played : undefined}
          hint={t.value === 'board' && st.me ? `Bạn đang hạng #${st.me.rank}` : t.value === 'play' ? '6 trò, nhận điểm khi đoán đúng' : undefined} />
      ))}
    </>
  );
  const compact = (
    <View style={{ gap: 12 }}>
      <PanelTitle>Trò chơi dự đoán</PanelTitle>
      {stats}
      <TabBar value={tab} onChange={setTab} options={TABS.map((t) => ({ value: t.value, label: t.label }))} />
    </View>
  );
  return (
    <SidePanelLayout panel={panel} compact={compact}>
      {tab === 'play' ? <Play /> : tab === 'mine' ? (
        <>
          <SectionHead title="Lịch sử chơi" count={st.played !== undefined ? `${st.played} lượt` : undefined} />
          <HistoryList />
        </>
      ) : <Board />}
    </SidePanelLayout>
  );
}

/** Ô thống kê trong cột trái: 4 chỉ số + nút điểm danh hằng ngày. */
function StatsBox({ me, pending, ci, busy, checkIn }: ReturnType<typeof useGameStats>) {
  const stat = (label: string, value: string) => (
    <View style={{ width: '50%', paddingVertical: 6 }}>
      <Text style={{ fontSize: font.xl, fontWeight: '700', color: colors.primary }}>{value}</Text>
      <Text style={{ fontSize: font.sm, color: colors.muted }}>{label}</Text>
    </View>
  );
  return (
    <View style={{ backgroundColor: colors.primarySoft, borderRadius: radius.lg, padding: 12, gap: 8 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {stat('Điểm', me ? String(me.points) : '–')}
        {stat('Hạng học kỳ', me ? `#${me.rank}` : '–')}
        {stat('Chờ kết quả', String(pending ?? 0))}
        {stat('Chuỗi điểm danh', ci ? `${ci.streak} ngày` : '–')}
      </View>
      {ci ? (
        <Button title={ci.checkedInToday ? 'Đã điểm danh hôm nay' : 'Điểm danh +1 xu'} icon={ci.checkedInToday ? 'checkmark' : 'calendar-outline'}
          variant={ci.checkedInToday ? 'outline' : 'primary'} disabled={ci.checkedInToday} loading={busy} onPress={checkIn} />
      ) : null}
    </View>
  );
}

/** Lưới trò chơi; bấm để mở trò trong hộp thoại. */
function Play() {
  const [sel, setSel] = useState<GameType>();
  const g = GAMES.find((x) => x.game === sel);
  return (
    <>
      <SectionHead title="Chọn trò chơi" count={`${GAMES.length} trò`} />
      <CardGrid items={GAMES} render={(x, w) => {
        const m = GAME_META[x.game];
        const hue = huePalette[(m.no - 1) % huePalette.length];
        return (
          <BandCard key={x.game} width={w} hue={hue} bandTitle={`Trò ${m.no}`} bandSub={x.reward}
            bandRight={<View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={m.icon} size={22} color={hue.fg} /></View>}
            onPress={() => setSel(x.game)} label={`${m.title}: ${m.short}`}
            footer={<Button title="Chơi" icon="play" onPress={() => setSel(x.game)} />}>
            {(hovered) => (
              <>
                <Text style={[cardText.title, hovered && { textDecorationLine: 'underline' }]} numberOfLines={2}>{m.title}</Text>
                <Text style={cardText.meta}>{m.short}</Text>
              </>
            )}
          </BandCard>
        );
      }} />
      <Modal visible={!!g} transparent animationType="fade" onRequestClose={() => setSel(undefined)}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16, backgroundColor: colors.scrim }}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setSel(undefined)} accessibilityLabel="Đóng" />
          <View style={{ width: '100%', maxWidth: 560, maxHeight: '92%' }}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              {g ? <g.Comp onClose={() => setSel(undefined)} /> : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const resultBadge = (p: Prediction) =>
  p.status === 'pending' ? { label: 'Chờ kết quả', fg: colors.warning, bg: colors.warningSoft }
    : p.isCorrect ? { label: 'Trúng', fg: colors.success, bg: colors.successSoft } : { label: 'Trượt', fg: colors.danger, bg: colors.dangerSoft };

function HistoryList() {
  const { data, loading, error, reload } = useLoad(listMyPredictions);
  const [open, setOpen] = useState<string>();
  if (loading && !data) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data?.length) return <Card><Empty icon="game-controller-outline" text="Bạn chưa chơi trò nào. Chọn một trò ở mục “Chọn trò chơi” để bắt đầu." /></Card>;
  return (
    <Card style={{ padding: 0, overflow: 'hidden' }}>
      {data.map((p) => {
        const m = GAME_META[p.game]; const b = resultBadge(p); const on = open === p.id;
        return (
          <Pressable key={p.id} onPress={() => setOpen(on ? undefined : p.id)} style={(st) => [{ padding: 14, gap: 8, borderBottomWidth: 1, borderBottomColor: glass.edge }, smooth, hoverBg(st)]}>
            <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
              <Row style={{ gap: 8, flexShrink: 1, flexWrap: 'nowrap' }}>
                <Ionicons name={m.icon} size={18} color={m.color} />
                <Text numberOfLines={1} style={{ fontWeight: '600', color: colors.text, flexShrink: 1 }}>{m.title}</Text>
              </Row>
              <Row style={{ gap: 6, flexWrap: 'nowrap' }}>
                <Badge label={b.label} fg={b.fg} bg={b.bg} />
                <Ionicons name={on ? 'chevron-up' : 'chevron-down'} size={16} color={colors.muted} />
              </Row>
            </Row>
            {on ? (
              <View style={{ gap: 4 }}>
                <Text style={{ color: colors.text }}>Dự đoán của bạn: <Text style={{ fontWeight: '600' }}>{describeData(p.prediction) || '—'}</Text></Text>
                {p.actual ? <Text style={{ color: colors.text }}>Kết quả thực tế: <Text style={{ fontWeight: '600', color: colors.blue }}>{describeData(p.actual)}</Text></Text> : null}
                <Muted>Đặt ngày {fmtDate(p.createdAt)}{p.resolvedAt ? ` · chốt ${fmtDate(p.resolvedAt)}` : ''}</Muted>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </Card>
  );
}

/** Bảng xếp hạng theo học kỳ hoặc theo môn, có ô tìm người. */
function Board() {
  const [period, setPeriod] = useState<'SEMESTER' | 'SUBJECT'>('SEMESTER');
  const [subject, setSubject] = useState<string>();
  const subjects = useLoad(listSubjects);
  const sid = period === 'SUBJECT' ? subject ?? subjects.data?.[0]?.id : undefined;
  const { data, loading, error, reload } = useLoad(() => (period === 'SUBJECT' && !sid ? Promise.resolve(undefined) : getLeaderboard(period, sid)), [period, sid]);
  const medalColor = medalColors;
  // Tìm người trong bảng xếp hạng (GET /games/leaderboard/search) — có từ khoá thì thay danh sách top.
  const [q, setQ] = useState('');
  const term = q.trim();
  const found = useLoad(() => (term.length >= 2 && !(period === 'SUBJECT' && !sid) ? searchLeaderboard(term, period, sid) : Promise.resolve(undefined)), [term, period, sid]);
  const list = term.length >= 2 ? found.data?.entries ?? [] : data?.entries ?? [];
  return (
    <>
      <SectionHead title="Xếp hạng" />
      <Segmented value={period} onChange={setPeriod} options={[{ value: 'SEMESTER', label: 'Học kỳ' }, { value: 'SUBJECT', label: 'Môn học' }]} />
      {period === 'SUBJECT' ? <Row>{subjects.data?.map((s) => <Chip key={s.id} label={s.name} active={sid === s.id} onPress={() => setSubject(s.id)} />)}</Row> : null}
      <Field label="" value={q} onChangeText={setQ} placeholder="Tìm người trong bảng xếp hạng (tên hoặc MSSV)…" accessibilityLabel="Tìm người trong bảng xếp hạng" />
      {term.length >= 2 && found.loading ? <Loading /> : null}
      {term.length >= 2 && found.error ? <ErrorBox message={found.error} onRetry={found.reload} /> : null}
      {loading && !data ? <Loading /> : error ? <ErrorBox message={error} onRetry={reload} /> : (
        <>
          <Card style={{ padding: 0, overflow: 'hidden' }}>
            {!list.length ? <Empty icon="trophy-outline" text={term.length >= 2 ? `Không tìm thấy ai khớp “${term}”.` : 'Chưa có ai trên bảng xếp hạng.'} /> : list.map((e) => (
              <Row key={e.userId} style={{ padding: 14, borderBottomWidth: 1, borderBottomColor: glass.edge, backgroundColor: e.isMe ? colors.primarySoft : 'transparent', flexWrap: 'nowrap' }}>
                <Text style={{ width: 34, fontSize: font.md, textAlign: 'center', fontWeight: '600', color: medalColor[e.rank - 1] ?? colors.muted }}>{e.rank}</Text>
                <View style={{ flex: 1 }}><Text style={{ fontWeight: '600', color: colors.text }}>{e.name}{e.isMe ? ' (bạn)' : ''}</Text>{e.userCode ? <Muted>{e.userCode}</Muted> : null}</View>
                <Text style={{ fontWeight: '600', color: colors.primary, fontSize: font.md }}>{e.points} đ</Text>
              </Row>
            ))}
          </Card>
          {data?.myRank && !list.some((e) => e.isMe) ? <Muted>Bạn đang hạng #{data.myRank.rank} · {data.myRank.points} điểm</Muted> : null}
        </>
      )}
    </>
  );
}
