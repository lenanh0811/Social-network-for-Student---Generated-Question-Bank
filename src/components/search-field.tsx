import { Ionicons } from '@expo/vector-icons';
import { Platform, Pressable, TextInput, View } from 'react-native';
import { hoverFade, smooth } from '@/components/interaction';
import { colors, font, radius } from '@/theme';

/** Ô tìm kiếm tròn. `onCard`: nằm trên nền trắng (cột trái, thẻ) thì nền xám; nằm trên nền xám của trang thì nền trắng. */
export function SearchField({ value, onChange, placeholder, label, onSubmit, onCard = true }: {
  value: string; onChange: (v: string) => void; placeholder: string; label: string; onSubmit?: () => void; onCard?: boolean;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: onCard ? colors.bg : colors.card }}>
      <Ionicons name="search" size={18} color={colors.muted} />
      <TextInput
        value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={colors.muted}
        accessibilityLabel={label} returnKeyType="search" onSubmitEditing={onSubmit}
        style={[{ flex: 1, fontSize: font.md, color: colors.text, padding: 0, minWidth: 0 }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
      />
      {value ? (
        <Pressable onPress={() => onChange('')} hitSlop={8} accessibilityRole="button" accessibilityLabel="Xoá từ khoá" style={(st) => [smooth, hoverFade(st)]}>
          <Ionicons name="close-circle" size={18} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}
