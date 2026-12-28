import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/text';
import { smooth, type Interaction } from '@/components/interaction';
import { colors, font, radius } from '@/theme';
import { LETTERS } from './question-card';

/**
 * Một đáp án trắc nghiệm có thể bấm chọn.
 * `verdict` chỉ có sau khi chấm: 'correct' = đáp án đúng, 'wrong' = lựa chọn sai của người làm.
 */
export function OptionButton({ index, text, selected, verdict, disabled, onPress }: {
  index: number; text: string; selected: boolean; verdict?: 'correct' | 'wrong'; disabled?: boolean; onPress: () => void;
}) {
  const accent = verdict === 'correct' ? colors.success : verdict === 'wrong' ? colors.danger : selected ? colors.primary : undefined;
  const soft = verdict === 'correct' ? colors.successSoft : verdict === 'wrong' ? colors.dangerSoft : selected ? colors.primarySoft : colors.card;
  return (
    <Pressable
      disabled={disabled} onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: selected, disabled }}
      style={(st) => [smooth, {
        flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderRadius: radius.md, borderWidth: 1.5,
        borderColor: accent ?? colors.border,
        backgroundColor: !accent && !disabled && (st as Interaction).hovered ? colors.hover : soft,
      }]}
    >
      <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: accent ?? colors.bg }}>
        <Text style={{ fontWeight: '600', color: accent ? colors.onPrimary : colors.text }}>{LETTERS[index]}</Text>
      </View>
      <Text style={{ flex: 1, fontSize: font.md, color: colors.text }}>{text}</Text>
      {verdict === 'correct' ? <Ionicons name="checkmark-circle" size={22} color={colors.success} />
        : verdict === 'wrong' ? <Ionicons name="close-circle" size={22} color={colors.danger} /> : null}
    </Pressable>
  );
}
