import type React from 'react';
import { forwardRef, useState } from 'react';
import { StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle, type TextInputInstance } from 'react-native';

import { colors, FIELD_H, fonts, radius, spacing } from '@/theme/tokens';

import { Icon, type IconName } from './Icon';
import { useRevealOnFocus } from './KeyboardAware';
import { Txt } from './Txt';

export interface FieldChromeProps {
  label: string;
  error?: string;
  hint?: string;
  uncertain?: boolean;
  required?: boolean;
  confirmed?: boolean;
}

/** Label + error/hint wrapper shared by every input. Uncertain fields are amber. */
export function FieldChrome({ label, error, hint, uncertain, required, children }:
  FieldChromeProps & { children: React.ReactNode }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.labelRow}>
        <Txt variant="label" style={styles.label}>{label}{required ? ' *' : ''}</Txt>
        {uncertain ? (
          <View style={styles.flag} accessibilityLabel="Needs checking">
            <Icon name="alert-circle-outline" size={14} color={colors.warning} />
            <Txt variant="caption" style={{ color: colors.warning, fontWeight: '600' }}>Check</Txt>
          </View>
        ) : null}
      </View>
      {children}
      {error ? (
        <View style={styles.msgRow}>
          <Icon name="alert-circle-outline" size={14} color={colors.danger} />
          <Txt variant="caption" style={styles.error} accessibilityLiveRegion="polite">{error}</Txt>
        </View>
      ) : hint ? <Txt variant="caption" style={uncertain ? { color: colors.warning } : undefined}>{hint}</Txt> : null}
    </View>
  );
}

/** The filled input box used by text, select, date, phone and password fields. */
export const inputBoxStyle = (error?: string, uncertain?: boolean, focused?: boolean): StyleProp<ViewStyle>[] => [
  styles.box,
  focused && styles.focused,
  uncertain && styles.uncertain,
  error && styles.errorBorder,
];

/** Box with optional leading icon / prefix and trailing node; manages its focus ring. */
export function InputShell({ error, uncertain, focused, leading, icon, trailing, children, style, disabled }: {
  error?: string; uncertain?: boolean; focused?: boolean; leading?: React.ReactNode; icon?: IconName;
  trailing?: React.ReactNode; children: React.ReactNode; style?: StyleProp<ViewStyle>; disabled?: boolean;
}) {
  return (
    <View style={[...inputBoxStyle(error, uncertain, focused), styles.shell, disabled && styles.disabled, style]}>
      {leading}
      {icon ? (
        <View style={styles.icon}>
          <Icon name={icon} size={20} color={focused ? colors.primary : colors.textMuted} />
        </View>
      ) : null}
      {children}
      {trailing}
    </View>
  );
}

export const TextField = forwardRef<TextInputInstance, TextInputProps & FieldChromeProps & {
  icon?: IconName; trailing?: React.ReactNode;
}>(function TextField({ label, error, hint, uncertain, required, style, icon, trailing, editable = true, ...rest }, ref) {
  const [focused, setFocused] = useState(false);
  const reveal = useRevealOnFocus();
  return (
    <FieldChrome label={label} error={error} hint={hint} uncertain={uncertain} required={required}>
      <InputShell error={error} uncertain={uncertain} focused={focused} icon={icon} trailing={trailing}
                  disabled={!editable} style={rest.multiline ? styles.multiline : undefined}>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={colors.textMuted}
          maxFontSizeMultiplier={1.6}
          editable={editable}
          {...rest}
          onFocus={(e) => { setFocused(true); reveal(); rest.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); rest.onBlur?.(e); }}
          style={[styles.input, !icon && styles.inputPad, !editable && { color: colors.textMuted }, style]}
        />
      </InputShell>
    </FieldChrome>
  );
});

const styles = StyleSheet.create({
  wrap: { gap: 7, marginBottom: spacing.md },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { color: colors.text, fontSize: 14 },
  flag: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  msgRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  box: {
    minHeight: FIELD_H, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border,
    backgroundColor: colors.field, paddingHorizontal: spacing.md, justifyContent: 'center',
  },
  shell: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', paddingHorizontal: 0, overflow: 'hidden' },
  focused: { borderColor: colors.primary, backgroundColor: colors.fieldFocus },
  uncertain: { borderColor: colors.warningStrong, backgroundColor: colors.warningSoft },
  errorBorder: { borderColor: colors.danger, backgroundColor: '#FFF8F8' },
  disabled: { opacity: 0.75 },
  icon: { paddingLeft: spacing.md, paddingRight: 2 },
  input: {
    flex: 1, minWidth: 0, minHeight: FIELD_H - 3, paddingHorizontal: spacing.sm, fontSize: 16.5, fontFamily: fonts.regular,
    color: colors.text,
  },
  inputPad: { paddingHorizontal: spacing.md },
  multiline: { alignItems: 'flex-start', paddingVertical: 6 },
  error: { color: colors.danger, flex: 1 },
});
