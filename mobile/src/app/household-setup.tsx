import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { errorMessage } from '@/api/client';
import { householdApi } from '@/api/endpoints';
import { householdStore } from '@/api/householdStore';
import { useAuth } from '@/auth/AuthContext';
import { Button } from '@/components/Button';
import { InlineError } from '@/components/States';
import { TextField } from '@/components/TextField';
import { Txt } from '@/components/Txt';
import { AuthShell, AuthSwitch } from '@/features/auth/AuthShell';
import { colors, spacing } from '@/theme/tokens';

/** Shown after sign-up until the user creates or joins a household. */
export default function HouseholdSetup() {
  const { t } = useTranslation();
  const { user, reload, signOut } = useAuth();
  const [name, setName] = useState(user ? `${user.name.split(' ')[0]}'s Home` : '');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState<'create' | 'join' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (kind: 'create' | 'join') => {
    setError(null);
    if (kind === 'create' && !name.trim()) return setError(t('validation.required'));
    if (kind === 'join' && !code.trim()) return setError(t('validation.required'));
    setBusy(kind);
    try {
      const tz = user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
      const h = kind === 'create' ? await householdApi.create(name.trim(), tz) : await householdApi.join(code.trim());
      await householdStore.set(h.id); // reload() selects it
      await reload();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <AuthShell showBack={false} illo="home" title={t('household.setupTitle')}
               subtitle={t('household.setupSubtitle')}
               footer={<AuthSwitch text={t('household.wrongAccount')} action={t('auth.logout')} onPress={signOut} />}>
      <InlineError message={error} />
      <Txt variant="heading">{t('household.create')}</Txt>
      <TextField label={t('household.name')} value={name} onChangeText={setName} icon="home-outline"
                 placeholder="Rauf's Home" testID="household-name" />
      <Button title={t('household.createCta')} loading={busy === 'create'} onPress={() => run('create')}
              iconRight="arrow-right" testID="household-create" />
      <View style={styles.or}>
        <View style={styles.line} />
        <Txt variant="caption" style={styles.orText}>{t('household.or')}</Txt>
        <View style={styles.line} />
      </View>
      <Txt variant="heading">{t('household.join')}</Txt>
      <Txt variant="muted">{t('household.joinHelp')}</Txt>
      <TextField label={t('household.code')} value={code} onChangeText={setCode} autoCapitalize="characters"
                 icon="key-outline" placeholder="AB12CD" testID="household-code" />
      <Button title={t('household.joinCta')} variant="outline" loading={busy === 'join'} onPress={() => run('join')}
              icon="account-multiple-plus-outline" />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  or: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginVertical: spacing.md },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  orText: { fontWeight: '700', letterSpacing: 1 },
});
