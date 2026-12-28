import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, useNavigation, usePreventRemove } from 'expo-router';
import { useEffect, useState } from 'react';
import { getMySubmission, listMyClasses, proposeSession, updateMySubmission } from '@/modules/exam-bank/api/client';
import type { CourseClassOption, QuestionDraft } from '@/modules/exam-bank/api/types';
import { emptyDraft, QuestionEditor, validateDraft } from '@/modules/exam-bank/components/question-editor';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { ErrorBox } from '@/components/error-box';
import { confirmAction, notify, toast } from '@/components/feedback';
import { Field } from '@/components/field';
import { H2 } from '@/components/heading';
import { Header } from '@/components/header';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';
import { FooterAction, Screen } from '@/components/screen';
import { colors } from '@/theme';

/** Backend từ chối phiên đề xuất có ít hơn 3 câu hỏi. */
const MIN_QUESTIONS = 3;

/** Dùng chung cho đề xuất mới (API 11) và chỉnh sửa phiên (API 14, khi `id` có giá trị). */
export default function SubmissionForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [classes, setClasses] = useState<CourseClassOption[]>([]);
  const [classId, setClassId] = useState<string>();
  const [classLabel, setClassLabel] = useState('');
  const [qs, setQs] = useState<QuestionDraft[]>([emptyDraft()]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [honest, setHonest] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  /** Đã được phép rời trang: gửi xong thì quay lại, hoặc đi tiếp tới trang người dùng vừa bấm. */
  const [exit, setExit] = useState<() => void>();

  // Đang soạn dở mà bấm sang trang khác: hỏi trước khi bỏ bài soạn (chỉ với phiên mới, vì phiên cũ vẫn còn bản đã lưu).
  const navigation = useNavigation();
  const dirty = !id && !exit && (!!title.trim() || !!content.trim() || qs.some((q) => !!q.content.trim() || q.options.some((o) => !!o.trim())));
  usePreventRemove(dirty, ({ data }) => {
    const leave = () => setExit(() => () => navigation.dispatch(data.action));
    confirmAction('Rời trang?', 'Bạn chưa gửi đề xuất này. Rời trang thì phần đang soạn sẽ mất.', 'Rời trang', leave, 'Ở lại');
  });
  // Chờ lần vẽ sau (đã thôi chặn) rồi mới rời, nếu không sẽ bị chính phần chặn ở trên giữ lại.
  useEffect(() => { exit?.(); }, [exit]);

  useEffect(() => {
    (async () => {
      try {
        if (id) {
          const s = await getMySubmission(id);
          setTitle(s.title); setContent(s.content ?? ''); setClassId(s.courseClassId);
          setClassLabel([s.subject, s.className].filter(Boolean).join(' · '));
          setQs(s.questions.map((q) => ({
            id: q.id, source: q.source, confidence: q.confidence ?? 2, content: q.content, imageUrls: q.imageUrls, options: q.options,
            correctIndex: q.correctIndex, explanation: q.explanation ?? '',
          })));
        } else {
          const list = (await listMyClasses()).filter((c) => c.canPropose);
          setClasses(list);
          setClassId((cur) => cur ?? list.find((c) => c.activeSemester)?.id ?? list[0]?.id);
        }
      } catch (e) { setError((e as Error).message); } finally { setLoading(false); }
    })();
  }, [id]);

  const submit = async () => {
    setShowErrors(true);
    if (!honest) return notify('Chưa xác nhận cam kết', 'Hãy đánh dấu ô cam kết khai báo trung thực nguồn gốc câu hỏi ở cuối trang.');
    if (!title.trim() || qs.some((q) => validateDraft(q))) return notify('Còn thiếu thông tin', 'Hãy điền đủ tiêu đề phiên và các câu hỏi. Những ô còn thiếu được đánh dấu đỏ.');
    if (!id && qs.length < MIN_QUESTIONS) return notify('Chưa đủ câu hỏi', `Mỗi phiên cần ít nhất ${MIN_QUESTIONS} câu hỏi, bạn mới soạn ${qs.length} câu. Bấm “Thêm câu hỏi” ở cuối trang để soạn tiếp.`);
    if (!id && !classId) return notify('Chưa chọn lớp', 'Hãy chọn lớp học phần để đề xuất.');
    setBusy(true);
    try {
      if (id) await updateMySubmission(id, { title, content, sourceUrl, questions: qs });
      else await proposeSession({ title, content, sourceUrl, courseClassId: classId!, questions: qs });
      toast(id ? 'Đã cập nhật phiên đề xuất.' : 'Đã gửi đề xuất, vui lòng chờ giảng viên duyệt.');
      setExit(() => () => router.back());
    } catch (e) { notify(id ? 'Không lưu được thay đổi' : 'Không gửi được đề xuất', (e as Error).message); } finally { setBusy(false); }
  };

  if (loading) return <Screen><Header title="Đề xuất câu hỏi" /><Loading /></Screen>;
  return (
    <Screen footer={<FooterAction><Button full title={id ? 'Lưu thay đổi' : 'Gửi đề xuất'} icon="send" loading={busy} disabled={!!error && !id && !classes.length} onPress={submit} /></FooterAction>}>
      <Header title={id ? 'Chỉnh sửa phiên gửi' : 'Đề xuất câu hỏi'} />
      {error ? <ErrorBox message={error} /> : null}
      <Card>
        <Field label="Tiêu đề phiên" value={title} onChangeText={setTitle} placeholder="VD: Ôn tập chương 3" error={showErrors && !title.trim() ? 'Bắt buộc' : undefined} />
        <Field label="Mô tả (không bắt buộc)" value={content} onChangeText={setContent} multiline placeholder="Phiên này gồm những nội dung gì?" />
        <Field label="Link nguồn tham khảo (không bắt buộc)" value={sourceUrl} onChangeText={setSourceUrl} autoCapitalize="none" keyboardType="url" placeholder="https://..." />
        <Muted>Lớp học phần</Muted>
        {id ? <Row><Chip label={classLabel || 'Lớp học phần của phiên'} active /></Row> : classes.length ? (
          <Row>{classes.map((c) => <Chip key={c.id} label={`${c.subjectName} · ${c.classCode}`} active={classId === c.id} onPress={() => setClassId(c.id)} />)}</Row>
        ) : <Muted>Bạn chưa có lớp học phần nào được phép đề xuất câu hỏi.</Muted>}
      </Card>
      {qs.map((q, i) => (
        <Card key={i}>
          <Row style={{ justifyContent: 'space-between' }}>
            <H2>Câu hỏi {i + 1}</H2>
            {qs.length > 1 ? <Ionicons name="trash-outline" size={22} color={colors.danger} onPress={() => setQs(qs.filter((_, k) => k !== i))} /> : null}
          </Row>
          <QuestionEditor showSource value={q} showErrors={showErrors} onChange={(d) => setQs(qs.map((x, k) => (k === i ? d : x)))} />
        </Card>
      ))}
      <Card onPress={() => setHonest(!honest)}>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Ionicons name={honest ? 'checkbox' : 'square-outline'} size={26} color={honest ? colors.primary : colors.muted} />
          <Muted>Tôi cam kết đã khai báo trung thực nguồn gốc (tự làm hoặc AI tạo) của từng câu hỏi.</Muted>
        </Row>
      </Card>
      <Row>
        <Button title="Thêm câu hỏi" icon="add-circle-outline" variant="outline" onPress={() => setQs([...qs, emptyDraft()])} />
        {!id && qs.length < MIN_QUESTIONS ? <Muted>Cần ít nhất {MIN_QUESTIONS} câu hỏi (đang có {qs.length}).</Muted> : null}
      </Row>
    </Screen>
  );
}
