import { useState } from 'react';
import { cancelDeletion, getDeletionSchedule } from '@/modules/auth-user/api/extra';
import { Notice } from '@/modules/auth-user/components/auth-ui';
import { Button } from '@/components/button';
import { useLoad } from '@/hooks/use-load';
import { fmtDate } from '@/utils/format-date';

/**
 * Nhắc lịch xoá tài khoản (GET /users/me/deletion) trên trang cá nhân, kèm nút huỷ (DELETE /users/me/deletion).
 * Không có yêu cầu xoá thì không hiện gì.
 */
export function DeletionNotice() {
  const { data, setData } = useLoad(getDeletionSchedule);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  if (!data?.scheduledFor) return null;
  const cancel = async () => {
    setBusy(true); setError(undefined);
    try { await cancelDeletion(); setData({ scheduledFor: undefined, canCancel: false }); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <Notice tone="danger" action={data.canCancel ? <Button small variant="outline" title="Huỷ yêu cầu xoá tài khoản" loading={busy} onPress={cancel} /> : undefined}>
      {`Tài khoản của bạn sẽ bị xoá vĩnh viễn vào ngày ${fmtDate(data.scheduledFor)}.${data.canCancel ? ' Bạn vẫn có thể huỷ trước ngày này.' : ''}${error ? ` ${error}` : ''}`}
    </Notice>
  );
}
