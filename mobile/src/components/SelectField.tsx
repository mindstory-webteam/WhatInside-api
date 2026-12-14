import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing, TAP } from '@/theme/tokens';

import { FieldChrome, inputBoxStyle, type FieldChromeProps } from './TextField';
import { Txt } from './Txt';
import { Icon, type IconName } from './Icon';

export interface Option<T extends string> {
  value: T;
  label: string;
}

export function SelectField<T extends string>({ value, options, onChange, testID, compact, icon, ...chrome }:
  FieldChromeProps & {
    value: T | undefined; options: Option<T>[]; onChange: (v: T) => void; testID?: string;
    /** Small pill (for filter bars) instead of a full labelled field. */
    compact?: boolean; icon?: IconName;
  }) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  const trigger = compact ? (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={`${chrome.label}: ${current?.label ?? ''}`}
               onPress={() => setOpen(true)} style={({ pressed }) => [styles.pill, pressed && { opacity: 0.8 }]}>
      {icon ? <Icon name={icon} size={16} color={colors.primary} /> : null}
      <Txt variant="label" numberOfLines={1} style={styles.pillText}>{current?.label ?? chrome.label}</Txt>
      <Icon name="chevron-down" size={16} color={colors.textMuted} />
    </Pressable>
  ) : (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={`${chrome.label}: ${current?.label ?? ''}`}
      onPress={() => setOpen(true)}
      style={[...inputBoxStyle(chrome.error, chrome.uncertain), styles.row]}
    >
      <Txt>{current?.label ?? '—'}</Txt>
      <Icon name="chevron-down" size={22} color={colors.textMuted} />
    </Pressable>
  );
  const sheet = (
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View style={styles.sheet}>
            <Txt variant="heading" style={styles.sheetTitle}>{chrome.label}</Txt>
            <FlatList
              data={options}
              keyExtractor={(o) => o.value}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  style={styles.option}
                  onPress={() => {
                    onChange(item.value);
                    setOpen(false);
                  }}
                >
                  <Txt>{item.label}</Txt>
                  {item.value === value ? <Icon name="check" size={20} color={colors.secondary} /> : null}
                </Pressable>
              )}
            />
          </View>
        </Pressable>
      </Modal>
  );
  if (compact) return <View>{trigger}{sheet}</View>;
  return <FieldChrome {...chrome}>{trigger}{sheet}</FieldChrome>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 38, paddingHorizontal: spacing.md, borderRadius: radius.pill,
    backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border, alignSelf: 'flex-start',
  },
  pillText: { fontSize: 13.5, maxWidth: 150 },
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl,
    maxHeight: '70%', paddingBottom: spacing.xl,
  },
  sheetTitle: { padding: spacing.lg },
  option: {
    minHeight: TAP, paddingHorizontal: spacing.lg, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border,
  },
});
