import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { router } from 'expo-router';
import { createContext, useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { Icon, type IconName } from '@/components/Icon';
import { useKeyboardHeight } from '@/components/KeyboardAware';
import { Txt } from '@/components/Txt';
import { LaunchRise } from '@/features/launch/LaunchRise';
import { colors } from '@/theme/tokens';

/**
 * Floating notch tab bar: a rounded white bar floating above the bottom edge with a curved
 * cut-out in the middle. A round green Scan button sits in the cut-out (with a tight glow)
 * and opens Add.
 */
const TAB_ICONS: Record<string, IconName> = {
  index: 'home-variant',
  inventory: 'fridge-outline',
  reminders: 'bell-outline',
  more: 'dots-grid',
};
const INACTIVE = '#7A8C80';
const BAR_H = 70;
const BTN = 60; // scan button diameter
const BTN_Y = 8; // button centre, measured down from the bar's top edge
const NOTCH_R = BTN / 2 + 7; // gap between button and the cut-out
const CENTER_W = NOTCH_R * 2 + 20; // width of the middle slot
const RISE = BTN / 2 - BTN_Y + 8; // room above the bar for the button + glow
const CORNER = 24;

/** Total height the floating bar covers at the bottom of a tab screen. */
export function tabBarSpace(bottomInset: number) {
  return RISE + BAR_H + Math.max(bottomInset, 8) + 8;
}

/** Centre of the round Scan button, for a screen of this size. The launch animation ends on it. */
export function scanButtonCenter(width: number, height: number, bottomInset: number) {
  return { x: width / 2, y: height - (Math.max(bottomInset, 8) + 8) - BAR_H + BTN_Y };
}

/** Tab screens read this to pad their scroll content so nothing hides behind the floating bar. */
export const TabBarSpaceContext = createContext(0);
export const useTabBarSpace = () => useContext(TabBarSpaceContext);

/** Outline of the bar: rounded rectangle with a smooth round notch centred at the top. */
function barPath(w: number, h = BAR_H) {
  const cx = w / 2;
  const yJoin = 3; // where the shoulder curve meets the notch circle
  const dx = Math.sqrt(NOTCH_R ** 2 - (BTN_Y - yJoin) ** 2);
  const shoulder = 12;
  const c = CORNER;
  return [
    `M0 ${c}`, `A${c} ${c} 0 0 1 ${c} 0`,
    `H${cx - dx - shoulder}`, `Q${cx - dx + 1} 0 ${cx - dx} ${yJoin}`,
    `A${NOTCH_R} ${NOTCH_R} 0 1 0 ${cx + dx} ${yJoin}`,
    `Q${cx + dx - 1} 0 ${cx + dx + shoulder} 0`,
    `H${w - c}`, `A${c} ${c} 0 0 1 ${w} ${c}`, `V${h - c}`, `A${c} ${c} 0 0 1 ${w - c} ${h}`,
    `H${c}`, `A${c} ${c} 0 0 1 0 ${h - c}`, 'Z',
  ].join(' ');
}

export function FloatingTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { t } = useTranslation();
  const keyboard = useKeyboardHeight();
  const [width, setWidth] = useState(0);
  // Hide while typing on Android (the bar would otherwise ride on top of the keyboard).
  if (Platform.OS === 'android' && keyboard > 0) return null;

  const tab = (i: number) => {
    const route = state.routes[i];
    const focused = state.index === i;
    const options = descriptors[route.key]?.options ?? {};
    const color = focused ? colors.primary : INACTIVE;
    const label = typeof options.title === 'string' ? options.title : route.name;
    const onPress = () => {
      const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!focused && !e.defaultPrevented) navigateToTab(route.key);
    };
    return (
      <Pressable key={route.key} onPress={onPress} testID={`tab-${route.name}`}
                 accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={label}
                 style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
        <Icon name={TAB_ICONS[route.name] ?? 'dots-grid'} size={23} color={color} strokeWidth={focused ? 2.4 : 1.9} />
        <Txt style={[styles.label, { color }, focused && styles.labelOn]} numberOfLines={1}>{label}</Txt>
      </Pressable>
    );
  };
  const addIndex = state.routes.findIndex((r) => r.name === 'add');
  const others = state.routes.map((_, i) => i).filter((i) => i !== addIndex);
  const half = Math.ceil(others.length / 2);

  // The bar floats over the screen: the area around it is transparent, so content shows through.
  return (
    <LaunchRise order={7} pointerEvents="box-none"
                style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 8) + 8 }]}>
      <View style={styles.bar} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 ? (
          <Svg width={width} height={BAR_H + 6} style={styles.shape} pointerEvents="none">
            {/* Soft shadow that follows the notch shape. */}
            <Path d={barPath(width)} fill="rgba(11,42,23,0.035)" transform="translate(0, 6)" />
            <Path d={barPath(width)} fill="rgba(11,42,23,0.05)" transform="translate(0, 3)" />
            <Path d={barPath(width)} fill="#FFFFFF" stroke="#E1EAE3" strokeWidth={1} />
          </Svg>
        ) : null}
        {others.slice(0, half).map(tab)}
        <View style={styles.center} pointerEvents="box-none">
          <ScanButton a11y={t('add.title')} />
        </View>
        {others.slice(half).map(tab)}
      </View>
    </LaunchRise>
  );
}

function ScanButton({ a11y }: { a11y: string }) {
  return (
    <View style={styles.btnSlot} pointerEvents="box-none">
      <View pointerEvents="none" style={styles.glow} />
      <Pressable onPress={() => router.push('/add')} testID="tab-add" accessibilityRole="button"
                 accessibilityLabel={a11y} hitSlop={8}
                 style={({ pressed }) => [styles.btn, pressed && { transform: [{ scale: 0.93 }] }]}>
        <Svg width={BTN} height={BTN} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="scanG" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#4CB45C" />
              <Stop offset="1" stopColor="#1B5E3B" />
            </LinearGradient>
          </Defs>
          <Circle cx={BTN / 2} cy={BTN / 2} r={BTN / 2} fill="url(#scanG)" />
        </Svg>
        <View style={styles.btnIcon}>
          <Icon name="scan-line" size={26} color="#FFFFFF" strokeWidth={2.4} />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14, paddingTop: RISE,
    backgroundColor: 'transparent',
  },
  bar: { height: BAR_H, flexDirection: 'row', alignItems: 'stretch', paddingHorizontal: 4 },
  shape: { position: 'absolute', left: 0, top: 0 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { width: CENTER_W },
  pressed: { opacity: 0.7 },
  label: { fontSize: 11.5, lineHeight: 15, fontWeight: '600', marginTop: 3 },
  labelOn: { fontWeight: '800' },

  btnSlot: {
    position: 'absolute', left: 0, right: 0, top: BTN_Y - BTN / 2 - 6, height: BTN + 12,
    alignItems: 'center', justifyContent: 'center',
  },
  btnIcon: { zIndex: 1 },
  glow: {
    position: 'absolute', width: BTN + 12, height: BTN + 12, borderRadius: (BTN + 12) / 2,
    backgroundColor: 'rgba(63,163,77,0.2)',
  },
  btn: {
    width: BTN, height: BTN, borderRadius: BTN / 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.primary,
    shadowColor: '#1B5E3B', shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 8,
  },
});
