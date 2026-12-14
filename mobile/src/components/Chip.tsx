import { Pressable, StyleSheet } from 'react-native';

import { colors, radius, spacing } from '@/theme/tokens';

import { Txt } from './Txt';

export function Chip({ label, selected, onPress, testID, tone = 'light' }: {
  label: string; selected?: boolean; onPress?: () => void; testID?: string;
  /** ``dark`` = placed on the green hero. */
  tone?: 'light' | 'dark';
}) {
  const dark = tone === 'dark';
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[styles.chip, dark && styles.darkChip, selected && (dark ? styles.darkSelected : styles.selected)]}
    >
      <Txt variant="caption" style={[styles.text, dark && styles.darkText, selected && (dark ? styles.darkSelectedText : styles.selectedText)]}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 38, paddingHorizontal: spacing.md + 2, borderRadius: radius.pill, borderWidth: 1.5, borderColor: colors.border,
    backgroundColor: colors.surface, justifyContent: 'center',
  },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { fontSize: 13.5, fontWeight: '600', color: colors.text },
  selectedText: { color: colors.textOnPrimary },
  darkChip: { backgroundColor: 'rgba(0,0,0,0.16)', borderColor: 'transparent' },
  darkSelected: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  darkText: { color: '#D6EBDD' },
  darkSelectedText: { color: colors.primary },
});
