import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme/tokens';

import { BrandMark } from './BrandMark';
import { Txt } from './Txt';

/** App mark in a white rounded tile (same as the app icon), plus the two-tone wordmark. ``light`` = on dark backgrounds. */
export function Logo({ size = 40, wordmark = true, light = false }: { size?: number; wordmark?: boolean; light?: boolean }) {
  return (
    <View style={styles.row} accessibilityLabel="WhatInside">
      <View style={[styles.mark, { width: size, height: size, borderRadius: size * 0.3 }]}>
        <BrandMark size={size * 0.78} />
      </View>
      {wordmark ? (
        <Txt style={{ fontSize: size * 0.55, fontWeight: '800', color: light ? colors.textOnPrimary : colors.primary }}>
          What<Txt style={{ fontSize: size * 0.55, fontWeight: '800', color: light ? '#9BE08A' : colors.secondary }}>Inside</Txt>
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: {
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border,
  },
});
