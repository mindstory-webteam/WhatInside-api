import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { useActivity, useDashboard, useExpiringSoon } from '@/api/hooks';
import type { InventoryEvent, StorageLocation } from '@/api/types';
import { useAuth } from '@/auth/AuthContext';
import { Card } from '@/components/Card';
import { Icon, type IconName } from '@/components/Icon';
import { Illo, STORAGE_ILLO } from '@/components/Illo';
import { FeatureTile, SectionLabel, SummaryRow } from '@/components/Tiles';
import { FreshnessCard } from '@/features/home/FreshnessCard';
import { LaunchRise } from '@/features/launch/LaunchRise';
import { ProductCard } from '@/components/ProductCard';
import { Screen } from '@/components/Screen';
import { ErrorState, LoadingState } from '@/components/States';
import { Txt } from '@/components/Txt';
import { timeAgo } from '@/lib/timeAgo';
import { formatQty } from '@/lib/options';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

const EVENT_ICON: Record<InventoryEvent['event_type'], IconName> = {
  added: 'plus-circle-outline', consumed: 'silverware-fork-knife', discarded: 'delete-outline',
  restocked: 'refresh', adjusted: 'pencil-outline', finished: 'check-circle-outline', deleted: 'close-circle-outline',
};

const EVENT_TONE: Record<InventoryEvent['event_type'], { fg: string; bg: string }> = {
  added: { fg: colors.primary, bg: colors.secondarySoft },
  restocked: { fg: colors.primary, bg: colors.secondarySoft },
  consumed: { fg: colors.info, bg: colors.infoSoft },
  finished: { fg: colors.info, bg: colors.infoSoft },
  adjusted: { fg: colors.textMuted, bg: colors.surfaceMuted },
  discarded: { fg: colors.danger, bg: colors.dangerSoft },
  deleted: { fg: colors.danger, bg: colors.dangerSoft },
};

function HeaderButton({ icon, label, onPress, badge, testID }: {
  icon: IconName; label: string; onPress: () => void; badge?: number; testID?: string;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} testID={testID}
               style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.7 }]}>
      <Icon name={icon} size={19} color={colors.text} />
      {badge ? (
        <View style={styles.badge}><Txt style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Txt></View>
      ) : null}
    </Pressable>
  );
}

export default function Home() {
  const { t } = useTranslation();
  const { user, household } = useAuth();
  const summary = useDashboard();
  const expiring = useExpiringSoon();
  const activity = useActivity();
  const s = summary.data;
  const firstName = user?.name?.split(' ')[0] ?? '';

  const refresh = () => {
    summary.refetch();
    expiring.refetch();
    activity.refetch();
  };
  const openAlerts = () => router.navigate({ pathname: '/reminders', params: { tab: 'alerts', at: String(Date.now()) } });
  const openInventory = (view?: string) =>
    router.navigate({ pathname: '/inventory', params: view ? { view, at: String(Date.now()) } : { view: 'all', at: String(Date.now()) } });

  return (
    <Screen refreshing={summary.isRefetching} onRefresh={refresh} background="#FFFFFF" contentStyle={styles.screen}>
      <LaunchRise order={0} style={styles.top}>
        <View style={styles.header}>
          <Pressable style={styles.avatar} onPress={() => router.push('/settings/profile')} accessibilityRole="button"
                     accessibilityLabel={t('settings.profile')}>
            <Txt style={styles.avatarText}>{(firstName[0] ?? 'W').toUpperCase()}</Txt>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Txt style={styles.hello} numberOfLines={1}>{t('home.greeting', { name: firstName })}</Txt>
            <View style={styles.household}>
              <Icon name="home-outline" size={13} color={colors.secondary} />
              <Txt style={styles.householdText} numberOfLines={1}>{household?.name}</Txt>
            </View>
          </View>
          <HeaderButton icon="magnify" label={t('common.search')} onPress={() => router.push('/search')} />
          <HeaderButton icon="bell-outline" label={t('home.alerts')} onPress={openAlerts}
                        badge={s?.unread_notifications || undefined} testID="home-bell" />
        </View>
        {s ? (
          <FreshnessCard expired={s.expired} soon={s.expiring_soon} total={s.total_active_batches} onPress={openAlerts} />
        ) : null}
      </LaunchRise>

      <View style={styles.body}>
      {summary.isLoading && !s ? <LoadingState /> : summary.error && !s ? (
        <ErrorState error={summary.error} onRetry={refresh} />
      ) : s ? (
        <>
          {/* Quick add — floats over the hero like the sign-in card */}
          <LaunchRise order={1}>
          <FeatureTile small wide tone="green" illo="scan" title={t('add.ocr')} subtitle={t('home.scanSub')}
                       badge={t('add.recommended')} onPress={() => router.push('/scan/ocr')} testID="quick-ocr"
                       style={shadow.raised} />
          </LaunchRise>
          <LaunchRise order={2} style={styles.row}>
            <FeatureTile small illo="barcode" title={t('add.barcode')} subtitle={t('home.barcodeSub')}
                         onPress={() => router.push('/scan/barcode')} />
            <FeatureTile small illo="manual" title={t('add.manual')} subtitle={t('home.manualSub')}
                         onPress={() => router.push({ pathname: '/review', params: { source: 'manual' } })} />
          </LaunchRise>

          {/* My kitchen */}
          <LaunchRise order={3}>
            <SectionLabel action={t('common.seeAll')} onAction={() => openInventory()}>{t('home.myKitchen')}</SectionLabel>
          </LaunchRise>
          {(['refrigerator', 'freezer', 'pantry', 'other'] as StorageLocation[])
            .filter((loc) => loc !== 'other' || s.storage.other > 0)
            .map((loc, i) => (
              <LaunchRise key={loc} order={4 + i}>
              <SummaryRow small illo={STORAGE_ILLO[loc]} label={t(`storage.${loc}`)} value={s.storage[loc]}
                          unit={t('home.itemsUnit', { count: s.storage[loc] })}
                          note={s.storage[loc] ? t('home.tapToSee') : t('home.emptyShelf')}
                          link={s.storage[loc] ? t('home.viewItems') : t('home.addItems')}
                          onPress={() => (s.storage[loc] ? openInventory(loc) : router.push('/add'))}
                          testID={`storage-${loc}`} />
              </LaunchRise>
            ))}

          {/* At a glance */}
          <SectionLabel>{t('home.atAGlance')}</SectionLabel>
          <View style={styles.row}>
            <FeatureTile small illo="alert" title={t('home.expired')} testID="stat-expired"
                         subtitle={<Txt style={styles.tileValue}>{t('home.itemsCount', { count: s.expired })}</Txt>}
                         onPress={() => openInventory('expired')} />
            <FeatureTile small illo="calendar" title={t('home.reviewShort')}
                         subtitle={<Txt style={styles.tileValue}>{t('home.itemsCount', { count: s.review_required })}</Txt>}
                         onPress={() => openInventory('review')} />
          </View>
          <View style={styles.row}>
            <FeatureTile small illo="cart" title={t('home.shopping')}
                         subtitle={<Txt style={styles.tileValue}>{t('home.itemsCount', { count: s.shopping_list_count })}</Txt>}
                         onPress={() => router.push('/shopping')} />
            <FeatureTile small illo="chart" title={t('insights.title')} subtitle={t('home.insightsSub')}
                         onPress={() => router.push('/insights')} />
          </View>

          {/* Expiring next 7 days */}
          <SectionLabel action={expiring.data?.results.length ? t('common.seeAll') : undefined}
                        onAction={() => openInventory('expiring_soon')}>{t('home.next7')}</SectionLabel>
          {expiring.data?.results.length ? expiring.data.results.slice(0, 5).map((b) => (
            <ProductCard key={b.id} batch={b} dateFormat={user?.date_format}
                         onPress={() => router.push(`/batch/${b.id}`)} />
          )) : (
            <Card style={styles.emptyCard}>
              <Illo name="leaf" size={40} />
              <Txt variant="muted" style={{ flex: 1 }}>{t('home.allGood')}</Txt>
            </Card>
          )}

          {/* Recent activity */}
          <SectionLabel>{t('home.recent')}</SectionLabel>
          <Card style={styles.activity}>
            {activity.data?.results.length ? activity.data.results.map((e, i) => {
              const tone = EVENT_TONE[e.event_type];
              return (
                <View key={e.id} style={[styles.event, i > 0 && styles.eventDivider]}>
                  <View style={[styles.eventIcon, { backgroundColor: tone.bg }]}>
                    <Icon name={EVENT_ICON[e.event_type]} size={16} color={tone.fg} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt variant="label" numberOfLines={1}>{e.product_name}</Txt>
                    <Txt variant="caption" numberOfLines={1}>
                      {t(`events.${e.event_type}`, { defaultValue: e.event_type })} · {formatQty(Math.abs(Number(e.quantity_change)))} {e.unit}
                      {e.actor_name ? ` · ${e.actor_name}` : ''}
                    </Txt>
                  </View>
                  <Txt variant="caption">{timeAgo(e.created_at, t)}</Txt>
                </View>
              );
            }) : <Txt variant="muted">{t('home.noActivity')}</Txt>}
          </Card>
        </>
      ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 0, paddingTop: 0, backgroundColor: colors.background },
  top: {
    backgroundColor: '#FFFFFF', paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.lg,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28, borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border, marginBottom: spacing.md,
  },
  body: { paddingHorizontal: spacing.lg, gap: 10 },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.field,
    borderWidth: 1, borderColor: colors.border,
  },
  badge: {
    position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4,
    backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFFFFF',
  },
  badgeText: { color: '#FFFFFF', fontSize: 10, lineHeight: 12, fontWeight: '700' },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 2 },
  avatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  hello: { color: colors.text, fontSize: 18, fontWeight: '800' },
  household: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  householdText: { color: colors.textMuted, fontSize: 12 },
  tileValue: { fontSize: 13.5, fontWeight: '800', color: colors.primary },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xs },
  sectionLink: { flexDirection: 'row', alignItems: 'center' },

  scan: {
    backgroundColor: colors.secondarySoft, borderRadius: radius.lg - 4, padding: spacing.md,
    flexDirection: 'row', gap: spacing.md, alignItems: 'center', minHeight: 76,
  },
  scanIcon: {
    width: 52, height: 52, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  scanTitle: { color: colors.primary, fontSize: 17, fontWeight: '800' },
  scanGo: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 10 },
  quick: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm + 2, shadowOpacity: 0,
    elevation: 0, backgroundColor: colors.field, borderWidth: 0,
  },
  quickIcon: {
    width: 42, height: 42, borderRadius: 12, backgroundColor: colors.secondarySoft, alignItems: 'center', justifyContent: 'center',
  },

  storage: { flex: 1, padding: spacing.md, gap: 2 },
  storageIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: colors.secondarySoft, alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  storageCount: { fontSize: 24, fontWeight: '800', color: colors.text },

  grid: { gap: spacing.md },
  stat: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md },
  statIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 22, fontWeight: '800' },

  emptyCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  activity: { paddingVertical: spacing.sm },
  event: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', paddingVertical: spacing.sm },
  eventDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  eventIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
