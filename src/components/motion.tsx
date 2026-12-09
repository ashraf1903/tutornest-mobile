import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { colors, radii } from '@/theme';

/** Shared motion tokens so every screen moves the same way. */
export const motion = {
  stagger: 55,
  maxStagger: 8,
  enter: 380,
  spring: { damping: 16, stiffness: 220, mass: 0.7 },
};

/** Entrance animation for a list item or section: fades and rises in, staggered by index. */
export function Reveal({ children, index = 0, style, from = 'down', testID }: { children: ReactNode; index?: number; style?: StyleProp<ViewStyle>; from?: 'down' | 'up'; testID?: string }) {
  const delay = Math.min(index, motion.maxStagger) * motion.stagger;
  const base = from === 'down' ? FadeInDown : FadeInUp;
  return (
    <Animated.View entering={base.duration(motion.enter).delay(delay).springify().damping(18).reduceMotion(ReduceMotion.System)} style={style} testID={testID}>
      {children}
    </Animated.View>
  );
}

/** Success / celebration icon that pops in with a little bounce. */
export function PopIn({ children, delay = 80, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View entering={ZoomIn.delay(delay).springify().damping(9).stiffness(180).reduceMotion(ReduceMotion.System)} style={style}>
      {children}
    </Animated.View>
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Pressable that gently shrinks while pressed (tactile feedback on phone and laptop). */
export function PressableScale({ style, children, scaleTo = 0.97, disabled, onPressIn, onPressOut, ...rest }: PressableProps & { style?: StyleProp<ViewStyle>; scaleTo?: number; children: ReactNode }) {
  const scale = useSharedValue(1);
  const reduce = useReducedMotion();
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={(e) => {
        if (!reduce && !disabled) scale.set(withSpring(scaleTo, motion.spring));
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.set(withSpring(1, motion.spring));
        onPressOut?.(e);
      }}
      style={[style, animated]}
    >
      {children}
    </AnimatedPressable>
  );
}

/** Counts a number up from 0 when it first appears (stats, scores, money). */
export function useCountUp(target: number, duration = 900): number {
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? target : 0);
  useEffect(() => {
    if (reduce) {
      const id = setTimeout(() => setValue(target), 0);
      return () => clearTimeout(id);
    }
    let raf = 0;
    const start = Date.now();
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(target * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, reduce]);
  return value;
}

/** Horizontal progress bar that fills from 0 to `percent`. */
export function GrowBar({ percent, color = colors.primary, height = 10, delay = 0, track = colors.lavender, testID }: { percent: number; color?: string; height?: number; delay?: number; track?: string; testID?: string }) {
  const w = useSharedValue(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const p = Math.max(0, Math.min(100, percent));
    w.value = reduce ? p : withDelay(delay, withTiming(p, { duration: 850, easing: Easing.out(Easing.cubic) }));
  }, [percent, delay, reduce, w]);
  const fill = useAnimatedStyle(() => ({ width: `${w.value}%` }));
  return (
    <View style={[styles.track, { height, borderRadius: height / 2, backgroundColor: track }]} testID={testID} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }}>
      <Animated.View style={[{ height: '100%', borderRadius: height / 2, backgroundColor: color }, fill]} />
    </View>
  );
}

/** Vertical bar for charts: grows upward to `percent` of the plot height. */
export function GrowColumn({ percent, height, width, delay = 0, color = colors.primary }: { percent: number; height: number; width: number; delay?: number; color?: string }) {
  const h = useSharedValue(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const target = (Math.max(0, Math.min(100, percent)) / 100) * height;
    h.value = reduce ? target : withDelay(delay, withSpring(target, { damping: 14, stiffness: 120 }));
  }, [percent, height, delay, reduce, h]);
  const style = useAnimatedStyle(() => ({ height: h.value }));
  return <Animated.View style={[{ width, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: color }, style]} />;
}

/** Shimmering placeholder block shown while content loads. */
export function Skeleton({ width = '100%', height = 14, radius = radii.sm, style }: { width?: number | `${number}%`; height?: number; radius?: number; style?: StyleProp<ViewStyle> }) {
  const o = useSharedValue(0.45);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!reduce) o.value = withRepeat(withSequence(withTiming(1, { duration: 650 }), withTiming(0.45, { duration: 650 })), -1);
  }, [reduce, o]);
  const anim = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[{ width, height, borderRadius: radius, backgroundColor: colors.lavenderStrong }, anim, style]} />;
}

/** Soft pulsing ring, e.g. behind a live mic or "LIVE" dot. */
export function Pulse({ active, color = '#EF4444', size = 48 }: { active: boolean; color?: string; size?: number }) {
  const s = useSharedValue(1);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (active && !reduce) s.value = withRepeat(withTiming(1.45, { duration: 900, easing: Easing.out(Easing.quad) }), -1, false);
    else s.value = withTiming(1, { duration: 150 });
  }, [active, reduce, s]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.value }], opacity: active ? 1.6 - s.value : 0 }));
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: size, backgroundColor: color, opacity: 0 }, style]} />;
}

const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden' },
});
