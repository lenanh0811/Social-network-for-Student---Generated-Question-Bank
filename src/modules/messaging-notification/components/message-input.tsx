import { useState } from "react";
import { View, TextInput, Pressable, StyleSheet } from "react-native";
import { hoverFill, smooth } from '@/components/interaction';
import { Ionicons } from "@expo/vector-icons";
import { colors, font, glass, radius } from '@/theme';

type Props = {
  onSend: (text: string) => void;
  onTypingChange?: (typing: boolean) => void;
};

export function MessageInput({ onSend, onTypingChange }: Props) {
  const [text, setText] = useState("");
  const canSend = text.trim().length > 0;

  const submit = () => {
    if (!canSend) return;
    onSend(text.trim());
    setText("");
    onTypingChange?.(false);
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Aa"
        placeholderTextColor={colors.muted}
        value={text}
        onChangeText={(value) => {
          setText(value);
          onTypingChange?.(value.trim().length > 0);
        }}
        onSubmitEditing={submit}
        onBlur={() => onTypingChange?.(false)}
        returnKeyType="send"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Gửi tin nhắn"
        style={(st) => [styles.send, smooth, hoverFill(st, colors.primary), !canSend && styles.sendDisabled]}
        onPress={submit}
        disabled={!canSend}
      >
        <Ionicons name="send" size={18} color={colors.card} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 12,
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    backgroundColor: glass.tintStrong,
    borderWidth: 1,
    borderColor: glass.border,
    color: colors.text,
    fontSize: font.md,
    outlineStyle: "none" as any,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  sendDisabled: { opacity: 0.4 },
});
