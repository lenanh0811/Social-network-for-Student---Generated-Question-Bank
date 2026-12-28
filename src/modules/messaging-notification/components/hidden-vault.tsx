import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Text } from '@/components/text';
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { hoverBg, smooth, hoverFade } from '@/components/interaction';
import { useAuth } from "@/context/auth";
import { getMe } from "@/modules/auth-user/api/client";
import { toConversationItem } from "@/modules/messaging-notification/api/adapters";
import { listHiddenConversations, lockHidden, setHiddenChatPin, unhideConversation, unlockHidden } from "@/modules/messaging-notification/api/extra";
import type { ConversationItemData } from "@/modules/messaging-notification/api/types/types";
import { Dialog } from "@/modules/messaging-notification/components/dialog";
import { colors, font, radius } from '@/theme';

const onlyDigits = (t: string) => t.replace(/\D/g, "").slice(0, 6);

function PinInput({ label, value, onChange, onSubmit }: { label: string; value: string; onChange: (v: string) => void; onSubmit?: () => void }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        value={value} onChangeText={(t) => onChange(onlyDigits(t))} onSubmitEditing={onSubmit} secureTextEntry keyboardType="number-pad" maxLength={6}
        placeholder="••••••" placeholderTextColor={colors.muted} accessibilityLabel={label}
        style={[s.pin, Platform.OS === "web" && ({ outlineStyle: "none" } as object)]}
      />
    </View>
  );
}

/**
 * Kho trò chuyện ẩn: POST /users/me/hidden-chat-pin (đặt / đổi PIN) · POST /conversations/hidden/unlock · GET /conversations/hidden
 * · PATCH /conversations/{id}/unhide · POST /conversations/hidden/lock.
 */
export function HiddenVault({ visible, onClose, onOpen, onChanged }: {
  visible: boolean; onClose: () => void;
  /** Mở một cuộc trò chuyện ẩn trong khung chat. */
  onOpen: (c: ConversationItemData) => void;
  /** Danh sách thường thay đổi (vừa bỏ ẩn). */
  onChanged: () => void;
}) {
  const { user, setUser } = useAuth();
  const [mode, setMode] = useState<"unlock" | "setPin">(user.hiddenChatPinConfigured === false ? "setPin" : "unlock");
  const [pin, setPin] = useState("");
  const [oldPin, setOldPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [items, setItems] = useState<ConversationItemData[] | null>(null);
  const [expiresAt, setExpiresAt] = useState<string>();
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key); setError(""); setNote("");
    try { await fn(); } catch (e) { setError((e as Error).message); } finally { setBusy(undefined); }
  };
  const unlock = () => run("unlock", async () => {
    const r = await unlockHidden(pin);
    setExpiresAt(r?.expiresAt);
    setItems((await listHiddenConversations()).map(toConversationItem));
    setPin("");
  });
  const savePin = () => run("pin", async () => {
    if (newPin.length !== 6) throw new Error("Mã PIN phải gồm đúng 6 chữ số.");
    if (newPin !== confirm) throw new Error("Hai lần nhập mã PIN mới không khớp.");
    await setHiddenChatPin(newPin, user.hiddenChatPinConfigured ? oldPin : undefined);
    setOldPin(""); setNewPin(""); setConfirm("");
    getMe().then(setUser).catch(() => undefined);
    setMode("unlock"); setNote("Đã lưu mã PIN. Nhập PIN để mở kho.");
  });
  const lock = () => run("lock", async () => { await lockHidden(); setItems(null); setExpiresAt(undefined); setNote("Đã khoá kho trò chuyện ẩn."); });
  const unhide = (c: ConversationItemData) => run(`u${c.id}`, async () => {
    await unhideConversation(c.id);
    setItems((list) => list?.filter((x) => x.id !== c.id) ?? null);
    onChanged();
  });

  return (
    <Dialog visible={visible} title="Kho trò chuyện ẩn" onClose={onClose}>
      {note ? <Text style={{ color: colors.success, fontWeight: "600" }}>{note}</Text> : null}
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
      {items ? (
        <>
          <View style={s.headRow}>
            <Text style={s.muted}>{expiresAt ? `Kho mở tới ${new Date(expiresAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}` : "Kho đang mở"}</Text>
            <Button small variant="outline" icon="lock-closed" title="Khoá kho" loading={busy === "lock"} onPress={lock} />
          </View>
          {!items.length ? <Text style={[s.muted, { textAlign: "center", padding: 16 }]}>Kho đang trống. Muốn ẩn một cuộc trò chuyện, mở nó rồi bấm nút thông tin (chữ i) ở góc phải khung chat.</Text> : null}
          {items.map((c) => (
            <View key={c.id} style={s.row}>
              <Pressable onPress={() => { onOpen(c); onClose(); }} style={(st) => [s.open, smooth, hoverBg(st)]} accessibilityRole="button">
                <Avatar name={c.name} uri={c.avatarUrl} size={44} />
                <View style={{ flex: 1 }}>
                  <Text style={s.name} numberOfLines={1}>{c.name}</Text>
                  <Text style={s.muted} numberOfLines={1}>{c.lastMessage || "Chưa có tin nhắn"}</Text>
                </View>
              </Pressable>
              <Button small variant="soft" title="Bỏ ẩn" loading={busy === `u${c.id}`} onPress={() => unhide(c)} />
            </View>
          ))}
        </>
      ) : mode === "unlock" ? (
        <>
          <View style={{ alignItems: "center", gap: 8 }}>
            <Ionicons name="lock-closed" size={40} color={colors.primary} />
            <Text style={[s.muted, { textAlign: "center" }]}>Nhập mã PIN 6 số để xem các cuộc trò chuyện bạn đã ẩn.</Text>
          </View>
          <PinInput label="Mã PIN" value={pin} onChange={setPin} onSubmit={unlock} />
          <Button full title="Mở kho" disabled={pin.length !== 6} loading={busy === "unlock"} onPress={unlock} />
          <Pressable onPress={() => { setMode("setPin"); setError(""); setNote(""); }} accessibilityRole="link" style={(st) => [{ alignSelf: "center" }, smooth, hoverFade(st)]}>
            <Text style={s.link}>{user.hiddenChatPinConfigured === false ? "Đặt mã PIN" : "Đổi mã PIN"}</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={s.muted}>{user.hiddenChatPinConfigured ? "Nhập mã PIN cũ và mã PIN mới." : "Đặt mã PIN 6 số để bảo vệ kho trò chuyện ẩn."}</Text>
          {user.hiddenChatPinConfigured ? <PinInput label="Mã PIN cũ" value={oldPin} onChange={setOldPin} /> : null}
          <PinInput label="Mã PIN mới" value={newPin} onChange={setNewPin} />
          <PinInput label="Nhập lại mã PIN mới" value={confirm} onChange={setConfirm} onSubmit={savePin} />
          <Button full title="Lưu mã PIN" disabled={newPin.length !== 6 || confirm.length !== 6} loading={busy === "pin"} onPress={savePin} />
          {user.hiddenChatPinConfigured !== false ? (
            <Pressable onPress={() => setMode("unlock")} accessibilityRole="link" style={(st) => [{ alignSelf: "center" }, smooth, hoverFade(st)]}><Text style={s.link}>Quay lại mở kho</Text></Pressable>
          ) : null}
        </>
      )}
      {busy && !["unlock", "pin", "lock"].includes(busy) && !busy.startsWith("u") ? <ActivityIndicator color={colors.primary} /> : null}
    </Dialog>
  );
}

const s = StyleSheet.create({
  label: { fontSize: font.sm, fontWeight: "600", color: colors.text },
  pin: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 18, fontSize: font.xl, letterSpacing: 8, textAlign: "center", color: colors.text },
  muted: { fontSize: font.sm, color: colors.muted },
  link: { color: colors.primary, fontWeight: "600" },
  headRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  open: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12, padding: 6, borderRadius: radius.md },
  name: { fontSize: font.md, fontWeight: "600", color: colors.text },
});
