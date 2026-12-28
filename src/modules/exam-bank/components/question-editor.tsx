import { Ionicons } from '@expo/vector-icons';
import { Pressable, TextInput, View } from 'react-native';
import { hoverFade, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import type { QuestionDraft } from '@/modules/exam-bank/api/types';
import { colors, font, radius } from '@/theme';
import { ImageGrid } from '@/components/image-grid';
import { QuestionImagesField } from './question-images';
import { LETTERS } from './question-card';
import { Chip } from '@/components/chip';
import { Field } from '@/components/field';
import { Row } from '@/components/row';

export const emptyDraft = (): QuestionDraft => ({ source: 'self', confidence: 2, content: '', options: ['', '', '', ''], correctIndex: 0, explanation: '', });

/** Mức tự tin 0–4 (confidence). */
const CONFIDENCE = ['Không chắc', 'Hơi chắc', 'Khá chắc', 'Rất chắc', 'Chắc chắn'];

export const validateDraft = (d: QuestionDraft) =>
  !d.content.trim() ? 'Nhập nội dung câu hỏi'
    : d.options.some((o) => !o.trim()) ? 'Điền đủ các đáp án'
    : null;

/** Form soạn một câu hỏi trắc nghiệm: nội dung, các đáp án (chọn đáp án đúng), giải thích. Sinh viên (showSource) có thêm nguồn gốc và mức tự tin. */
export function QuestionEditor({ value, onChange, showErrors, showSource }: { value: QuestionDraft; onChange: (d: QuestionDraft) => void; showErrors?: boolean; showSource?: boolean }) {
  const set = <K extends keyof QuestionDraft>(k: K, v: QuestionDraft[K]) => onChange({ ...value, [k]: v });
  const setOpt = (i: number, t: string) => set('options', value.options.map((o, k) => (k === i ? t : o)));
  return (
    <View style={{ gap: 12 }}>
      {showSource ? (
        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: font.sm, fontWeight: '600', color: colors.text }}>Nguồn gốc câu hỏi (khai báo trung thực)</Text>
          <Row>
            <Chip icon="create-outline" label="Tự làm" active={value.source === 'self'} onPress={() => set('source', 'self')} />
            <Chip icon="sparkles-outline" label="AI tạo" active={value.source === 'ai'} onPress={() => set('source', 'ai')} />
          </Row>
          <Text style={{ fontSize: font.xs, color: colors.muted }}>Thông tin này được ẩn với giảng viên.</Text>
        </View>
      ) : null}
      <Field label="Nội dung câu hỏi" multiline value={value.content} onChangeText={(t) => set('content', t)} placeholder="Nhập câu hỏi..."
        error={showErrors && !value.content.trim() ? 'Bắt buộc' : undefined} />
      {/* API sửa câu hỏi của giảng viên không có trường ảnh, nên ở đó chỉ xem được. */}
      {showSource ? <QuestionImagesField urls={value.imageUrls ?? []} onChange={(urls) => set('imageUrls', urls)} /> : <ImageGrid urls={value.imageUrls ?? []} height={240} />}
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: font.sm, fontWeight: '600', color: colors.text }}>Các đáp án (chạm vòng tròn để chọn đáp án đúng)</Text>
        {value.options.map((o, i) => (
          <Row key={i} style={{ flexWrap: 'nowrap' }}>
            <Pressable onPress={() => set('correctIndex', i)} hitSlop={8} style={(st) => [smooth, hoverFade(st)]}>
              <Ionicons name={value.correctIndex === i ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={value.correctIndex === i ? colors.success : colors.muted} />
            </Pressable>
            <Text style={{ fontWeight: '600', width: 16 }}>{LETTERS[i]}</Text>
            <TextInput
              value={o} onChangeText={(t) => setOpt(i, t)} placeholder={`Đáp án ${LETTERS[i]}`} placeholderTextColor={colors.muted}
              style={{ flex: 1, borderWidth: 1, borderColor: showErrors && !o.trim() ? colors.danger : colors.border, borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 12, fontSize: font.md, backgroundColor: colors.card, color: colors.text }}
            />
          </Row>
        ))}
      </View>
      <Field label="Giải thích (không bắt buộc)" multiline value={value.explanation} onChangeText={(t) => set('explanation', t)} placeholder="Vì sao đáp án này đúng?" />
      {showSource ? (
        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: font.sm, fontWeight: '600', color: colors.text }}>Mức độ tự tin của bạn về câu hỏi này</Text>
          <Row>
            {CONFIDENCE.map((l, i) => <Chip key={i} label={`${i} · ${l}`} active={value.confidence === i} onPress={() => set('confidence', i)} />)}
          </Row>
        </View>
      ) : null}
    </View>
  );
}
