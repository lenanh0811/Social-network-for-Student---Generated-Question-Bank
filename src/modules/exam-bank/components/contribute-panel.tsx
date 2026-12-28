import { Ionicons } from '@expo/vector-icons';
import { usePathname } from 'expo-router';
import { View } from 'react-native';
import { listMySubmissions } from '@/modules/exam-bank/api/client';
import type { Session, SessionStatus } from '@/modules/exam-bank/api/types';
import { Button } from '@/components/button';
import { openPage } from '@/components/open-page';
import { cardText, PanelItem, PanelSection, PanelTitle, SidePanel } from '@/components/side-panel-layout';
import { Text } from '@/components/text';
import { useLoad } from '@/hooks/use-load';
import { colors } from '@/theme';
import type { IconName } from '@/types';
import { go } from '@/utils/navigation';

export type Filter = SessionStatus | 'all';
export const FILTERS: { v: Filter; l: string; icon: IconName; empty: string }[] = [
  { v: 'all', l: 'Tất cả phiên gửi', icon: 'albums', empty: 'Bạn chưa gửi phiên câu hỏi nào.' },
  { v: 'pending', l: 'Chờ duyệt', icon: 'time', empty: 'Không có phiên nào đang chờ giảng viên duyệt.' },
  { v: 'reviewing', l: 'Đang duyệt', icon: 'eye', empty: 'Không có phiên nào đang được duyệt.' },
  { v: 'resolved', l: 'Đã xử lý', icon: 'checkmark-done', empty: 'Chưa có phiên nào được xử lý xong.' },
];
const STEPS: [IconName, string, string][] = [
  ['create', 'Soạn câu hỏi', 'Viết câu trắc nghiệm, chọn đáp án đúng, khai báo nguồn.'],
  ['paper-plane', 'Gửi duyệt', 'Mỗi lần gửi là một phiên gồm nhiều câu hỏi.'],
  ['shield-checkmark', 'Giảng viên duyệt', 'Câu được chọn vào ngân hàng đề và tính điểm cho bạn.'],
];
const TIPS = ['Đề rõ ràng, chỉ một đáp án đúng.', 'Đáp án gây nhiễu hợp lý, độ dài tương đương.', 'Có giải thích vì sao đáp án đúng.', 'Khai báo trung thực câu tự làm hay do AI tạo.'];

export const newSubmission = () => go('/exam-bank/submission/form');

/** Nội dung cột trái của mục Đóng góp: nút đề xuất, bộ lọc phiên, quy trình và mẹo. `filter` bỏ trống: không mục nào sáng. */
export function ContributePanel({ sessions, filter, onFilter, composing }: {
  sessions?: Session[]; filter?: Filter; onFilter: (v: Filter) => void;
  /** Đang ở form đề xuất: không cần nút mở form nữa. */
  composing?: boolean;
}) {
  const count = (v: Filter) => (v === 'all' ? sessions?.length : sessions?.filter((s) => s.status === v).length);
  return (
    <>
      <PanelTitle>Đóng góp câu hỏi</PanelTitle>
      {composing ? null : <View style={{ paddingHorizontal: 8 }}><Button title="Đề xuất câu hỏi" icon="add" onPress={newSubmission} /></View>}
      <PanelSection>Phiên của tôi</PanelSection>
      {FILTERS.map((x) => <PanelItem key={x.v} icon={x.icon} label={x.l} count={count(x.v)} active={filter === x.v} onPress={() => onFilter(x.v)} />)}
      <PanelSection>Quy trình đóng góp</PanelSection>
      {STEPS.map(([icon, title, desc], i) => (
        <View key={title} style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 8, alignItems: 'flex-start' }}>
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={icon} size={16} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '600', color: colors.text }}>{i + 1}. {title}</Text>
            <Text style={cardText.meta}>{desc}</Text>
          </View>
        </View>
      ))}
      <PanelSection>Mẹo để câu hỏi được chọn</PanelSection>
      <View style={{ gap: 4, paddingHorizontal: 8 }}>
        {TIPS.map((t) => (
          <View key={t} style={{ flexDirection: 'row', gap: 8 }}>
            <Ionicons name="bulb-outline" size={16} color={colors.accent} style={{ marginTop: 1 }} />
            <Text style={[cardText.meta, { flex: 1, color: colors.text }]}>{t}</Text>
          </View>
        ))}
      </View>
    </>
  );
}

/** Cột trái của các trang con (/exam-bank/submission/*): giống trang Đóng góp, bấm một mục thì về trang đó. */
export function SubmissionPanel() {
  const path = usePathname();
  const { data } = useLoad(() => listMySubmissions());
  return (
    <SidePanel>
      <ContributePanel sessions={data} composing={path.endsWith('/form')} onFilter={(v) => openPage(path, `/contribute?filter=${v}`)} />
    </SidePanel>
  );
}
