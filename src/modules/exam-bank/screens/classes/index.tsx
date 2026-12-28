import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { Text } from '@/components/text';
import { listLecturerClasses } from '@/modules/exam-bank/api/client';
import { Badge } from '@/components/badge';
import { Card } from '@/components/card';
import { Empty } from '@/components/empty';
import { ErrorBox } from '@/components/error-box';
import { Header } from '@/components/header';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { useLoad } from '@/hooks/use-load';
import { colors, font } from '@/theme';
import { go } from '@/utils/navigation';

/** Lớp học phần tôi phụ trách (GET /lecturer/course-classes/my-classes); bấm để xem chi tiết và sinh viên. */
export default function LecturerClasses() {
  const { data, loading, error, reload } = useLoad(listLecturerClasses);
  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <Header title="Lớp học phần" />
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {loading && !data ? <Loading /> : null}
      {data && !data.length ? <Card><Empty icon="school-outline" text="Bạn chưa được phân công lớp học phần nào." /></Card> : null}
      {data?.map((c) => (
        <Card key={c.id} onPress={() => go(`/exam-bank/class/${c.id}`)}>
          <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontSize: font.lg, fontWeight: '700', color: colors.text }}>{c.classCode} · {c.subjectName}</Text>
              <Row>
                <Muted>{c.semesterName}</Muted>
                {c.activeSemester ? <Badge label="Học kỳ hiện tại" fg={colors.success} bg={colors.successSoft} /> : null}
              </Row>
              {c.totalStudents !== undefined ? <Muted>{c.totalStudents} sinh viên</Muted> : null}
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.muted} />
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
