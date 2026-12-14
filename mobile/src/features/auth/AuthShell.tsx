import { router } from 'expo-router';
import type React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/BrandMark';
import { Icon } from '@/components/Icon';
import { Illo, type IlloName } from '@/components/Illo';
import { KeyboardScrollProvider, useKeyboardAwareScroll } from '@/components/KeyboardAware';
import { Txt } from '@/components/Txt';
import { LANGUAGES, setLanguage, type LanguageCode } from '@/i18n';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

/**
 * Shared layout for sign-in, sign-up and reset.
 * A rounded green hero (back, language switch, brand tile, title) and a white form
 * card that overlaps it — the same card/field language the rest of the app uses.
 */
export function AuthShell({ title, subtitle, illo, children, footer, onBack, step, showBack = true }: {
  title: string; subtitle?: string; illo?: IlloName; children: React.ReactNode; footer?: React.ReactNode;
  onBack?: () => void; step?: { current: number; total: number }; showBack?: boolean;
}) {
  const { t } = useTranslation();
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/welcome')));
  const { scrollRef, keyboard, context } = useKeyboardAwareScroll();
  return (
    <View style={styles.root}>
      <KeyboardScrollProvider value={context}>
        <ScrollView ref={scrollRef} contentContainerStyle={[styles.scroll, { paddingBottom: spacing.xxl + keyboard }]}
                    keyboardShouldPersistTaps="handled" keyboardDismissMode="none"
                    showsVerticalScrollIndicator={false} bounces={false}>
          <View style={styles.hero}>
            <View style={[styles.blob, styles.blobA]} />
            <View style={[styles.blob, styles.blobB]} />
            <SafeAreaView edges={['top']}>
              <View style={styles.topRow}>
                {showBack ? (
                  <Pressable onPress={back} hitSlop={10} style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}
                             accessibilityRole="button" accessibilityLabel="Back" testID="auth-back">
                    <Icon name="chevron-left" size={24} color={colors.textOnPrimary} />
                  </Pressable>
                ) : <View />}
                <LanguageToggle />
              </View>
              <View style={styles.heading}>
                <View style={styles.tile}>
                  {illo ? <Illo name={illo} size={54} />
                    : <BrandMark size={46} />}
                </View>
                {step ? (
                  <View style={styles.stepPill}>
                    <Txt style={styles.stepText}>{t('auth.step', { current: step.current, total: step.total })}</Txt>
                  </View>
                ) : null}
                <Txt style={styles.title} accessibilityRole="header">{title}</Txt>
                {subtitle ? <Txt style={styles.subtitle}>{subtitle}</Txt> : null}
              </View>
            </SafeAreaView>
          </View>
          <View style={styles.card}>{children}</View>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </ScrollView>
      </KeyboardScrollProvider>
    </View>
  );
}

/** EN | മല switch — changes the app language immediately. */
export function LanguageToggle() {
  const { i18n } = useTranslation();
  const current = (i18n.language as LanguageCode) ?? 'en';
  return (
    <View style={styles.lang} accessibilityRole="radiogroup" accessibilityLabel="Language">
      {LANGUAGES.map((l) => {
        const on = current === l.code;
        return (
          <Pressable key={l.code} onPress={() => setLanguage(l.code)} accessibilityRole="radio"
                     accessibilityState={{ selected: on }} style={[styles.langOpt, on && styles.langOn]}
                     testID={`lang-${l.code}`}>
            <Txt style={[styles.langText, on && styles.langTextOn]}>{l.code === 'en' ? 'EN' : 'മല'}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** "New here? Create an account" style line with a tappable part. */
export function AuthSwitch({ text, action, onPress, testID }: {
  text: string; action: string; onPress: () => void; testID?: string;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={8} style={styles.switch} testID={testID}>
      <Txt variant="muted">{text} </Txt>
      <Txt variant="label" style={{ color: colors.primary, fontSize: 15 }}>{action}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: spacing.xxl },
  hero: {
    backgroundColor: colors.primary, paddingHorizontal: spacing.lg, paddingBottom: 64, overflow: 'hidden',
    borderBottomLeftRadius: 36, borderBottomRightRadius: 36,
  },
  blob: { position: 'absolute', borderRadius: 999, backgroundColor: colors.secondary },
  blobA: { width: 240, height: 240, right: -90, top: -110, opacity: 0.2 },
  blobB: { width: 160, height: 160, left: -70, bottom: -70, opacity: 0.12 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: spacing.sm },
  back: {
    width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  heading: { alignItems: 'center', marginTop: spacing.md, gap: 6 },
  tile: {
    width: 68, height: 68, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.sm, ...shadow.raised,
  },
  stepPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: 'rgba(155,224,138,0.22)' },
  stepText: { color: '#BFEFB2', fontSize: 12, fontWeight: '700', letterSpacing: 0.6 },
  title: { color: colors.textOnPrimary, fontSize: 28, fontWeight: '800', letterSpacing: -0.3, textAlign: 'center' },
  subtitle: { color: '#CFE6D6', fontSize: 15, lineHeight: 21, textAlign: 'center', maxWidth: 320 },
  card: {
    marginTop: -40, marginHorizontal: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.xl,
    padding: spacing.lg, paddingTop: spacing.lg + 4, gap: spacing.sm, ...shadow.raised,
  },
  footer: { marginTop: spacing.lg, alignItems: 'center', paddingHorizontal: spacing.lg, gap: spacing.sm },
  switch: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', paddingVertical: spacing.sm },
  lang: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.18)', borderRadius: radius.pill, padding: 3 },
  langOpt: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, minWidth: 42, alignItems: 'center' },
  langOn: { backgroundColor: colors.surface },
  langText: { color: '#D6EBDD', fontSize: 13, fontWeight: '700' },
  langTextOn: { color: colors.primary },
});
