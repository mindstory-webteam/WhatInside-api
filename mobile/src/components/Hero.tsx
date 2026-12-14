import type React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme/tokens';

import { Icon, type IconName } from './Icon';
import { useLightStatusBar } from './StatusBarTone';
import { Txt } from './Txt';

/**
 * The green, rounded-bottom header used on sign-in and every main tab — one visual
 * signature across the app. Content that should "float" below it uses a negative
 * marginTop (see ``HERO_OVERLAP``).
 */
export const HERO_OVERLAP = 36;

export function Hero({ children, overlap = false, style }: {
  children: React.ReactNode; overlap?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  useLightStatusBar();
  return (
    <View style={[styles.hero, { paddingTop: insets.top + spacing.sm }, overlap && { paddingBottom: HERO_OVERLAP + spacing.lg },
      style]}>
      <View pointerEvents="none" style={[styles.blob, styles.blobA]} />
      <View pointerEvents="none" style={[styles.blob, styles.blobB]} />
      {children}
    </View>
  );
}

/** Text colours for content placed on the hero. */
export const onHero = {
  title: '#FFFFFF',
  body: '#CFE6D6',
  faint: 'rgba(255,255,255,0.14)',
  chip: 'rgba(0,0,0,0.18)',
  accent: '#9BE08A',
};

/** Round translucent button for actions on the hero (search, bell, settings). */
export function HeroIconButton({ icon, label, onPress, badge, testID }: {
  icon: IconName; label: string; onPress: () => void; badge?: number; testID?: string;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} testID={testID}
               style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.7 }]}>
      <Icon name={icon} size={21} color="#FFFFFF" />
      {badge ? (
        <View style={styles.badge}><Txt style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Txt></View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  iconBtn: {
    width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  badge: {
    position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4,
    backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.primary,
  },
  badgeText: { color: '#FFFFFF', fontSize: 10, lineHeight: 12, fontWeight: '700' },
  hero: {
    backgroundColor: colors.primary, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, overflow: 'hidden',
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  blob: { position: 'absolute', borderRadius: 999, backgroundColor: colors.secondary },
  blobA: { width: 240, height: 240, right: -90, top: -110, opacity: 0.2 },
  blobB: { width: 150, height: 150, left: -70, bottom: -80, opacity: 0.12 },
});
