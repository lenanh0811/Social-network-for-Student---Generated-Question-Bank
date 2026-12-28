import { createElement } from 'react';
import { colors } from '@/theme';

/** Trình phát video của trình duyệt: có sẵn phát, dừng, tua, âm lượng và toàn màn hình. */
export function VideoPlayer({ uri, height = 360 }: { uri: string; height?: number }) {
  return createElement('video', {
    src: uri, controls: true, playsInline: true, preload: 'metadata',
    style: { display: 'block', width: '100%', height, backgroundColor: colors.black },
  });
}
