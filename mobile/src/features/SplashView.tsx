import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { BrandMark } from '@/components/BrandMark';
import { Txt } from '@/components/Txt';
import { colors, spacing } from '@/theme/tokens';

/**
 * In-app loading screen while the session is restored. White, like the native splash,
 * so start-up looks like one smooth screen.
 */
export function SplashView() {
  const { t } = useTranslation();
  return (
    <View style={styles.root} accessibilityLabel="WhatInside is loading">
      <View style={styles.center}>
        <View style={styles.tile}>
          <BrandMark size={96} />
        </View>
        <Txt style={styles.word}>What<Txt style={[styles.word, styles.accent]}>Inside</Txt></Txt>
        <Txt style={styles.tagline}>{t('app.tagline')}</Txt>
      </View>
      <View style={styles.bottom}>
        <ActivityIndicator color={colors.primary} />
        <Txt style={styles.loading}>{t('common.loading')}</Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  center: { alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.xl },
  tile: { width: 112, height: 112, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  word: { fontSize: 40, fontWeight: '800', color: colors.primary, letterSpacing: -0.5 },
  accent: { color: colors.secondary },
  tagline: { color: colors.textMuted, fontSize: 15.5, textAlign: 'center', maxWidth: 280 },
  bottom: { position: 'absolute', bottom: 64, alignItems: 'center', gap: spacing.sm },
  loading: { color: colors.textMuted, fontSize: 13 },
});
