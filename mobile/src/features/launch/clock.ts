import { createContext, useContext } from 'react';
import type { SharedValue } from 'react-native-reanimated';

/**
 * The launch animation runs on one clock: milliseconds since the splash screen went away.
 * Every moving part reads its position from this clock, so everything stays in step and
 * runs on the UI thread.
 */
export const TIMES = {
  penStart: 350, penEnd: 850, land: 1000,
  word: 1010,
  hold: 1600, // waits here (gently moving) while the session is still loading
  fill: 1660, full: 2090,
  end: 2750,
} as const;

/** Null when there is no launch animation (tests, reduced motion, returning to the app). */
export const LaunchClockContext = createContext<SharedValue<number> | null>(null);
export const useLaunchClock = () => useContext(LaunchClockContext);

/** 0 → 1 between two moments of the clock, eased. */
export function part(t: number, from: number, to: number, ease: 'out' | 'inOut' | 'linear' | 'back' = 'out'): number {
  'worklet';
  const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
  if (ease === 'out') return 1 - (1 - x) ** 3;
  if (ease === 'inOut') return x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
  if (ease === 'back') return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
  return x;
}

export function mix(a: number, b: number, p: number): number {
  'worklet';
  return a + (b - a) * p;
}

/** Corner points of the two strokes of the W: x, y, distance travelled (logo units). */
const PEN: readonly (readonly [number, number, number])[] = [
  [14, 34, 0], [26, 74, 41.8], [34, 74, 49.8], [43, 46, 79.2], [52, 74, 108.6], [60, 74, 116.6], [76, 24, 169.1],
];
export const STROKE_A = 79.2;
export const STROKE_B = 89.9;
export const PEN_LENGTH = STROKE_A + STROKE_B;

/** Where the pen is after travelling ``d`` along the W. */
export function penAt(d: number): { x: number; y: number } {
  'worklet';
  let k = 1;
  while (k < PEN.length - 1 && d > PEN[k][2]) k += 1;
  const a = PEN[k - 1];
  const b = PEN[k];
  const q = Math.min(1, Math.max(0, (d - a[2]) / (b[2] - a[2])));
  return { x: mix(a[0], b[0], q), y: mix(a[1], b[1], q) };
}
