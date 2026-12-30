import type React from 'react';
import { View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { TIMES, part, useLaunchClock } from './clock';

const FIRST = TIMES.full + 60;

/** Wraps a block of the Home screen so it rises into place as the launch animation ends. */
export function LaunchRise({ order, style, pointerEvents, children }: {
  order: number; style?: StyleProp<ViewStyle>; pointerEvents?: ViewProps['pointerEvents']; children: React.ReactNode;
}) {
  const clock = useLaunchClock();
  if (!clock) return <View style={style} pointerEvents={pointerEvents}>{children}</View>;
  return <Rising clock={clock} order={order} style={style} pointerEvents={pointerEvents}>{children}</Rising>;
}

function Rising({ clock, order, style, pointerEvents, children }: {
  clock: SharedValue<number>; order: number; style?: StyleProp<ViewStyle>; pointerEvents?: ViewProps['pointerEvents']; children: React.ReactNode;
}) {
  const from = FIRST + order * 40;
  const to = Math.min(from + 480, TIMES.end);
  const rise = useAnimatedStyle(() => {
    const p = part(clock.value, from, to);
    return { opacity: p, transform: [{ translateY: (1 - p) * 34 }] };
  });
  return <Animated.View style={[style, rise]} pointerEvents={pointerEvents}>{children}</Animated.View>;
}
