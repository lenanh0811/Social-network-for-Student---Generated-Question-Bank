import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Avatar } from "@/components/avatar";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { hoverBg, smooth } from "@/components/interaction";
import { useAuth } from "@/context/auth";
import {
  addGroupMembers, createGroup, hideConversation, leaveGroup, listGroupCandidates, listGroupMembers, removeGroupMember, setGroupMemberRole,
  ROLE_LABEL, type GroupCandidate, type GroupMember, type GroupRole,
} from "@/modules/messaging-notification/api/extra";
import type { ConversationItemData } from "@/modules/messaging-notification/api/types/types";
import { colors } from "@/theme";

/** Khung hộp thoại giữa màn hình (tiêu đề + nút đóng), dùng chung cho các hộp thoại tin nhắn. */
export function Dialog({ visible, title, onClose, children, footer }: {
  visible: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Đóng" />
        <View style={s.dialog}>
          <View style={s.head}>
            <Text style={s.title}>{title}</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Đóng" style={(st) => [s.close, smooth, hoverBg(st, { base: colors.secondary })]}>
              <Ionicons name="close" size={22} color={colors.muted} />
            </Pressable>
          </View>
          <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
          {footer ? <View style={s.footer}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}

/** Tìm và chọn người (GET /conversations/group/candidates): bạn bè, người theo dõi, người đang theo dõi. */
function CandidatePicker({ conversationId, selected, onChange }: {
  conversationId?: string; selected: GroupCandidate[]; onChange: (list: GroupCandidate[]) => void;
}) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<GroupCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      setLoading(true);
      listGroupCandidates(q, conversationId)
        .then((r) => { if (alive) { setItems(r.items ?? []); setError(""); } })
        .catch((e: Error) => { if (alive) setError(e.message); })
        .finally(() => { if (alive) setLoading(false); });
    }, 300);
    return () => { alive = false; clearTimeout(t); };
  }, [q, conversationId]);
  const has = (id: number) => selected.some((x) => x.userId === id);
  const toggle = (c: GroupCandidate) => onChange(has(c.userId) ? selected.filter((x) => x.userId !== c.userId) : [...selected, c]);
  const rel = (c: GroupCandidate) => (c.friend ? "Bạn bè · thêm ngay" : c.follower && c.following ? "Theo dõi nhau · gửi lời mời" : c.follower ? "Theo dõi bạn · gửi lời mời" : "Bạn đang theo dõi · gửi lời mời");
  return (
    <View style={{ gap: 8 }}>
      <View style={s.search}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput value={q} onChangeText={setQ} placeholder="Tìm bạn bè, người theo dõi…" placeholderTextColor={colors.muted}
          style={[s.searchInput, Platform.OS === "web" && ({ outlineStyle: "none" } as object)]} accessibilityLabel="Tìm người" />
      </View>
      {selected.length ? (
        <View style={s.chips}>
          {selected.map((c) => (
            <Pressable key={c.userId} onPress={() => toggle(c)} style={s.chip} accessibilityLabel={`Bỏ chọn ${c.fullName}`}>
              <Text style={s.chipText}>{c.fullName}</Text><Ionicons name="close" size={14} color={colors.primary} />
            </Pressable>
          ))}
        </View>
      ) : null}
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
      {!loading && !error && !items.length ? <Text style={s.muted}>Không có ai phù hợp. Chỉ thêm được bạn bè và người có quan hệ theo dõi với bạn.</Text> : null}
      {items.map((c) => (
        <Pressable key={c.userId} onPress={() => toggle(c)} accessibilityRole="checkbox" accessibilityState={{ checked: has(c.userId) }}
          style={(st) => [s.row, smooth, hoverBg(st)]}>
          <Avatar name={c.fullName} uri={c.avatarUrl} size={40} />
          <View style={{ flex: 1 }}><Text style={s.name}>{c.fullName}</Text><Text style={s.muted}>{rel(c)}</Text></View>
          <Ionicons name={has(c.userId) ? "checkbox" : "square-outline"} size={24} color={has(c.userId) ? colors.primary : colors.muted} />
        </Pressable>
      ))}
    </View>
  );
}

/** Tạo nhóm chat mới (POST /conversations/group): đặt tên + chọn ít nhất 2 người. */
export function GroupCreateModal({ visible, onClose, onCreated }: {
  visible: boolean; onClose: () => void; onCreated: (conversationId: number, name: string, invited: number) => void;
}) {
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<GroupCandidate[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ok = name.trim().length > 0 && picked.length >= 2;
  const submit = async () => {
    setBusy(true); setError("");
    try {
      const g = await createGroup(name, picked.map((p) => p.userId));
      onCreated(Number(g.conversationId), g.name || name.trim(), g.invitedMemberCount ?? 0);
      setName(""); setPicked([]);
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <Dialog visible={visible} title="Tạo nhóm chat" onClose={onClose}
      footer={<Button title={picked.length < 2 ? "Chọn ít nhất 2 người" : `Tạo nhóm với ${picked.length} người`} disabled={!ok} loading={busy} onPress={submit} />}>
      <View style={s.search}>
        <TextInput value={name} onChangeText={setName} placeholder="Tên nhóm" placeholderTextColor={colors.muted} maxLength={100}
          style={[s.searchInput, Platform.OS === "web" && ({ outlineStyle: "none" } as object)]} accessibilityLabel="Tên nhóm" />
      </View>
      <Text style={s.muted}>Bạn bè được thêm vào nhóm ngay. Người theo dõi hoặc đang được bạn theo dõi sẽ nhận lời mời.</Text>
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
      <CandidatePicker selected={picked} onChange={setPicked} />
    </Dialog>
  );
}

/**
 * Thông tin cuộc trò chuyện:
 * - Chat 1-1: ẩn vào kho bí mật.
 * - Nhóm: danh sách thành viên + vai trò, thêm người, xoá thành viên, đổi vai trò (trưởng nhóm), rời nhóm, ẩn.
 */
export function ConversationInfoModal({ conversation, visible, onClose, onChanged, onLeft }: {
  conversation: ConversationItemData; visible: boolean; onClose: () => void;
  /** Danh sách hội thoại cần tải lại (đã ẩn, đã thêm người…). */
  onChanged: (message?: string) => void;
  /** Tôi đã rời nhóm / ẩn cuộc trò chuyện: đóng khung chat. */
  onLeft: () => void;
}) {
  const { user } = useAuth();
  const isGroup = conversation.type === "group";
  const [members, setMembers] = useState<GroupMember[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [picked, setPicked] = useState<GroupCandidate[]>([]);
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [successor, setSuccessor] = useState<number>();
  const [confirmLeave, setConfirmLeave] = useState(false);

  const load = () => { if (isGroup) listGroupMembers(conversation.id).then(setMembers).catch((e: Error) => setError(e.message)); };
  // Màn hình cha chỉ gắn hộp thoại khi mở (kèm key theo hội thoại) nên mỗi lần mở là một trạng thái mới.
  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const me = members?.find((m) => String(m.userId) === user.id);
  const myRole = me?.role;
  const canRemove = (m: GroupMember) => String(m.userId) !== user.id && (myRole === "chief" ? m.role !== "chief" : myRole === "village-elder" && m.role === "villager");
  const run = async (key: string, fn: () => Promise<string | void>) => {
    setBusy(key); setError(""); setNote("");
    try { const msg = await fn(); if (msg) setNote(msg); } catch (e) { setError((e as Error).message); } finally { setBusy(undefined); }
  };

  const hide = () => run("hide", async () => { await hideConversation(conversation.id); onChanged("Đã chuyển cuộc trò chuyện vào kho ẩn."); onLeft(); });
  const add = () => run("add", async () => {
    const r = await addGroupMembers(conversation.id, picked.map((p) => p.userId));
    setPicked([]); setAdding(false); load(); onChanged();
    const failed = r.failedMembers?.length ? ` ${r.failedMembers.length} người không thêm được: ${r.failedMembers.map((f) => `${f.fullName}${f.reason ? ` (${f.reason})` : ""}`).join(", ")}.` : "";
    return `Đã thêm ${r.addedMembers?.length ?? 0} người, gửi ${r.invitedMemberCount ?? 0} lời mời.${failed}`;
  });
  const leave = () => run("leave", async () => { await leaveGroup(conversation.id, myRole === "chief" ? successor : undefined); onChanged("Bạn đã rời nhóm."); onLeft(); });

  return (
    <Dialog visible={visible} title={isGroup ? "Thông tin nhóm" : "Tuỳ chọn cuộc trò chuyện"} onClose={onClose}>
      <View style={{ alignItems: "center", gap: 6 }}>
        <Avatar name={conversation.name} uri={conversation.avatarUrl} size={72} />
        <Text style={[s.title, { textAlign: "center" }]}>{conversation.name}</Text>
        {isGroup && members ? <Text style={s.muted}>{members.length} thành viên{myRole ? ` · Bạn là ${ROLE_LABEL[myRole].toLowerCase()}` : ""}</Text> : null}
      </View>
      {note ? <Text style={{ color: colors.success, fontWeight: "600" }}>{note}</Text> : null}
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}

      {isGroup ? (
        <>
          <View style={s.sectionHead}>
            <Text style={s.section}>Thành viên</Text>
            {!adding ? <Button small variant="soft" icon="person-add" title="Thêm người" onPress={() => setAdding(true)} /> : null}
          </View>
          {adding ? (
            <View style={{ gap: 8 }}>
              <CandidatePicker conversationId={conversation.id} selected={picked} onChange={setPicked} />
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Button small title={`Thêm ${picked.length || ""} người`} disabled={!picked.length} loading={busy === "add"} onPress={add} />
                <Button small variant="outline" title="Huỷ" onPress={() => { setAdding(false); setPicked([]); }} />
              </View>
            </View>
          ) : null}
          {!members ? <ActivityIndicator color={colors.primary} /> : members.map((m) => (
            <MemberRow key={m.userId} m={m} me={String(m.userId) === user.id} canRemove={canRemove(m)} canSetRole={myRole === "chief" && String(m.userId) !== user.id}
              busy={busy === `m${m.userId}`}
              onRemove={() => run(`m${m.userId}`, async () => { await removeGroupMember(conversation.id, m.userId); load(); return `Đã xoá ${m.fullName} khỏi nhóm.`; })}
              onRole={(role) => run(`m${m.userId}`, async () => { await setGroupMemberRole(conversation.id, m.userId, role); load(); return `${m.fullName} giờ là ${ROLE_LABEL[role].toLowerCase()}.`; })} />
          ))}
        </>
      ) : null}

      <View style={s.divider} />
      <Button variant="outline" icon="eye-off" title="Ẩn cuộc trò chuyện vào kho bí mật" loading={busy === "hide"} onPress={hide} />
      {isGroup ? (
        confirmLeave ? (
          <View style={{ gap: 8 }}>
            {myRole === "chief" && members && members.length > 1 ? (
              <>
                <Text style={s.muted}>Bạn là trưởng nhóm. Chọn người kế nhiệm (không chọn thì hệ thống tự chuyển cho phó nhóm lâu năm nhất, rồi đến thành viên vào sớm nhất):</Text>
                <View style={s.chips}>
                  {members.filter((m) => String(m.userId) !== user.id).map((m) => (
                    <Pressable key={m.userId} onPress={() => setSuccessor(successor === m.userId ? undefined : m.userId)}
                      style={[s.chip, successor === m.userId && { backgroundColor: colors.primary }]}>
                      <Text style={[s.chipText, successor === m.userId && { color: "#fff" }]}>{m.fullName}</Text>
                    </Pressable>
                  ))}
                </View>
              </>
            ) : <Text style={s.muted}>Bạn chắc chắn muốn rời nhóm này?</Text>}
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Button variant="danger" title="Rời nhóm" loading={busy === "leave"} onPress={leave} />
              <Button variant="outline" title="Thôi" onPress={() => setConfirmLeave(false)} />
            </View>
          </View>
        ) : <Button variant="outline" icon="exit-outline" title="Rời nhóm" onPress={() => setConfirmLeave(true)} />
      ) : null}
    </Dialog>
  );
}

function MemberRow({ m, me, canRemove, canSetRole, busy, onRemove, onRole }: {
  m: GroupMember; me: boolean; canRemove: boolean; canSetRole: boolean; busy: boolean; onRemove: () => void; onRole: (r: GroupRole) => void;
}) {
  const [open, setOpen] = useState(false);
  const badge = m.role === "chief" ? { fg: colors.warning, bg: colors.warningSoft } : m.role === "village-elder" ? { fg: colors.primary, bg: colors.primarySoft } : null;
  return (
    <View style={{ gap: 6 }}>
      <View style={s.row}>
        <Avatar name={m.fullName} uri={m.avatarUrl} size={40} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={s.name}>{m.fullName}{me ? " (bạn)" : ""}</Text>
          {badge ? <Badge label={ROLE_LABEL[m.role]} fg={badge.fg} bg={badge.bg} /> : <Text style={s.muted}>{ROLE_LABEL[m.role]}</Text>}
        </View>
        {busy ? <ActivityIndicator color={colors.primary} /> : canRemove || canSetRole ? (
          <Pressable onPress={() => setOpen(!open)} accessibilityLabel={`Thao tác với ${m.fullName}`} style={(st) => [s.close, smooth, hoverBg(st)]}>
            <Ionicons name="ellipsis-horizontal" size={20} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
      {open ? (
        <View style={[s.chips, { marginLeft: 52 }]}>
          {canSetRole ? (["chief", "village-elder", "villager"] as GroupRole[]).filter((r) => r !== m.role).map((r) => (
            <Button key={r} small variant="outline" title={r === "chief" ? "Chuyển trưởng nhóm" : `Đặt làm ${ROLE_LABEL[r].toLowerCase()}`} onPress={() => { setOpen(false); onRole(r); }} />
          )) : null}
          {canRemove ? <Button small variant="danger" title="Xoá khỏi nhóm" onPress={() => { setOpen(false); onRemove(); }} /> : null}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(244,245,247,0.85)", alignItems: "center", justifyContent: "center", padding: 12 },
  dialog: {
    width: "100%", maxWidth: 520, maxHeight: "92%", backgroundColor: "#fff", borderRadius: 12, overflow: "hidden",
    shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 12,
  },
  head: { height: 60, alignItems: "center", justifyContent: "center", borderBottomWidth: 1, borderBottomColor: colors.hoverOnBg },
  title: { fontSize: 20, fontWeight: "700", color: colors.text },
  close: { position: "absolute", right: 12, top: 12, width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: colors.hoverOnBg },
  search: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.bg, borderRadius: 999, paddingHorizontal: 14, height: 40 },
  searchInput: { flex: 1, fontSize: 15, color: colors.text },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: colors.primarySoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  chipText: { color: colors.primary, fontWeight: "600" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 6, borderRadius: 999 },
  name: { fontSize: 15, fontWeight: "600", color: colors.text },
  muted: { fontSize: 13, color: colors.muted },
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  section: { fontSize: 17, fontWeight: "700", color: colors.text },
  divider: { height: 1, backgroundColor: colors.hoverOnBg },
});
