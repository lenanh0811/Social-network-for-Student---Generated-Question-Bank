import { useState } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { Text } from '@/components/text';
import { getPushSettings, updatePushSettings, type PushSettings } from '@/modules/auth-user/api/extra';
import { Notice } from '@/modules/auth-user/components/auth-ui';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ErrorBox } from '@/components/error-box';
import { Field } from '@/components/field';
import { H2 } from '@/components/heading';
import { Header } from '@/components/header';
import { hoverBg, smooth } from '@/components/interaction';
import { Loading } from '@/components/loading';
import { Muted } from '@/components/muted';
import { FooterAction, Screen } from '@/components/screen';
import { useLoad } from '@/hooks/use-load';
import { colors, font, radius } from '@/theme';

type BoolKey = 'pushEnabled' | 'comments' | 'replies' | 'invitations' | 'acceptances' | 'soundEnabled' | 'vibrationEnabled';
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

function Toggle({ label, hint, value, onChange, disabled }: { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <Pressable onPress={() => !disabled && onChange(!value)} disabled={disabled} accessibilityRole="switch" accessibilityState={{ checked: value, disabled }}
      style={(st) => [{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: radius.lg, opacity: disabled ? 0.5 : 1 }, smooth, hoverBg(st)]}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: font.md, fontWeight: '600', color: colors.text }}>{label}</Text>
        {hint ? <Muted>{hint}</Muted> : null}
      </View>
      <Switch value={value} onValueChange={onChange} disabled={disabled} trackColor={{ true: colors.primary, false: colors.border }} thumbColor={colors.card} {...WEB_THUMB} />
    </Pressable>
  );
}

/** Cài đặt thông báo đẩy (GET / PUT /settings/push): bật / tắt từng loại, âm thanh, rung, khung giờ yên tĩnh. */
/** react-native-web tô nút tròn màu xanh ngọc khi bật, nên phải đặt riêng. */
const WEB_THUMB = { activeThumbColor: colors.card } as object;

export default function PushSettingsScreen() {
  const { data, loading, error, reload } = useLoad(getPushSettings);
  const [draft, setDraft] = useState<PushSettings>();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string }>();
  const s = draft ?? data;
  const set = (k: BoolKey) => (v: boolean) => setDraft({ ...s!, [k]: v });
  const quiet = (p: Partial<PushSettings['quietHours']>) => setDraft({ ...s!, quietHours: { ...s!.quietHours, ...p } });
  const valid = !s?.quietHours.enabled || (HHMM.test(s.quietHours.start) && HHMM.test(s.quietHours.end));
  const save = async () => {
    if (!s) return;
    setSaving(true); setMsg(undefined);
    try { setDraft(await updatePushSettings(s)); setMsg({ tone: 'success', text: 'Đã lưu cài đặt thông báo.' }); }
    catch (e) { setMsg({ tone: 'danger', text: (e as Error).message }); } finally { setSaving(false); }
  };
  return (
    <Screen footer={s ? <FooterAction><Button full title="Lưu cài đặt" icon="save-outline" loading={saving} disabled={!draft || !valid} onPress={save} /></FooterAction> : undefined}>
      <Header title="Cài đặt thông báo" />
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {loading && !s ? <Loading /> : null}
      {msg ? <Notice tone={msg.tone}>{msg.text}</Notice> : null}
      {s ? (
        <>
          <Card style={{ gap: 2 }}>
            <Toggle label="Nhận thông báo đẩy" hint="Tắt để ngừng mọi thông báo đẩy trên thiết bị" value={s.pushEnabled} onChange={set('pushEnabled')} />
          </Card>
          <Card style={{ gap: 2 }}>
            <H2>Loại thông báo</H2>
            <Toggle label="Bình luận" hint="Có người bình luận bài viết của bạn" value={s.comments} onChange={set('comments')} disabled={!s.pushEnabled} />
            <Toggle label="Phản hồi bình luận" hint="Có người trả lời bình luận của bạn" value={s.replies} onChange={set('replies')} disabled={!s.pushEnabled} />
            <Toggle label="Lời mời kết bạn" value={s.invitations} onChange={set('invitations')} disabled={!s.pushEnabled} />
            <Toggle label="Kết bạn thành công" hint="Lời mời của bạn được chấp nhận" value={s.acceptances} onChange={set('acceptances')} disabled={!s.pushEnabled} />
          </Card>
          <Card style={{ gap: 2 }}>
            <H2>Âm thanh và rung</H2>
            <Toggle label="Âm thanh" value={s.soundEnabled} onChange={set('soundEnabled')} disabled={!s.pushEnabled} />
            <Toggle label="Rung" value={s.vibrationEnabled} onChange={set('vibrationEnabled')} disabled={!s.pushEnabled} />
          </Card>
          <Card>
            <H2>Khung giờ yên tĩnh</H2>
            <Toggle label="Không làm phiền theo giờ" hint="Không gửi thông báo đẩy trong khoảng giờ này" value={s.quietHours.enabled} onChange={(v) => quiet({ enabled: v })} disabled={!s.pushEnabled} />
            {s.quietHours.enabled ? (
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}><Field label="Từ (HH:mm)" value={s.quietHours.start} onChangeText={(t) => quiet({ start: t })} placeholder="22:00" maxLength={5} error={HHMM.test(s.quietHours.start) ? undefined : 'Dạng HH:mm, vd 22:00'} /></View>
                <View style={{ flex: 1 }}><Field label="Đến (HH:mm)" value={s.quietHours.end} onChangeText={(t) => quiet({ end: t })} placeholder="07:00" maxLength={5} error={HHMM.test(s.quietHours.end) ? undefined : 'Dạng HH:mm, vd 07:00'} /></View>
              </View>
            ) : null}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
