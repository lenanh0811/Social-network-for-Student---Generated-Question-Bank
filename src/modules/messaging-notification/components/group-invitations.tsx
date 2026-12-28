import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { acceptGroupInvitation, declineGroupInvitation, listGroupInvitations, type GroupInvitation } from "@/modules/messaging-notification/api/extra";
import { colors } from "@/theme";

/** Lời mời vào nhóm (GET /conversations/group/invitations): chấp nhận → mở nhóm; từ chối → xoá lời mời. */
export function GroupInvitations({ onJoined }: { onJoined: (conversationId: number, name: string) => void }) {
  const [items, setItems] = useState<GroupInvitation[]>([]);
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState("");
  useEffect(() => { listGroupInvitations().then(setItems).catch(() => setItems([])); }, []);
  if (!items.length) return null;
  const act = async (inv: GroupInvitation, accept: boolean) => {
    setBusy(`${accept ? "a" : "d"}${inv.invitationId}`); setError("");
    try {
      if (accept) onJoined(await acceptGroupInvitation(inv.invitationId), inv.groupName);
      else await declineGroupInvitation(inv.invitationId);
      setItems((list) => list.filter((x) => x.invitationId !== inv.invitationId));
    } catch (e) { setError((e as Error).message); } finally { setBusy(undefined); }
  };
  return (
    <View style={s.box}>
      <Text style={s.title}>Lời mời vào nhóm ({items.length})</Text>
      {error ? <Text style={{ color: colors.danger, fontSize: 13 }}>{error}</Text> : null}
      {items.map((inv) => (
        <View key={inv.invitationId} style={{ gap: 6 }}>
          <View style={s.row}>
            <Avatar name={inv.groupName} uri={inv.groupAvatarUrl} size={40} />
            <View style={{ flex: 1 }}>
              <Text style={s.name} numberOfLines={1}>{inv.groupName}</Text>
              <Text style={s.muted} numberOfLines={1}>
                {inv.inviterName ? `${inv.inviterName} mời bạn` : "Bạn được mời"}{inv.expiresAt ? ` · hết hạn ${new Date(inv.expiresAt).toLocaleDateString("vi-VN")}` : ""}
              </Text>
            </View>
          </View>
          <View style={s.row}>
            <Button small block title="Tham gia" loading={busy === `a${inv.invitationId}`} disabled={!!busy} onPress={() => act(inv, true)} />
            <Button small block variant="outline" title="Từ chối" loading={busy === `d${inv.invitationId}`} disabled={!!busy} onPress={() => act(inv, false)} />
          </View>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  box: { backgroundColor: colors.primarySoft, borderRadius: 12, padding: 10, gap: 10, marginBottom: 8 },
  title: { fontSize: 15, fontWeight: "700", color: colors.text },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: { fontSize: 15, fontWeight: "600", color: colors.text },
  muted: { fontSize: 12, color: colors.muted },
});
