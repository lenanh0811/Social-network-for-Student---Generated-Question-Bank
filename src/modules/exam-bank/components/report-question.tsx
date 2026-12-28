import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/text';
import { reportQuestion } from '@/modules/exam-bank/api/client';
import type { Question } from '@/modules/exam-bank/api/types';
import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { smooth, hoverBg, hoverFill } from '@/components/interaction';
import { Muted } from '@/components/muted';
import { Row } from '@/components/row';
import { colors, radius } from '@/theme';
import { LETTERS } from './question-card';

const MAX = 500; // ReportQuestionRequest.description: tối đa 500 ký tự

type Kind = 'answer' | 'content';

/**
 * Báo lỗi câu hỏi cho giảng viên (PUT /questions/{id}/report, gửi lại sẽ cập nhật báo lỗi cũ).
 * Backend chỉ nhận một đoạn mô tả, nên đáp án đề xuất được ghi rõ vào đầu nội dung để giảng viên đọc được ngay.
 */
export function ReportQuestion({ q, suggest, onClose }: {
  q: Question;
  /** Đáp án gợi ý chọn sẵn (thường là đáp án người dùng đã chọn). */
  suggest?: number;
  onClose?: () => void;
}) {
  const [kind, setKind] = useState<Kind>('answer');
  const [pick, setPick] = useState<number | undefined>(suggest !== undefined && suggest >= 0 && suggest !== q.correctIndex ? suggest : undefined);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string }>();

  const head = kind === 'answer' && pick !== undefined
    ? `[Sai đáp án] Đáp án đúng phải là ${LETTERS[pick]}: "${q.options[pick]}"${q.correctIndex >= 0 ? ` (hệ thống đang ghi ${LETTERS[q.correctIndex]})` : ''}.`
    : kind === 'content' ? '[Sai đề / đề mơ hồ]' : '';
  const body = [head, reason.trim()].filter(Boolean).join(' Lý do: ').slice(0, MAX);
  const ready = kind === 'answer' ? pick !== undefined : !!reason.trim();

  const send = async () => {
    setBusy(true); setMsg(undefined);
    try {
      await reportQuestion(q.id, body);
      setMsg({ ok: true, t: 'Đã gửi báo lỗi cho giảng viên. Nếu được xác nhận, bạn sẽ được cộng điểm.' });
    } catch (e) { setMsg({ ok: false, t: (e as Error).message }); } finally { setBusy(false); }
  };

  if (msg?.ok) return <Text style={{ color: colors.success, fontWeight: '600' }}>{msg.t}</Text>;

  return (
    <View style={{ gap: 10, padding: 12, borderRadius: radius.md, backgroundColor: colors.bg }}>
      <Text style={{ fontWeight: '700', color: colors.text }}>Báo lỗi câu hỏi</Text>
      {q.myReport !== undefined ? <Muted>Bạn đã báo lỗi câu này{q.myReport ? `: “${q.myReport}”` : ''}. Gửi lại sẽ cập nhật nội dung cũ.</Muted> : null}
      <Row>
        <Chip on={kind === 'answer'} label="Sai đáp án" onPress={() => setKind('answer')} />
        <Chip on={kind === 'content'} label="Sai đề / mơ hồ" onPress={() => setKind('content')} />
      </Row>
      {kind === 'answer' ? (
        <>
          <Muted>Theo bạn, đáp án đúng phải là:</Muted>
          <Row>
            {q.options.map((o, i) => (
              <Chip key={i} on={pick === i} label={LETTERS[i]} disabled={i === q.correctIndex} onPress={() => setPick(i)} />
            ))}
          </Row>
          {pick !== undefined ? <Muted>{LETTERS[pick]}. {q.options[pick]}</Muted> : null}
        </>
      ) : null}
      <Field
        label={kind === 'answer' ? 'Giải thích (không bắt buộc)' : 'Mô tả lỗi'} value={reason} onChangeText={setReason} multiline
        placeholder={kind === 'answer' ? 'VD: Mã 404 là Not Found, không phải yêu cầu thành công.' : 'VD: Đề bài thiếu dữ kiện, có hai đáp án cùng đúng...'}
      />
      {body ? <Muted>Nội dung gửi giảng viên ({body.length}/{MAX}): {body}</Muted> : null}
      {msg ? <Text style={{ color: colors.danger, fontWeight: '600' }}>{msg.t}</Text> : null}
      <Row>
        {onClose ? <Button small variant="outline" title="Huỷ" onPress={onClose} /> : null}
        <Button small variant="danger" icon="flag" title="Gửi báo lỗi" disabled={!ready} loading={busy} onPress={send} />
      </Row>
    </View>
  );
}

function Chip({ on, label, disabled, onPress }: { on: boolean; label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="radio" accessibilityState={{ checked: on, disabled }}
      style={(st) => [smooth, {
        minWidth: 40, paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill, alignItems: 'center', borderWidth: 1,
        borderColor: on ? colors.primary : colors.border, opacity: disabled ? 0.4 : 1,
      }, on ? hoverFill(st, colors.primary) : hoverBg(st, { base: colors.card })]}>
      <Text style={{ fontWeight: '600', color: on ? colors.onPrimary : colors.text }}>{label}</Text>
    </Pressable>
  );
}
