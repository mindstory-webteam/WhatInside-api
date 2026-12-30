import type React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, shadow, spacing } from '@/theme/tokens';

import { Icon } from './Icon';
import { Illo, type IlloName } from './Illo';
import { Txt } from './Txt';

/** Uppercase section label ("MY KITCHEN"). */
export function SectionLabel({ children, action, onAction }: { children: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.labelRow}>
      <Txt style={styles.label}>{children.toUpperCase()}</Txt>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="link" style={styles.labelLink}>
          <Txt style={styles.labelAction}>{action}</Txt>
          <Icon name="chevron-right" size={15} color={colors.secondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * Feature tile: bold two-line title top-left, picture top-right, a short line and an arrow
 * at the bottom. Two per row, or ``wide`` for a full-width hero tile.
 */
export function FeatureTile({ title, subtitle, illo, onPress, wide, tone, badge, badgeColor, testID, style, small }: {
  title: string; subtitle?: React.ReactNode; illo: IlloName; onPress: () => void; wide?: boolean;
  /** green = solid brand card; hero = see-through card placed on the green header. */
  tone?: 'green' | 'plain' | 'hero'; badge?: string; badgeColor?: string; testID?: string; style?: StyleProp<ViewStyle>;
  /** One step smaller, for the Home screen. */
  small?: boolean;
}) {
  const hero = tone === 'hero';
  const green = tone === 'green' || hero;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title} testID={testID}
               style={({ pressed }) => [styles.tile, wide && styles.wide, small && styles.smallTile, green && styles.greenTile, hero && styles.heroTile, style,
                 pressed && styles.pressed]}>
      <View pointerEvents="none" style={[styles.swirl, green && { borderColor: 'rgba(255,255,255,0.12)' }]} />
      <View style={styles.tileTop}>
        <View style={{ flex: 1, gap: 6 }}>
          {badge ? (
            <View style={[styles.badge, badgeColor ? { backgroundColor: badgeColor } : null]}>
              <Txt style={[styles.badgeText, badgeColor ? { color: '#FFFFFF' } : null]}>{badge}</Txt>
            </View>
          ) : null}
          <Txt style={[styles.tileTitle, wide && styles.wideTitle, small && (wide ? styles.smallWideTitle : styles.smallTitle), green && { color: '#FFFFFF' }]} numberOfLines={2}>
            {title}
          </Txt>
        </View>
        {green ? <Illo name={illo} size={small ? 54 : wide ? 68 : 52} bg="#FFFFFF" radius={32} />
          : <Illo name={illo} size={small ? 36 : wide ? 64 : 48} />}
      </View>
      <View style={styles.tileBottom}>
        {typeof subtitle === 'string' || subtitle == null ? (
          <Txt style={[styles.tileSub, small && styles.smallSub, green && { color: '#CFE6D6' }]} numberOfLines={2}>{subtitle}</Txt>
        ) : <View style={{ flex: 1 }}>{subtitle}</View>}
        <Icon name="arrow-right" size={small ? 18 : 20} color={green ? '#FFFFFF' : colors.primary} />
      </View>
    </Pressable>
  );
}

/**
 * Summary row: picture | LABEL / big number | divider | note + green link.
 */
export function SummaryRow({ illo, label, value, unit, note, link, onPress, tone = colors.primary, testID, small }: {
  illo: IlloName; label: string; value: string | number; unit?: string; note?: string; link?: string;
  onPress: () => void; tone?: string; testID?: string;
  /** One step smaller, for the Home screen. */
  small?: boolean;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${label}: ${value} ${unit ?? ''}`}
               testID={testID} style={({ pressed }) => [styles.row, small && styles.smallRow, pressed && styles.pressed]}>
      <View style={[styles.rowIllo, small && styles.smallIllo]}><Illo name={illo} size={small ? 32 : 44} /></View>
      <View style={styles.rowMain}>
        <Txt style={[styles.rowLabel, small && styles.smallLabel, { color: tone }]} numberOfLines={1}>{label.toUpperCase()}</Txt>
        <Txt style={[styles.rowValue, small && styles.smallValue]} numberOfLines={1}>
          {value}{unit ? <Txt style={[styles.rowUnit, small && styles.smallUnit]}> {unit}</Txt> : null}
        </Txt>
      </View>
      <View style={styles.divider} />
      <View style={styles.rowSide}>
        {note ? <Txt variant="caption" numberOfLines={1}>{note}</Txt> : null}
        {link ? <Txt style={[styles.rowLink, small && styles.smallLink]} numberOfLines={1}>{link}</Txt> : null}
      </View>
    </Pressable>
  );
}

/** Menu row with a picture on the left (More screen). */
export function MenuRow({ illo, label, hint, onPress, danger, last }: {
  illo: IlloName; label: string; hint?: string; onPress: () => void; danger?: boolean; last?: boolean;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
               style={({ pressed }) => [styles.menu, !last && styles.menuDivider, pressed && { opacity: 0.7 }]}>
      <Illo name={illo} size={44} bg={danger ? colors.dangerSoft : colors.field} radius={16} />
      <View style={{ flex: 1 }}>
        <Txt style={[styles.menuLabel, danger && { color: colors.danger }]}>{label}</Txt>
        {hint ? <Txt variant="caption" numberOfLines={1}>{hint}</Txt> : null}
      </View>
      <Icon name="chevron-right" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  label: { fontSize: 13, fontWeight: '700', letterSpacing: 1, color: colors.textMuted },
  labelLink: { flexDirection: 'row', alignItems: 'center' },
  labelAction: { fontSize: 13.5, fontWeight: '700', color: colors.secondary },

  tile: {
    flex: 1, minHeight: 132, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface,
    justifyContent: 'space-between', overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border,
    ...shadow.card,
  },
  wide: { minHeight: 120 },
  greenTile: { backgroundColor: colors.primary, borderColor: colors.primary },
  heroTile: { backgroundColor: 'rgba(0,0,0,0.16)', borderColor: 'rgba(255,255,255,0.10)', shadowOpacity: 0, elevation: 0 },
  pressed: { opacity: 0.92, transform: [{ scale: 0.985 }] },
  swirl: {
    position: 'absolute', width: 150, height: 150, borderRadius: 75, right: -50, top: -50, borderWidth: 18,
    borderColor: 'rgba(63,163,77,0.06)',
  },
  tileTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  tileTitle: { fontSize: 18, lineHeight: 22, fontWeight: '800', color: colors.text },
  wideTitle: { fontSize: 20, lineHeight: 25 },
  tileBottom: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, marginTop: spacing.sm },
  tileSub: { flex: 1, fontSize: 13, lineHeight: 17, color: colors.textMuted },
  badge: { alignSelf: 'flex-start', backgroundColor: colors.warningStrong, borderRadius: radius.pill, paddingHorizontal: 8,
    paddingVertical: 2 },
  badgeText: { color: '#3B2600', fontSize: 11, fontWeight: '800', letterSpacing: 0.3 },

  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg,
    backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, ...shadow.card,
  },
  rowIllo: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.field, alignItems: 'center',
    justifyContent: 'center' },
  rowMain: { flex: 1.1, gap: 2 },
  rowLabel: { fontSize: 12.5, fontWeight: '800', letterSpacing: 0.8 },
  rowValue: { fontSize: 24, fontWeight: '800', color: colors.text },
  rowUnit: { fontSize: 14, fontWeight: '500', color: colors.textMuted },
  divider: { width: 1, alignSelf: 'stretch', backgroundColor: colors.border },
  rowSide: { flex: 1, gap: 4 },
  rowLink: { fontSize: 14.5, fontWeight: '800', color: colors.primary },

  smallTile: { minHeight: 96, borderRadius: radius.md + 2 },
  smallTitle: { fontSize: 15.5, lineHeight: 19 },
  smallWideTitle: { fontSize: 16.5, lineHeight: 21 },
  smallSub: { fontSize: 12, lineHeight: 16 },
  smallRow: { paddingVertical: spacing.sm + 2, borderRadius: radius.md + 2 },
  smallIllo: { width: 42, height: 42, borderRadius: 21 },
  smallLabel: { fontSize: 11.5 },
  smallValue: { fontSize: 19 },
  smallUnit: { fontSize: 12.5 },
  smallLink: { fontSize: 13 },

  menu: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm + 2 },
  menuDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  menuLabel: { fontSize: 15.5, fontWeight: '700', color: colors.text },
});
