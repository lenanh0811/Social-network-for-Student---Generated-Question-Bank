import { Platform, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { Text } from '@/components/text';
import { colors, font, radius } from '@/theme';

/** Ô nhập có nhãn và dòng báo lỗi. */
export function Field({ label, error, ...p }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        {...p}
        style={[styles.input, p.multiline && { minHeight: 88, textAlignVertical: 'top' }, !!error && { borderColor: colors.danger }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
      />
      {error ? <Text style={{ color: colors.danger, fontSize: font.xs }}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: font.sm, fontWeight: '600', color: colors.text },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 12, minHeight: 42, fontSize: font.md, backgroundColor: colors.card, color: colors.text },
});
