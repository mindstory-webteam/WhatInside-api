import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';

import { Icon } from '@/components/Icon';
import { Txt } from '@/components/Txt';
import { colors, fonts, radius, shadow, spacing } from '@/theme/tokens';

const SIZE = 56;
const STROKE = 7;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;
const GAP = 2.5; // small gap between coloured segments

/** Split ring: red = expired, amber = expiring soon, green = fresh. Centre shows % fresh. */
export function FreshnessRing({ expired, soon, total }: { expired: number; soon: number; total: number }) {
  const fresh = Math.max(0, total - expired - soon);
  const sum = expired + soon + fresh;
  const pct = sum ? Math.round((fresh / sum) * 100) : 100;
  const parts = sum ? [
    { v: expired, c: '#E5484D' },
    { v: soon, c: colors.warningStrong },
    { v: fresh, c: '#7FD37E' },
  ].filter((p) => p.v > 0) : [{ v: 1, c: '#7FD37E' }];
  const n = parts.length;
  let offset = 0;
  return (
    <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} accessibilityLabel={`${pct}% fresh`}>
      <Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke={colors.surfaceMuted} strokeWidth={STROKE} fill="none" />
      {parts.map((p, i) => {
        const len = (p.v / (sum || 1)) * C;
        const dash = Math.max(0, len - (n > 1 ? GAP : 0));
        const el = (
          <Circle key={i} cx={SIZE / 2} cy={SIZE / 2} r={R} stroke={p.c} strokeWidth={STROKE} fill="none"
                  strokeDasharray={`${dash} ${C}`} strokeDashoffset={-offset}
                  transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`} />
        );
        offset += len;
        return el;
      })}
      <SvgText x={SIZE / 2} y={SIZE / 2 + 4.5} textAnchor="middle" fontSize={13} fontFamily={fonts.extrabold}
               fontWeight="800" fill={colors.primary}>{`${pct}%`}</SvgText>
    </Svg>
  );
}

/** White "Freshness" status card on the Home header. Tapping it opens Alerts. */
export function FreshnessCard({ expired, soon, total, onPress }: {
  expired: number; soon: number; total: number; onPress: () => void;
}) {
  const { t } = useTranslation();
  const attention = expired + soon;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" testID="expiring-banner"
               accessibilityLabel={attention ? t('home.attention', { count: attention }) : t('home.allGood')}
               style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <FreshnessRing expired={expired} soon={soon} total={total} />
      <View style={{ flex: 1 }}>
        <Txt style={styles.kicker}>{t('home.freshness').toUpperCase()}</Txt>
        <Txt style={styles.title} numberOfLines={2}>
          {attention ? t('home.attention', { count: attention }) : t('home.allGood')}
        </Txt>
        <Txt style={styles.counts}>
          <Txt style={[styles.num, { color: expired ? colors.danger : colors.textMuted }]}>{expired}</Txt>
          {` ${t('home.expiredWord')} · `}
          <Txt style={[styles.num, { color: soon ? colors.warning : colors.textMuted }]}>{soon}</Txt>
          {` ${t('home.soonWord')}`}
        </Txt>
      </View>
      <Icon name="arrow-right" size={20} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md + 2,
    padding: spacing.md, paddingRight: spacing.lg, marginTop: spacing.md + 2, ...shadow.card,
    borderWidth: 1, borderColor: colors.border,
  },
  pressed: { opacity: 0.94, transform: [{ scale: 0.99 }] },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: colors.textMuted },
  title: { fontSize: 16, lineHeight: 20, fontWeight: '800', color: colors.text },
  counts: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  num: { fontWeight: '800' },
});
