import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { hoverBg, smooth, type Interaction } from '@/components/interaction';
import type { reaction_type } from '@/modules/social-score/api/types';
import { ReactionIcon } from '@/modules/social-score/components/reaction-icon';
import { colors } from '@/theme';

type Reaction = Exclude<reaction_type, 'NONE'>;

/** Ba cảm xúc server hỗ trợ (POST /react): LIKE, LOVE, WOW. */
export const REACTIONS: { type: Reaction; label: string; color: string }[] = [
  { type: 'LIKE', label: 'Thích', color: colors.like },
  { type: 'LOVE', label: 'Yêu thích', color: colors.love },
  { type: 'WOW', label: 'Wow', color: colors.wow },
];
export const reactionOf = (t: reaction_type) => REACTIONS.find((r) => r.type === t);

const OPEN_DELAY = 450; // rê chuột đủ lâu mới mở, tránh bật lên khi chỉ lướt qua
const CLOSE_DELAY = 300; // cho thời gian di chuột từ nút lên bảng cảm xúc

/**
 * Nút "Thích" kiểu Facebook.
 * - Bấm: thả Thích, hoặc gỡ cảm xúc đang có.
 * - Rê chuột (web) / nhấn giữ (điện thoại): hiện bảng 👍 ❤️ 😮 để chọn.
 */
export function ReactionButton({ value, onReact, disabled }: {
  value: reaction_type; onReact: (type: Reaction) => void; disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [anim] = useState(() => new Animated.Value(0));
  const current = reactionOf(value);

  const schedule = (next: boolean, delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), delay);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    Animated.spring(anim, { toValue: open ? 1 : 0, useNativeDriver: Platform.OS !== 'web', friction: 6, tension: 140 }).start();
  }, [open, anim]);

  const pick = (type: Reaction) => {
    clearTimeout(timer.current);
    setOpen(false);
    onReact(type);
  };

  return (
    <View
      style={styles.wrap}
      // Rời cả nút lẫn bảng cảm xúc thì mới đóng.
      {...(Platform.OS === 'web' ? { onMouseEnter: () => schedule(true, OPEN_DELAY), onMouseLeave: () => schedule(false, CLOSE_DELAY) } : {})}
    >
      {open ? (
        <Animated.View
          style={[styles.tray, { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }, { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] }]}
          accessibilityRole="menu"
        >
          {REACTIONS.map((r) => <ReactionChoice key={r.type} {...r} selected={value === r.type} onPress={() => pick(r.type)} />)}
        </Animated.View>
      ) : null}
      <Pressable
        accessibilityRole="button" accessibilityLabel={current ? `Bỏ ${current.label}` : 'Thích'} accessibilityHint="Nhấn giữ để chọn cảm xúc khác"
        disabled={disabled}
        onPress={() => pick(current?.type ?? 'LIKE')} // cùng loại => server tự gỡ
        onLongPress={() => setOpen(true)} delayLongPress={350}
        style={(s) => [styles.action, smooth, hoverBg(s)]}
      >
        {current && current.type !== 'LIKE'
          ? <ReactionIcon type={current.type} size={20} />
          : <Ionicons name={current ? 'thumbs-up' : 'thumbs-up-outline'} size={20} color={current ? colors.like : colors.muted} />}
        <Text style={[styles.text, current && { color: current.color }]}>{current?.label ?? 'Thích'}</Text>
      </Pressable>
    </View>
  );
}

function ReactionChoice({ type, label, selected, onPress }: { type: Reaction; label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="menuitem" accessibilityLabel={label} accessibilityState={{ selected }}>
      {(s) => {
        const { hovered, pressed } = s as Interaction;
        const big = hovered || pressed;
        return (
          <View style={styles.choice}>
            {big && Platform.OS === 'web' ? <View pointerEvents="none" style={styles.tipWrap}><View style={styles.tip}><Text style={styles.tipText} numberOfLines={1}>{label}</Text></View></View> : null}
            <View style={[smoothTransform, { transform: [{ scale: big ? 1.3 : 1 }, { translateY: big ? -6 : 0 }] }]}><ReactionIcon type={type} size={38} /></View>
            {selected ? <View style={styles.dot} /> : null}
          </View>
        );
      }}
    </Pressable>
  );
}

const smoothTransform = (Platform.OS === 'web' ? { transitionProperty: 'transform', transitionDuration: '160ms', transitionTimingFunction: 'cubic-bezier(.2,1.6,.5,1)' } : {}) as object;

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  action: { flex: 1, minHeight: 36, borderRadius: 999, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  text: { color: colors.muted, fontSize: 15, fontWeight: '600' },
  tray: {
    position: 'absolute', bottom: 40, left: 0, zIndex: 50, flexDirection: 'row', gap: 4, paddingHorizontal: 8, paddingVertical: 6,
    backgroundColor: '#fff', borderRadius: 999, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 6,
  },
  choice: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', bottom: -2, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.muted },
  tipWrap: { position: 'absolute', top: -34, left: -40, right: -40, alignItems: 'center' },
  tip: { backgroundColor: 'rgba(0,0,0,0.75)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  tipText: { color: '#fff', fontSize: 12, fontWeight: '600' },
});
