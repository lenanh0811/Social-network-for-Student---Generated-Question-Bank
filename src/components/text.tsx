import { createContext, useContext } from 'react';
import { StyleSheet, Text as NativeText, type TextProps } from 'react-native';
import { colors, font, lineHeightOf } from '@/theme';

const Nested = createContext(false);

/**
 * Chữ DÙNG CHUNG cho cả app (thay cho `Text` của react-native): mặc định cỡ 15, màu chữ chính, và giãn dòng theo cỡ chữ
 * nên máy nào, font nào cũng cao bằng nhau. Chữ nằm trong một đoạn chữ khác thì theo đoạn bên ngoài.
 */
export function Text({ style, ...props }: TextProps) {
  const nested = useContext(Nested);
  if (nested) return <NativeText {...props} style={style} />;
  const size = StyleSheet.flatten(style)?.fontSize ?? font.md;
  return (
    <Nested.Provider value>
      <NativeText {...props} style={[{ fontSize: size, lineHeight: lineHeightOf(size), color: colors.text }, style]} />
    </Nested.Provider>
  );
}
