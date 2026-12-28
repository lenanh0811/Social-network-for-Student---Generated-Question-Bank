import { useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/text';
import { listLecturerClasses } from '@/modules/exam-bank/api/client';
import { createTopic, listManagedTopics, updateTopic, type Topic } from '@/modules/exam-bank/api/extra';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { Field } from '@/components/field';
import { H2 } from '@/components/heading';
import { Header } from '@/components/header';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { useLoad } from '@/hooks/use-load';
import { colors, font } from '@/theme';

/**
 * Quản lý chủ đề của môn học (giảng viên):
 * GET / POST /lecturer/subjects/{subjectId}/topics · PUT …/topics/{topicId} (đổi tên, ngừng / dùng lại; gửi kèm `version`).
 */
export default function Topics() {
  const classes = useLoad(listLecturerClasses);
  const mine = classes.data ?? [];
  const subjects = mine.filter((c, i) => mine.findIndex((x) => x.subjectId === c.subjectId) === i);
  const [subjectId, setSubjectId] = useState<string>();
  const sid = subjectId ?? subjects[0]?.subjectId;
  const topics = useLoad(() => (sid ? listManagedTopics(sid) : Promise.resolve([])), [sid]);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string>();

  const add = async () => {
    if (!sid || !name.trim()) return;
    setBusy(true); setErr(undefined);
    try { const t = await createTopic(sid, name); topics.setData((list) => [...(list ?? []), t]); setName(''); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <Screen onRefresh={topics.reload} refreshing={topics.loading && !!topics.data}>
      <Header title="Chủ đề môn học" />
      {classes.error ? <ErrorBox message={classes.error} onRetry={classes.reload} /> : null}
      {classes.loading && !classes.data ? <Loading /> : null}
      {classes.data && !subjects.length ? <Card><Empty icon="pricetags-outline" text="Bạn chưa phụ trách môn học nào trong học kỳ hiện tại." /></Card> : null}
      {subjects.length ? (
        <Card>
          <Muted>Môn học</Muted>
          <Row>{subjects.map((s) => <Chip key={s.subjectId} label={s.subjectName} active={sid === s.subjectId} onPress={() => setSubjectId(s.subjectId)} />)}</Row>
          <Field label="Thêm chủ đề mới" value={name} onChangeText={setName} onSubmitEditing={add} placeholder="VD: Chương 3 – Giao thức HTTP" />
          <Button title="Thêm chủ đề" icon="add" disabled={!name.trim()} loading={busy} onPress={add} />
          {err ? <Text style={{ color: colors.danger }}>{err}</Text> : null}
        </Card>
      ) : null}
      {sid ? <H2>Chủ đề của môn{topics.data ? ` (${topics.data.length})` : ''}</H2> : null}
      {topics.error ? <ErrorBox message={topics.error} onRetry={topics.reload} /> : null}
      {sid && topics.loading && !topics.data ? <Loading /> : null}
      {topics.data && sid && !topics.data.length ? <Card><Empty icon="pricetags-outline" text="Môn này chưa có chủ đề nào." /></Card> : null}
      {sid && topics.data?.map((t) => (
        <TopicRow key={t.id} t={t} subjectId={sid} onChange={(next) => topics.setData((list) => list?.map((x) => (x.id === t.id ? next : x)))} />
      ))}
    </Screen>
  );
}

function TopicRow({ t, subjectId, onChange }: { t: Topic; subjectId: string; onChange: (t: Topic) => void }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(t.name);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string>();
  const save = async (patch: { name?: string; active?: boolean }) => {
    setBusy(true); setErr(undefined);
    try { onChange(await updateTopic(subjectId, t, patch)); setEditing(false); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <Card style={{ opacity: t.active ? 1 : 0.7 }}>
      {editing ? (
        <View style={{ gap: 8 }}>
          <Field label="Tên chủ đề" value={name} onChangeText={setName} onSubmitEditing={() => save({ name })} />
          <Row>
            <Button small title="Lưu" loading={busy} disabled={!name.trim()} onPress={() => save({ name })} />
            <Button small variant="outline" title="Huỷ" onPress={() => { setEditing(false); setName(t.name); }} />
          </Row>
        </View>
      ) : (
        <Row style={{ justifyContent: 'space-between' }}>
          <Row>
            <Text style={{ fontSize: font.lg, fontWeight: '600', color: colors.text }}>{t.name}</Text>
            {t.active ? null : <Badge label="Đã ngừng sử dụng" fg={colors.muted} bg={colors.secondary} />}
          </Row>
          <Row>
            <Button small variant="outline" icon="pencil" title="Đổi tên" onPress={() => setEditing(true)} />
            <Button small variant={t.active ? 'outline' : 'soft'} title={t.active ? 'Ngừng dùng' : 'Dùng lại'} loading={busy} onPress={() => save({ active: !t.active })} />
          </Row>
        </Row>
      )}
      {err ? <Text style={{ color: colors.danger }}>{err}</Text> : null}
    </Card>
  );
}
