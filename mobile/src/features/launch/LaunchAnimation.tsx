import { setStatusBarStyle } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing, ReduceMotion, interpolateColor, useAnimatedProps, useAnimatedReaction, useAnimatedStyle, useReducedMotion,
  useSharedValue, withDelay, withRepeat, withTiming, type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { scanButtonCenter } from '@/components/TabBar';
import { colors, fonts } from '@/theme/tokens';

import { PEN_LENGTH, STROKE_A, STROKE_B, TIMES, mix, part, penAt } from './clock';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Logo artwork: same drawing and view box as BrandMark. */
const BOX = { x: 8, y: 12, w: 88, h: 76 };
const MARK_W = 96;
const K = MARK_W / BOX.w; // points per logo unit
const MARK_H = BOX.h * K;
const WORD_GAP = 14;
const WORD_H = 40;
const GROUP_H = MARK_H + WORD_GAP + WORD_H;
const LEAF = { x: 86.5, y: 33.5, size: 13 }; // centre and size, logo units
/** The leaf starts this much bigger, exactly as drawn in assets/splash-icon.png. */
const LEAF_START = 2.3;
const LEAF_PT = LEAF.size * K * LEAF_START;
const STEM = 24;
const DISC = 200;

const LETTERS = [...'WhatInside'].map((char, i) => ({
  char, i, dark: i < 4 ? colors.primary : colors.secondary, light: i < 4 ? '#FFFFFF' : '#B8F0A6',
}));

/** How white the logo is: it changes just as the green reaches it. */
function lightness(t: number) {
  'worklet';
  return part(t, 1775, 1865, 'linear');
}

export type LaunchEnding = 'scan' | 'reveal';

/**
 * App launch animation, drawn over the first screen.
 * The native splash shows only the leaf; here the leaf writes the logo, green fills the screen
 * and then shrinks onto the Scan button (``scan``) or slides away (``reveal``, e.g. Welcome).
 */
export function LaunchAnimation({ clock, ready, ending, onVisible, onDone }: {
  clock: SharedValue<number>;
  /** The first screen can be shown. Until then the finished logo waits. */
  ready: boolean;
  ending: LaunchEnding;
  /** First frame is on screen: hide the native splash. */
  onVisible: () => void;
  onDone: () => void;
}) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [started, setStarted] = useState(false);
  const reduced = useReducedMotion();
  const idle = useSharedValue(0);
  const fade = useSharedValue(1);
  const callbacks = useRef({ onVisible, onDone });
  callbacks.current = { onVisible, onDone };
  const done = useRef(() => callbacks.current.onDone()).current;

  // Start only after our own first frame is drawn, so the change from the native splash is invisible.
  useEffect(() => {
    if (!size) return undefined;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        callbacks.current.onVisible();
        setStarted(true);
      });
    });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, [size]);

  useEffect(() => {
    if (!started) return undefined;
    if (reduced) {
      clock.value = TIMES.end; // Home is simply there; only the logo on top fades away
      if (!ready) return undefined;
      fade.value = withDelay(500, withTiming(0, { duration: 250, reduceMotion: ReduceMotion.Never }), ReduceMotion.Never);
      const timer = setTimeout(done, 800);
      return () => clearTimeout(timer);
    }
    const target = ready ? TIMES.end : TIMES.hold;
    const left = Math.max(1, target - clock.value);
    clock.value = withTiming(target, { duration: left, easing: Easing.linear }, (finished) => {
      if (finished && target === TIMES.end) scheduleOnRN(done);
    });
    idle.value = ready
      ? withTiming(0, { duration: 160 })
      : withDelay(left, withRepeat(withTiming(1, { duration: 850, easing: Easing.inOut(Easing.quad) }), -1, true));
    if (!ready) return undefined;
    const safety = setTimeout(done, left + 1500); // never leave the cover on screen
    return () => clearTimeout(safety);
  }, [started, ready, reduced, clock, idle, fade, done]);

  // Clock and battery icons must be readable on white, then green, then the first screen.
  useAnimatedReaction(
    () => (clock.value < 1900 ? 0 : clock.value < 2230 ? 1 : 2),
    (now, before) => {
      if (reduced || now === before) return;
      scheduleOnRN(setStatusBarStyle, now === 1 || (now === 2 && ending === 'reveal') ? 'light' : 'dark');
    },
    [reduced, ending],
  );
  // Welcome asks for light icons as soon as it mounts behind the white cover.
  useEffect(() => {
    if (!ready || reduced || ending !== 'reveal') return undefined;
    const timer = setTimeout(() => { if (clock.value < 1800) setStatusBarStyle('dark'); }, 60);
    return () => clearTimeout(timer);
  }, [ready, reduced, ending, clock]);

  const coverStyle = useAnimatedStyle(() => ({ opacity: fade.value }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, coverStyle]} testID="launch-animation"
                   onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
                   accessible accessibilityRole="image" accessibilityLabel="WhatInside">
      {size ? <Scene clock={clock} idle={idle} frozen={reduced} ending={ending} {...size} /> : <View style={styles.white} />}
    </Animated.View>
  );
}

function Scene({ clock, idle, frozen, ending, width, height }: {
  clock: SharedValue<number>; idle: SharedValue<number>; frozen: boolean; ending: LaunchEnding; width: number; height: number;
}) {
  const insets = useSafeAreaInsets();
  const still = useSharedValue<number>(TIMES.hold);
  const t = frozen ? still : clock;

  const left = (width - MARK_W) / 2;
  const top = (height - GROUP_H) / 2;
  const leafX = left + (LEAF.x - BOX.x) * K;
  const leafY = top + (LEAF.y - BOX.y) * K;
  const button = scanButtonCenter(width, height, insets.bottom);
  const reach = (x: number, y: number) => Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 8;
  const growTo = reach(leafX, leafY);
  const shrinkFrom = reach(button.x, button.y);

  const whiteStyle = useAnimatedStyle(() => ({ opacity: t.value < TIMES.full ? 1 : 0 }));

  // Green grows out of the leaf…
  const growStyle = useAnimatedStyle(() => ({
    opacity: t.value > TIMES.fill && t.value < TIMES.full ? 1 : 0,
    transform: [{ scale: Math.max(0.001, (part(t.value, TIMES.fill, 2070, 'inOut') * growTo) / (DISC / 2)) }],
  }));
  // …then shrinks onto the Scan button, or slides up and away.
  const shrinkStyle = useAnimatedStyle(() => ({
    opacity: t.value < TIMES.full ? 0 : 1 - part(t.value, 2520, 2640, 'linear'),
    backgroundColor: interpolateColor(part(t.value, TIMES.full, 2530, 'inOut'), [0, 1], [colors.primary, '#2F8A4C']),
    transform: [{ scale: mix(shrinkFrom, 30, part(t.value, TIMES.full, 2530, 'inOut')) / (DISC / 2) }],
  }));
  const slideStyle = useAnimatedStyle(() => ({
    opacity: t.value < TIMES.full ? 0 : 1,
    transform: [{ translateY: -(height + 40) * part(t.value, TIMES.full, 2620, 'inOut') }],
  }));

  const groupStyle = useAnimatedStyle(() => {
    const go = part(t.value, 2040, 2270, 'inOut');
    return { opacity: 1 - go, transform: [{ translateY: go * 90 }, { scale: 1 - go * 0.3 + idle.value * 0.035 }] };
  });

  const leafStyle = useAnimatedStyle(() => {
    const now = t.value;
    const go = part(now, 170, TIMES.penStart, 'inOut');
    const travelled = part(now, TIMES.penStart, TIMES.penEnd, 'inOut') * PEN_LENGTH;
    const hop = part(now, TIMES.penEnd, TIMES.land, 'inOut');
    const landed = Math.max(0, now - TIMES.land) / 1000;
    const pen = penAt(travelled);
    const startY = (height / 2 - top) / K + BOX.y;
    let x = mix(BOX.x + BOX.w / 2, pen.x - 1, go);
    let y = mix(startY, pen.y - 5, go) - Math.sin(go * Math.PI) * 10;
    x = mix(x, LEAF.x, hop);
    y = mix(y, LEAF.y, hop) - Math.sin(hop * Math.PI) * 9;
    const writing = now < TIMES.penEnd
      ? -30 * go + (go === 1 ? 24 * Math.sin((travelled / PEN_LENGTH) * Math.PI * 3) : 0)
      : -30 + 390 * hop;
    const sway = landed > 0 ? Math.exp(-landed * 5.5) * Math.sin(landed * 17) * 16 : 0;
    const squeeze = 1 - 0.12 * Math.sin(Math.min(1, now / 170) * Math.PI);
    const scale = mix(mix(LEAF_START, 1.15, go), 1, hop) * squeeze;
    return {
      transform: [
        { translateX: (x - BOX.x) * K - LEAF_PT / 2 },
        { translateY: (y - BOX.y) * K - LEAF_PT / 2 },
        { rotate: `${writing + sway}deg` },
        { scale: scale / LEAF_START },
      ],
    };
  });

  const strokeA = useAnimatedProps(() => {
    const p = Math.min(1, (part(t.value, TIMES.penStart, TIMES.penEnd, 'inOut') * PEN_LENGTH) / STROKE_A);
    return { strokeDashoffset: STROKE_A * (1 - p), strokeOpacity: p > 0.004 ? 1 : 0 };
  });
  const strokeALight = useAnimatedProps(() => ({ strokeOpacity: lightness(t.value) }));
  const strokeB = useAnimatedProps(() => {
    const p = Math.max(0, (part(t.value, TIMES.penStart, TIMES.penEnd, 'inOut') * PEN_LENGTH - STROKE_A) / STROKE_B);
    return { strokeDashoffset: STROKE_B * (1 - p), strokeOpacity: p > 0.004 ? 1 : 0 };
  });
  const stem = useAnimatedProps(() => {
    const p = part(t.value, 880, 1020);
    return { strokeDashoffset: STEM * (1 - p), strokeOpacity: p > 0.004 ? 1 : 0 };
  });
  const stemLight = useAnimatedProps(() => ({ strokeOpacity: lightness(t.value) }));
  // The stem gives a little when the leaf lands on it.
  const stemStyle = useAnimatedStyle(() => {
    const landed = Math.max(0, t.value - TIMES.land) / 1000;
    return { transform: [{ scaleY: 1 - Math.sin(landed * 20) * Math.exp(-landed * 9) * 0.1 }] };
  });
  const ringStyle = useAnimatedStyle(() => {
    const p = part(t.value, TIMES.land, 1460);
    return { opacity: t.value > TIMES.land ? (1 - p) * 0.8 : 0, transform: [{ scale: 0.2 + p * 1.3 }] };
  });

  const viewBox = `${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`;
  const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={[styles.white, whiteStyle]} />
      <Animated.View style={[styles.disc, { left: leafX - DISC / 2, top: leafY - DISC / 2 }, growStyle]} />
      {ending === 'scan'
        ? <Animated.View style={[styles.disc, { left: button.x - DISC / 2, top: button.y - DISC / 2 }, shrinkStyle]} />
        : <Animated.View style={[styles.slide, slideStyle]} />}
      <Animated.View style={[styles.group, { left: 0, width, top, height: GROUP_H }, groupStyle]}>
        <View style={{ position: 'absolute', left, top: 0, width: MARK_W, height: MARK_H }}>
          <Svg width={MARK_W} height={MARK_H} viewBox={viewBox} style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="launchTick" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#B8F0A6" />
                <Stop offset="1" stopColor="#4FB55E" />
              </LinearGradient>
            </Defs>
            <AnimatedPath d="M14 34 l12 40 h8 l9 -28" stroke={colors.primary} strokeWidth={10} {...line}
                          strokeDasharray={[STROKE_A + 0.5, 200]} animatedProps={strokeA} />
            <AnimatedPath d="M14 34 l12 40 h8 l9 -28" stroke="#FFFFFF" strokeWidth={10} {...line} strokeOpacity={0}
                          animatedProps={strokeALight} />
            <AnimatedPath d="M43 46 l9 28 h8 l16 -50" stroke="url(#launchTick)" strokeWidth={10} {...line}
                          strokeDasharray={[STROKE_B + 0.5, 200]} animatedProps={strokeB} />
          </Svg>
          <Animated.View style={[StyleSheet.absoluteFill, styles.stem, stemStyle]}>
            <Svg width={MARK_W} height={MARK_H} viewBox={viewBox}>
              <AnimatedPath d="M86 74 V50" stroke={colors.primary} strokeWidth={9} {...line}
                            strokeDasharray={[STEM + 0.5, 100]} animatedProps={stem} />
              <AnimatedPath d="M86 74 V50" stroke="#FFFFFF" strokeWidth={9} {...line} strokeOpacity={0}
                            animatedProps={stemLight} />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.ring, { left: leafX - left - 30, top: leafY - top - 30 }, ringStyle]} />
          <Animated.View style={[styles.leaf, leafStyle]}>
            <Svg width={LEAF_PT} height={LEAF_PT} viewBox="80 27 13 13">
              <Defs>
                <LinearGradient id="launchLeaf" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor="#B8F0A6" />
                  <Stop offset="1" stopColor="#4FB55E" />
                </LinearGradient>
              </Defs>
              <Path d="M80 40 c0-8 5-13 13-13 c0 8-5 13-13 13z" fill="url(#launchLeaf)" />
            </Svg>
          </Animated.View>
        </View>
        <View style={styles.word}>
          {LETTERS.map((l) => <Letter key={l.i} t={t} {...l} />)}
        </View>
      </Animated.View>
    </View>
  );
}

function Letter({ t, char, i, dark, light }: { t: SharedValue<number>; char: string; i: number; dark: string; light: string }) {
  const from = TIMES.word + i * 26;
  const style = useAnimatedStyle(() => {
    const p = part(t.value, from, from + 340);
    return {
      opacity: p,
      color: interpolateColor(lightness(t.value), [0, 1], [dark, light]),
      transform: [{ translateY: (1 - p) * 18 }, { rotate: `${(1 - p) * 6}deg` }],
    };
  });
  return <Animated.Text allowFontScaling={false} style={[styles.letter, style]}>{char}</Animated.Text>;
}

const styles = StyleSheet.create({
  white: { ...StyleSheet.absoluteFill, backgroundColor: '#FFFFFF' },
  disc: { position: 'absolute', width: DISC, height: DISC, borderRadius: DISC / 2, backgroundColor: colors.primary },
  slide: {
    ...StyleSheet.absoluteFill, backgroundColor: colors.primary, borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  group: { position: 'absolute' },
  stem: { transformOrigin: ['50%', (74 - BOX.y) * K, 0] },
  ring: { position: 'absolute', width: 60, height: 60, borderRadius: 30, borderWidth: 2, borderColor: '#4FB55E' },
  leaf: { position: 'absolute', left: 0, top: 0, width: LEAF_PT, height: LEAF_PT },
  word: { position: 'absolute', left: 0, right: 0, bottom: 0, height: WORD_H, flexDirection: 'row', justifyContent: 'center' },
  letter: { fontFamily: fonts.extrabold, fontSize: 30, lineHeight: WORD_H, letterSpacing: -0.3 },
});
