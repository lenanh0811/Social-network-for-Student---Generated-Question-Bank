import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { getBlockedIds } from '@/modules/relationship-privacy/api/client';

const NONE: ReadonlySet<string> = new Set();

/** ID những người tôi đã chặn, để ẩn bình luận cũ của họ (đề yêu cầu, nhưng backend vẫn trả về). */
export function useBlockedIds() {
  const [ids, setIds] = useState(NONE);
  useFocusEffect(useCallback(() => {
    let active = true;
    getBlockedIds().then((next) => { if (active) setIds(next); }).catch(() => undefined);
    return () => { active = false; };
  }, []));
  return ids;
}
