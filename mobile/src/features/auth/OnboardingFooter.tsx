import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Txt } from '@/components/Txt';
import { colors, shadow, spacing } from '@/theme/tokens';

/**
 * Onboarding footer: a full-width Next button (becomes "Get started" on the last page)
 * and an "I already have an account" button.
 */
export function OnboardingFooter({ count, index, onNext, onStart, onSignIn }: {
  count: number; index: number; onNext: () => void; onStart: () => void; onSignIn: () => void;
}) {
  const { t } = useTranslation();
  const last = index === count - 1;
  return (
    <View style={styles.wrap}>
      {/* Primary: Next → (Get started on the last page). */}
      <Pressable onPress={last ? onStart : onNext} accessibilityRole="button"
                 accessibilityLabel={last ? t('onboarding.getStarted') : t('onboarding.next')}
                 testID={last ? 'get-started' : 'onboarding-next'}
                 style={({ pressed }) => [styles.primary, pressed && styles.pressed]}>
        <Txt style={styles.primaryText}>{last ? t('onboarding.getStarted') : t('onboarding.next')}</Txt>
        <View style={styles.arrow}><Icon name="arrow-right" size={20} color={colors.primary} /></View>
      </Pressable>

      {/* Secondary: I already have an account */}
      <Pressable onPress={onSignIn} accessibilityRole="button" testID="have-account"
                 style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
        <View style={styles.secondaryIcon}><Icon name="account-outline" size={18} color={colors.primary} /></View>
        <Txt style={styles.secondaryText}>{t('onboarding.haveAccount')}</Txt>
        <Icon name="chevron-right" size={20} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.md },
  pressed: { opacity: 0.92, transform: [{ scale: 0.985 }] },

  primary: {
    height: 60, borderRadius: 30, backgroundColor: colors.primary, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', paddingHorizontal: 64, ...shadow.button,
  },
  primaryText: { color: '#FFFFFF', fontSize: 17.5, fontWeight: '800', letterSpacing: 0.2 },
  arrow: {
    position: 'absolute', right: 7, width: 46, height: 46, borderRadius: 23, backgroundColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center',
  },

  secondary: {
    height: 56, borderRadius: 28, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border,
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: 7, paddingRight: spacing.lg,
  },
  secondaryIcon: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.secondarySoft, alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { flex: 1, textAlign: 'center', color: colors.primary, fontSize: 16, fontWeight: '800', marginRight: 12 },
});
