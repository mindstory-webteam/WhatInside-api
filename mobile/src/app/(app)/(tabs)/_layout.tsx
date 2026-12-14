import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FloatingTabBar, TabBarSpaceContext, tabBarSpace } from '@/components/TabBar';

export default function TabsLayout() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <TabBarSpaceContext.Provider value={tabBarSpace(insets.bottom)}>
    <Tabs tabBar={(props) => <FloatingTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: t('tabs.home') }} />
      <Tabs.Screen name="inventory" options={{ title: t('tabs.inventory') }} />
      <Tabs.Screen name="add" options={{ title: t('tabs.add') }} />
      <Tabs.Screen name="reminders" options={{ title: t('tabs.reminders') }} />
      <Tabs.Screen name="more" options={{ title: t('tabs.more') }} />
    </Tabs>
    </TabBarSpaceContext.Provider>
  );
}
