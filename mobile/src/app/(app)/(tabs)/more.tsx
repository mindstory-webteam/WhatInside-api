import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { formatPhone } from '@/lib/phone';
import { Card } from '@/components/Card';
import { onHero } from '@/components/Hero';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { colors, spacing } from '@/theme/tokens';
import { Icon } from '@/components/Icon';
import type { IlloName } from '@/components/Illo';
import { MenuRow, SectionLabel } from '@/components/Tiles';

type Item = { illo: IlloName; label: string; hint?: string; href?: Href; onPress?: () => void; danger?: boolean };

export default function More() {
  const { t } = useTranslation();
  const { user, household, signOut } = useAuth();
  const groups: { title: string; items: Item[] }[] = [
    { title: t('more.kitchen'), items: [
      { illo: 'cart', label: t('shopping.title'), hint: t('more.shoppingHint'), href: '/shopping' },
      { illo: 'chart', label: t('insights.title'), hint: t('more.insightsHint'), href: '/insights' },
      { illo: 'search', label: t('common.search'), hint: t('more.searchHint'), href: '/search' },
    ] },
    { title: t('more.settings'), items: [
      { illo: 'profile', label: t('settings.profile'), hint: t('more.profileHint'), href: '/settings/profile' },
      { illo: 'home', label: t('settings.household'), hint: household?.name, href: '/settings/household' },
      { illo: 'family', label: t('settings.family'), hint: t('more.familyHint'), href: '/settings/family' },
      { illo: 'bell', label: t('settings.reminders'), hint: t('more.remindersHint'), href: '/settings/reminders' },
      { illo: 'shield', label: t('settings.privacy'), hint: t('more.privacyHint'), href: '/settings/privacy' },
    ] },
    { title: t('more.account'), items: [
      { illo: 'logout', label: t('auth.logout'), onPress: signOut },
      { illo: 'trash', label: t('settings.deleteAccount'), href: '/settings/delete-account', danger: true },
    ] },
  ];
  return (
    <Screen title={t('tabs.more')}
            heroContent={(
              <Pressable style={styles.profile} onPress={() => router.push('/settings/profile')} accessibilityRole="button"
                         accessibilityLabel={t('settings.profile')}>
                <View style={styles.avatar}><Txt style={styles.avatarText}>{user?.name?.[0]?.toUpperCase() ?? '?'}</Txt></View>
                <View style={{ flex: 1 }}>
                  <Txt style={styles.name} numberOfLines={1}>{user?.name}</Txt>
                  <Txt style={styles.meta} numberOfLines={1}>{formatPhone(user?.phone) || user?.email}</Txt>
                  <View style={styles.rolePill}>
                    <Icon name="home-outline" size={12} color={onHero.accent} />
                    <Txt style={styles.roleText} numberOfLines={1}>
                      {household?.name} · {t(`settings.role_${household?.my_role ?? 'member'}`)}
                    </Txt>
                  </View>
                </View>
                <Icon name="chevron-right" size={22} color="#FFFFFF" />
              </Pressable>
            )}>
      {groups.map((g) => (
        <View key={g.title} style={{ gap: spacing.sm }}>
          <SectionLabel>{g.title}</SectionLabel>
          <Card style={{ paddingVertical: spacing.xs }}>
            {g.items.map((item, k) => (
              <MenuRow key={item.label} illo={item.illo} label={item.label} hint={item.hint} danger={item.danger}
                       last={k === g.items.length - 1}
                       onPress={item.onPress ?? (() => item.href && router.push(item.href))} />
            ))}
          </Card>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  profile: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', padding: spacing.md, borderRadius: 20,
    backgroundColor: onHero.faint },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.primary, fontSize: 24, fontWeight: '800' },
  name: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  meta: { color: onHero.body, fontSize: 14 },
  rolePill: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  roleText: { color: onHero.accent, fontSize: 12.5, fontWeight: '600' },
});
