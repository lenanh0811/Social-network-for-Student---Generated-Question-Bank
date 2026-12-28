import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View, type ScrollViewInstance } from 'react-native';
import { hoverFill, smooth } from '@/components/interaction';
import { Text } from '@/components/text';
import { aiApply, aiRefine, getCachedQuestion } from '@/modules/exam-bank/api/client';
import { aiRefineStream } from '@/modules/exam-bank/api/extra';
import type { AiSuggestion, ChatMessage } from '@/modules/exam-bank/api/types';
import { LETTERS } from '@/modules/exam-bank/components/question-card';
import { colors, font, glass, radius } from '@/theme';
import { Button } from '@/components/button';
import { ImageGrid } from '@/components/image-grid';
import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { ErrorBox } from '@/components/error-box';
import { GlassBackdrop } from '@/components/glass-backdrop';
import { Glass } from '@/components/glass';
import { Header } from '@/components/header';
import { Muted } from '@/components/muted';
import { Screen } from '@/components/screen';
import { useTopBarHeight } from '@/components/top-bar';
import { Row } from '@/components/row';

const QUICK = ['Diễn đạt rõ ràng, súc tích hơn', 'Làm câu hỏi khó hơn', 'Sửa lỗi chính tả & ngữ pháp', 'Viết lại các đáp án gây nhiễu', 'Thêm giải thích đáp án'];
let mid = 0;
/** Mã cuộc chat gửi kèm để AI nhớ ngữ cảnh các lượt trước. */
const newChatId = (qid: string) => `chat-${qid}-${Date.now().toString(36)}`;

/** GV chat trực tiếp với AI (LLM) để chỉnh sửa / cải thiện văn phong câu hỏi. API 26 (refine) · API 27 (apply). */
export default function QuestionAi() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [, bump] = useState(0);
  useFocusEffect(useCallback(() => bump((n) => n + 1), []));
  const q = getCachedQuestion(id);
  const [msgs, setMsgs] = useState<ChatMessage[]>([{ id: 'hello', from: 'ai', text: 'Xin chào! Hãy cho tôi biết bạn muốn chỉnh câu hỏi này thế nào, tôi sẽ đề xuất một phiên bản mới và tự kiểm định để bạn xem trước.' }]);
  const [text, setText] = useState('');
  const [thinking, setThinking] = useState(false);
  const [applying, setApplying] = useState<string>();
  const [chatId] = useState(() => newChatId(id));
  const scroll = useRef<ScrollViewInstance>(null);
  const top = useTopBarHeight();
  if (!q) return <Screen><Header title="Chat với AI" /><ErrorBox message="Không có dữ liệu câu hỏi." /></Screen>;

  const send = async (t = text) => {
    const msg = t.trim();
    if (!msg || thinking) return;
    setText(''); setThinking(true);
    setMsgs((m) => [...m, { id: `m${++mid}`, from: 'lecturer', text: msg }]);
    // Kết quả cuối (hoặc lời từ chối) thay vào đúng tin nhắn đang chờ.
    const replyId = `m${++mid}`;
    const put = (s: AiSuggestion, preview: boolean) => setMsgs((m) => {
      const next: ChatMessage = s.refusalReason
        ? { id: replyId, from: 'ai', text: s.refusalReason }
        : { id: replyId, from: 'ai', text: preview ? 'Bản xem trước, tôi đang tự kiểm định…' : 'Đây là bản chỉnh sửa tôi đề xuất, bạn xem trước nhé:', suggestion: s, preview };
      return m.some((x) => x.id === replyId) ? m.map((x) => (x.id === replyId ? next : x)) : [...m, next];
    });
    try {
      // Ưu tiên luồng SSE (hiện bản xem trước sớm); môi trường không đọc được luồng thì dùng API thường.
      let failed: string | undefined;
      const streamed = await aiRefineStream(id, msg, {
        onProposal: (s) => put(s, true),
        onComplete: (s) => put(s, false),
        onError: (message) => { failed = message; },
      }, { chatSessionId: chatId }).catch((e: Error) => { failed = e.message; return true; });
      if (!streamed) put(await aiRefine(id, msg, chatId), false);
      if (failed) throw new Error(failed);
    } catch (e) {
      setMsgs((m) => [...m, { id: `m${++mid}`, from: 'ai', text: `Xin lỗi, có lỗi: ${(e as Error).message}` }]);
    } finally { setThinking(false); setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50); }
  };
  /** approve = true: ghi đè câu hỏi bằng bản của AI; false: bỏ qua bản này. */
  const apply = async (mId: string, s: AiSuggestion, approve: boolean) => {
    setApplying(mId);
    try {
      await aiApply(id, s, approve);
      setMsgs((m) => m.map((x) => (x.id === mId ? (approve ? { ...x, applied: true } : { ...x, discarded: true }) : x)));
      bump((n) => n + 1);
    } catch (e) {
      setMsgs((m) => [...m, { id: `m${++mid}`, from: 'ai', text: `Không thực hiện được: ${(e as Error).message}` }]);
    } finally { setApplying(undefined); }
  };

  return (
    <GlassBackdrop>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, paddingTop: top + 16, gap: 12, alignItems: 'center' }} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}>
          <View style={{ width: '100%', maxWidth: 680, gap: 12 }}>
            <Header title="Chat với AI" />
            <Card>
              <Muted>Câu hỏi hiện tại</Muted>
              <Text style={{ fontWeight: '600', fontSize: font.md, color: colors.text }}>{q.content}</Text>
              <ImageGrid urls={q.imageUrls ?? []} height={280} />
              {q.options.map((o, i) => <Text key={i} style={{ color: i === q.correctIndex ? colors.success : colors.text }}>{LETTERS[i]}. {o}{i === q.correctIndex ? '  ✓' : ''}</Text>)}
              {q.explanation ? <Muted>Giải thích: {q.explanation}</Muted> : null}
            </Card>
            {msgs.map((m) => (
              <View key={m.id} style={{ alignItems: m.from === 'lecturer' ? 'flex-end' : 'flex-start' }}>
                <View style={{ maxWidth: '88%', gap: 8 }}>
                  {m.from === 'lecturer' ? (
                    <View style={{ backgroundColor: colors.primary, borderRadius: radius.bubble, borderBottomRightRadius: 6, paddingVertical: 10, paddingHorizontal: 14 }}><Text style={{ color: colors.onPrimary }}>{m.text}</Text></View>
                  ) : (
                    <Glass strong style={{ borderRadius: radius.bubble, borderBottomLeftRadius: 6, padding: 12, gap: 8 }}>
                      <Row style={{ gap: 6 }}><Ionicons name="sparkles" size={16} color={colors.accent} /><Text style={{ fontWeight: '600', color: colors.text }}>AI</Text></Row>
                      <Text style={{ color: colors.text }}>{m.text}</Text>
                      {m.suggestion ? (
                        <View style={{ backgroundColor: colors.card, borderRadius: radius.md, padding: 10, gap: 4, borderWidth: 1, borderColor: glass.edge }}>
                          <Text style={{ fontWeight: '600', color: colors.text }}>{m.suggestion.content}</Text>
                          {m.suggestion.options.map((o, i) => <Text key={i} style={{ color: i === m.suggestion!.correctIndex ? colors.success : colors.text }}>{LETTERS[i]}. {o}</Text>)}
                          {m.suggestion.explanation ? <Muted>Giải thích: {m.suggestion.explanation}</Muted> : null}
                          {m.suggestion.hallucinated ? (
                            <View style={{ backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: 8, gap: 2 }}>
                              <Text style={{ color: colors.danger, fontWeight: '600' }}>Kiểm định phát hiện bản này có thể sai kiến thức. Hãy kiểm tra kỹ trước khi áp dụng.</Text>
                              {m.suggestion.violations.slice(0, 3).map((v, k) => <Text key={k} style={{ color: colors.danger, fontSize: font.sm }}>• {v.detail}</Text>)}
                            </View>
                          ) : m.suggestion.confidence !== undefined ? <Muted>Độ tin cậy kiểm định: {Math.round(m.suggestion.confidence * 100)}%</Muted> : null}
                          {m.preview ? <Muted>Đang kiểm định bản này, nút Áp dụng sẽ hiện khi xong…</Muted>
                            : m.applied ? <Text style={{ color: colors.success, fontWeight: '600' }}>✓ Đã áp dụng vào câu hỏi</Text>
                            : m.discarded ? <Muted>Đã bỏ qua bản này.</Muted>
                            : (
                              <Row>
                                <Button small title="Áp dụng" icon="checkmark" variant="success" loading={applying === m.id} onPress={() => apply(m.id, m.suggestion!, true)} />
                                <Button small title="Bỏ qua" variant="outline" disabled={applying === m.id} onPress={() => apply(m.id, m.suggestion!, false)} />
                              </Row>
                            )}
                        </View>
                      ) : null}
                    </Glass>
                  )}
                </View>
              </View>
            ))}
            {thinking ? <Muted>AI đang soạn câu trả lời…</Muted> : null}
          </View>
        </ScrollView>
        <Glass strong style={{ margin: 10, borderRadius: radius.lg, padding: 8, gap: 8, alignSelf: 'center', width: '100%', maxWidth: 680 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 4 }}>
            {QUICK.map((qk) => <Chip key={qk} label={qk} onPress={() => send(qk)} />)}
          </ScrollView>
          <Row style={{ flexWrap: 'nowrap' }}>
            <TextInput value={text} onChangeText={setText} onSubmitEditing={() => send()} placeholder="Nhắn cho AI: “Viết lại cho dễ hiểu hơn...”" placeholderTextColor={colors.muted}
              style={[{ flex: 1, height: 44, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: colors.bg, color: colors.text, fontSize: font.md }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]} />
            <Pressable onPress={() => send()} disabled={!text.trim() || thinking} accessibilityRole="button" accessibilityLabel="Gửi" style={(st) => [{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', opacity: !text.trim() || thinking ? 0.45 : 1 }, smooth, hoverFill(st, colors.primary)]}>
              <Ionicons name="arrow-up" size={22} color={colors.onPrimary} />
            </Pressable>
          </Row>
        </Glass>
      </KeyboardAvoidingView>
    </GlassBackdrop>
  );
}
