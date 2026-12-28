import { useState } from "react";
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { hideConversation } from "@/modules/messaging-notification/api/extra";
import type { ConversationItemData } from "@/modules/messaging-notification/api/types/types";
import { Dialog } from "@/modules/messaging-notification/components/dialog";
import { colors, font } from '@/theme';

/** Tuỳ chọn của cuộc trò chuyện 1-1: ẩn vào kho bí mật. */
export function ConversationInfoModal({ conversation, visible, onClose, onHidden }: {
  conversation: ConversationItemData; visible: boolean; onClose: () => void;
  /** Đã ẩn cuộc trò chuyện: đóng khung chat và tải lại danh sách. */
  onHidden: (message: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const hide = async () => {
    setBusy(true); setError("");
    try {
      await hideConversation(conversation.id);
      onHidden("Đã chuyển cuộc trò chuyện vào kho ẩn.");
    } catch (e) { setError((e as Error).message); setBusy(false); }
  };

  return (
    <Dialog visible={visible} title="Tuỳ chọn cuộc trò chuyện" onClose={onClose}>
      <View style={{ alignItems: "center", gap: 6 }}>
        <Avatar name={conversation.name} uri={conversation.avatarUrl} size={72} />
        <Text style={s.name}>{conversation.name}</Text>
      </View>
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
      <View style={s.divider} />
      <Button full variant="outline" icon="eye-off" title="Ẩn cuộc trò chuyện vào kho bí mật" loading={busy} onPress={hide} />
    </Dialog>
  );
}

const s = StyleSheet.create({
  name: { fontSize: font.xl, fontWeight: "700", color: colors.text, textAlign: "center" },
  divider: { height: 1, backgroundColor: colors.hoverOnBg },
});
