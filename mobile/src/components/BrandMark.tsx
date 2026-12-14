import { useId } from 'react';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

/**
 * The WhatInside mark: a "W" whose right half is a tick, and an "i" topped with a leaf —
 * "what's inside, checked and fresh". Same drawing as the app icon.
 * ``mono`` draws it in one colour (e.g. white on the green hero).
 */
export function BrandMark({ size = 40, mono }: { size?: number; mono?: string;
  /** @deprecated kept so older call sites still compile */ fg?: string; check?: string }) {
  const id = `wm${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const dark = mono ?? '#1B5E3B';
  const light = mono ?? `url(#${id})`;
  return (
    <Svg width={size} height={size} viewBox="8 12 88 76">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#B8F0A6" />
          <Stop offset="1" stopColor="#4FB55E" />
        </LinearGradient>
      </Defs>
      <Path d="M14 34 l12 40 h8 l9 -28" stroke={dark} strokeWidth={10} fill="none" strokeLinejoin="round"
            strokeLinecap="round" />
      <Path d="M43 46 l9 28 h8 l16 -50" stroke={light} strokeWidth={10} fill="none" strokeLinejoin="round"
            strokeLinecap="round" />
      <Path d="M86 74 V50" stroke={dark} strokeWidth={9} strokeLinecap="round" />
      <Path d="M80 40 c0-8 5-13 13-13 c0 8-5 13-13 13z" fill={light} />
    </Svg>
  );
}
