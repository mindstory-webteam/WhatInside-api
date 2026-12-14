import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { Illo, type IlloName } from '@/components/Illo';
import { Txt } from '@/components/Txt';
import { colors, shadow } from '@/theme/tokens';

/**
 * Onboarding scenes built from the illustrated icon set: one big hero picture on a soft
 * halo, with small floating "sticker" pictures and an info chip — the same 3D style as
 * the Home and More screens.
 */
type Sticker = { illo: IlloName; x: number; y: number; s: number; rotate?: number };
type Chip = { icon: IconName; text: string; tone: string; bg: string; x: number; y: number };

function Scene({ size, hero, stickers, chip }: { size: number; hero: IlloName; stickers: Sticker[]; chip: Chip }) {
  const h = size * 0.85;
  return (
    <View style={{ width: size, height: h }}>
      <View style={[styles.halo, { width: h * 0.86, height: h * 0.86, borderRadius: h, left: (size - h * 0.86) / 2,
        top: h * 0.07 }]} />
      <View style={[styles.halo2, { width: h * 0.6, height: h * 0.6, borderRadius: h, left: (size - h * 0.6) / 2,
        top: h * 0.2 }]} />
      <View style={[styles.center, { left: (size - h * 0.58) / 2, top: h * 0.17 }]}>
        <Illo name={hero} size={h * 0.58} />
      </View>
      {stickers.map((st) => (
        <View key={st.illo} style={[styles.sticker, {
          left: st.x * size, top: st.y * h, width: st.s * size, height: st.s * size, borderRadius: st.s * size * 0.32,
          transform: [{ rotate: `${st.rotate ?? 0}deg` }],
        }]}>
          <Illo name={st.illo} size={st.s * size * 0.78} />
        </View>
      ))}
      <View style={[styles.chip, { left: chip.x * size, top: chip.y * h }]}>
        <View style={[styles.chipIcon, { backgroundColor: chip.bg }]}>
          <Icon name={chip.icon} size={14} color={chip.tone} />
        </View>
        <Txt style={styles.chipText} numberOfLines={1}>{chip.text}</Txt>
      </View>
    </View>
  );
}

export function FridgeArt({ size = 260 }: { size?: number }) {
  const { t } = useTranslation();
  return (
    <Scene size={size} hero="fridge"
           stickers={[
             { illo: 'milk', x: 0.06, y: 0.12, s: 0.2, rotate: -8 },
             { illo: 'apple', x: 0.76, y: 0.08, s: 0.18, rotate: 10 },
             { illo: 'bread', x: 0.04, y: 0.58, s: 0.19, rotate: 6 },
             { illo: 'ice', x: 0.78, y: 0.44, s: 0.16, rotate: -6 },
           ]}
           chip={{ icon: 'check-circle-outline', text: t('onboarding.chip1'), tone: colors.primary, bg: colors.secondarySoft,
             x: 0.58, y: 0.8 }} />
  );
}

export function ScanArt({ size = 260 }: { size?: number }) {
  const { t } = useTranslation();
  return (
    <Scene size={size} hero="scan"
           stickers={[
             { illo: 'barcode', x: 0.04, y: 0.14, s: 0.2, rotate: -10 },
             { illo: 'calendar', x: 0.76, y: 0.1, s: 0.18, rotate: 8 },
             { illo: 'sauce', x: 0.06, y: 0.6, s: 0.17, rotate: 6 },
             { illo: 'cookie', x: 0.8, y: 0.5, s: 0.15, rotate: -8 },
           ]}
           chip={{ icon: 'calendar-month-outline', text: t('onboarding.chip2'), tone: colors.warning, bg: colors.warningSoft,
             x: 0.5, y: 0.8 }} />
  );
}

export function ReminderArt({ size = 260 }: { size?: number }) {
  const { t } = useTranslation();
  return (
    <Scene size={size} hero="bell"
           stickers={[
             { illo: 'calendar', x: 0.05, y: 0.12, s: 0.2, rotate: -8 },
             { illo: 'clock', x: 0.77, y: 0.1, s: 0.17, rotate: 8 },
             { illo: 'leaf', x: 0.05, y: 0.6, s: 0.16, rotate: 10 },
             { illo: 'milk', x: 0.79, y: 0.48, s: 0.16, rotate: -6 },
           ]}
           chip={{ icon: 'bell-ring-outline', text: t('onboarding.chip3'), tone: colors.danger, bg: colors.dangerSoft,
             x: 0.48, y: 0.8 }} />
  );
}

const styles = StyleSheet.create({
  halo: { position: 'absolute', backgroundColor: colors.secondarySoft },
  halo2: { position: 'absolute', backgroundColor: '#CDEBD3', opacity: 0.7 },
  center: { position: 'absolute' },
  sticker: {
    position: 'absolute', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', ...shadow.card,
  },
  chip: {
    position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFFFFF',
    paddingLeft: 5, paddingRight: 12, paddingVertical: 5, borderRadius: 999, ...shadow.raised,
  },
  chipIcon: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontSize: 13, fontWeight: '700', color: colors.text },
});
