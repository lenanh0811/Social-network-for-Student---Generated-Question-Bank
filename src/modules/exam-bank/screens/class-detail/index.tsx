import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/text';
import { assignStudents, getCourseClass, listActiveLecturers, listClassStudents, type AssignResult } from '@/modules/exam-bank/api/extra';
import { Avatar } from '@/components/avatar';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { Field } from '@/components/field';
import { SearchField } from '@/components/search-field';
import { H1, H2 } from '@/components/heading';
import { Header } from '@/components/header';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { useLoad } from '@/hooks/use-load';
import { colors, font } from '@/theme';
import { fmtDate } from '@/utils/format-date';
import { go } from '@/utils/navigation';

/**
 * Chi tiết lớp học phần (giảng viên):
 * GET /lecturer/course-classes/{id} · GET …/students · POST …/students (thêm theo MSSV) · GET /lecturer/course-classes/lecturers.
 */
export default function ClassDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const info = useLoad(() => getCourseClass(id), [id]);
  const students = useLoad(() => listClassStudents(id), [id]);
  const lecturers = useLoad(listActiveLecturers);
  const [codes, setCodes] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AssignResult>();
  const [err, setErr] = useState<string>();
  const [filter, setFilter] = useState('');

  // Nhập nhiều MSSV, phân cách bằng dấu phẩy, khoảng trắng hoặc xuống dòng.
  const list = [...new Set(codes.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean))];
  const assign = async () => {
    setBusy(true); setErr(undefined); setResult(undefined);
    try { setResult(await assignStudents(id, list)); setCodes(''); students.reload(); info.reload(); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  const c = info.data;
  const f = filter.trim().toLowerCase();
  const shown = (students.data ?? []).filter((s) => !f || s.name.toLowerCase().includes(f) || s.code.toLowerCase().includes(f));
  const lecturer = lecturers.data?.find((l) => l.name === c?.lecturerName);

  return (
    <Screen onRefresh={() => { info.reload(); students.reload(); }} refreshing={info.loading && !!info.data}>
      <Header title="Lớp học phần" />
      {info.error ? <ErrorBox message={info.error} onRetry={info.reload} /> : null}
      {!c && info.loading ? <Loading /> : null}
      {c ? (
        <Card>
          <H1>{c.classCode}</H1>
          <Text style={{ color: colors.text, fontSize: font.md }}>{[c.subjectCode, c.subjectName].filter(Boolean).join(' · ')}</Text>
          <Row>
            {c.semesterName ? <Muted>{c.semesterName}</Muted> : null}
            {c.activeSemester ? <Badge label="Học kỳ hiện tại" fg={colors.success} bg={colors.successSoft} /> : null}
          </Row>
          <Muted>Giảng viên: {c.lecturerName ?? 'Chưa có'}{lecturer?.email ? ` · ${lecturer.email}` : ''}{lecturer?.faculty ? ` · ${lecturer.faculty}` : ''}</Muted>
          <Muted>{c.totalStudents} sinh viên{c.createdAt ? ` · Tạo ngày ${fmtDate(c.createdAt)}` : ''}</Muted>
        </Card>
      ) : null}

      <Card>
        <H2>Thêm sinh viên vào lớp</H2>
        <Field label="Mã số sinh viên" value={codes} onChangeText={setCodes} multiline placeholder="Nhập một hoặc nhiều MSSV, cách nhau bằng dấu phẩy hoặc xuống dòng" />
        <Button title={list.length ? `Thêm ${list.length} sinh viên` : 'Thêm sinh viên'} icon="person-add" disabled={!list.length} loading={busy} onPress={assign} />
        {err ? <Text style={{ color: colors.danger }}>{err}</Text> : null}
        {result ? (
          <View style={{ gap: 2 }}>
            <Text style={{ color: colors.success, fontWeight: '600' }}>Đã thêm {result.enrolled} sinh viên.</Text>
            {result.alreadyEnrolled ? <Muted>{result.alreadyEnrolled} sinh viên đã có trong lớp từ trước.</Muted> : null}
            {result.notFound ? <Text style={{ color: colors.danger }}>Không tìm thấy {result.notFound} mã: {result.notFoundCodes.join(', ')}</Text> : null}
          </View>
        ) : null}
      </Card>

      <H2>Danh sách sinh viên{students.data ? ` (${students.data.length})` : ''}</H2>
      <SearchField onCard={false} value={filter} onChange={setFilter} placeholder="Lọc theo tên hoặc MSSV" label="Lọc sinh viên" />
      {students.error ? <ErrorBox message={students.error} onRetry={students.reload} /> : null}
      {students.loading && !students.data ? <Loading /> : null}
      {students.data && !shown.length ? <Card><Empty icon="people-outline" text={f ? 'Không có sinh viên nào khớp.' : 'Lớp chưa có sinh viên nào.'} /></Card> : null}
      {shown.length ? (
        <Card style={{ padding: 8, gap: 0 }}>
          {shown.map((s) => (
            <Card key={s.userId} onPress={() => go(`/users/${s.userId}`)} style={{ borderWidth: 0, shadowOpacity: 0, padding: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar name={s.name} size={40} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '600', color: colors.text }}>{s.name} · {s.code}</Text>
                <Muted>{[s.className, s.major, s.email].filter(Boolean).join(' · ')}</Muted>
              </View>
              {s.enrolledAt ? <Muted>{fmtDate(s.enrolledAt)}</Muted> : null}
            </Card>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
