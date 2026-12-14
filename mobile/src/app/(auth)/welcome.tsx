import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, type FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthContext';
import { Icon, type IconName } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { useLightStatusBar } from '@/components/StatusBarTone';
import { Txt } from '@/components/Txt';
import { FridgeArt, ReminderArt, ScanArt } from '@/features/auth/Illustrations';
import { OnboardingFooter } from '@/features/auth/OnboardingFooter';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

const SLIDES: { key: 's1' | 's2' | 's3'; Art: typeof FridgeArt; icon: IconName }[] = [
  { key: 's1', Art: FridgeArt, icon: 'fridge-outline' },
  { key: 's2', Art: ScanArt, icon: 'line-scan' },
  { key: 's3', Art: ReminderArt, icon: 'bell-ring-outline' },
];

/** Welcome + three-step onboarding. */
export default function Welcome() {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const { sessionExpired } = useAuth();
  const insets = useSafeAreaInsets();
  useLightStatusBar();
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const last = index === SLIDES.length - 1;
  // Picture card: ~70% of the screen width, never taller than ~27% of the screen.
  const artSize = Math.min(width * 0.62, height * 0.3, 250);

  const goTo = (i: number) => {
    list.current?.scrollToIndex({ index: i, animated: true });
    setIndex(i);
  };

  return (
    <SafeAreaView style={styles.root}>
      <View pointerEvents="none" style={[styles.heroBg, { height: insets.top + 64 + (artSize * 0.85 + 24) * 0.7 }]}>
        <View style={[styles.blob, styles.blobA]} />
        <View style={[styles.blob, styles.blobB]} />
      </View>
      <View style={styles.top}>
        <Logo size={34} light />
        {!last ? (
          <Pressable onPress={() => goTo(SLIDES.length - 1)} hitSlop={10} accessibilityRole="button" style={styles.skip}>
            <Txt variant="label" style={{ color: '#FFFFFF' }}>{t('onboarding.skip')}</Txt>
          </Pressable>
        ) : <View />}
      </View>
      {sessionExpired ? (
        <View style={styles.expired}>
          <Icon name="information-outline" size={18} color={colors.warning} />
          <Txt variant="muted" style={{ color: colors.warning, flex: 1 }}>{t('auth.sessionExpired')}</Txt>
        </View>
      ) : null}
      <Animated.FlatList
        ref={list}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(s) => s.key}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: false, // the footer animates SVG + width, which need the JS driver
          listener: (e: { nativeEvent: { contentOffset: { x: number } } }) => {
            const i = Math.round(e.nativeEvent.contentOffset.x / width);
            if (i !== index && i >= 0 && i < SLIDES.length) setIndex(i);
          },
        })}
        scrollEventThrottle={16}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={styles.artPanel}>
              <item.Art size={artSize} />
            </View>
            <Txt style={styles.title} accessibilityRole="header">{t(`onboarding.${item.key}Title`)}</Txt>
            <Txt variant="muted" style={styles.body}>{t(`onboarding.${item.key}Body`)}</Txt>
          </View>
        )}
      />
      <OnboardingFooter count={SLIDES.length} index={index}
                        onNext={() => goTo(index + 1)} onStart={() => router.push('/register')}
                        onSignIn={() => router.push('/login')} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm, paddingBottom: spacing.sm },
  skip: { paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.14)' },
  heroBg: {
    position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: colors.primary, overflow: 'hidden',
    borderBottomLeftRadius: 40, borderBottomRightRadius: 40,
  },
  blob: { position: 'absolute', borderRadius: 999, backgroundColor: colors.secondary },
  blobA: { width: 260, height: 260, right: -100, top: -120, opacity: 0.2 },
  blobB: { width: 160, height: 160, left: -70, bottom: -60, opacity: 0.12 },
  expired: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center', marginHorizontal: spacing.lg, padding: spacing.md,
    borderRadius: radius.md, backgroundColor: colors.warningSoft },
  slide: { alignItems: 'center', justifyContent: 'flex-start', paddingHorizontal: spacing.xl, paddingTop: spacing.sm, gap: spacing.sm },
  artPanel: {
    alignSelf: 'center', borderRadius: radius.xl * 1.2, backgroundColor: colors.surface, alignItems: 'center',
    justifyContent: 'center', padding: spacing.md, marginBottom: spacing.lg,
    ...shadow.raised,
  },
  kicker: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: radius.pill, backgroundColor: colors.secondarySoft },
  kickerText: { color: colors.primary, fontSize: 12.5, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase' },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center', letterSpacing: -0.3, marginTop: 4 },
  body: { textAlign: 'center', maxWidth: 320, fontSize: 15.5, lineHeight: 22 },
  actions: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.md },
});
