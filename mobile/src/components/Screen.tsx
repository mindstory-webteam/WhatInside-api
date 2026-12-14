import { router } from 'expo-router';
import React from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme/tokens';

import { Hero, onHero } from './Hero';
import { KeyboardScrollProvider, useKeyboardAwareScroll } from './KeyboardAware';
import { useTabBarSpace } from './TabBar';
import { SyncBanner } from './SyncBanner';
import { Txt } from './Txt';
import { Icon } from './Icon';

export function Screen({ children, scroll = true, title, back, right, refreshing, onRefresh, contentStyle, edges,
  background = colors.background, banner = true, subtitle, heroContent, hero = true }: {
  children: React.ReactNode;
  scroll?: boolean;
  title?: string;
  back?: boolean;
  right?: React.ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  background?: string;
  banner?: boolean;
  /** Top-level screens: short line under the big title in the green header. */
  subtitle?: string;
  /** Extra content inside the green header (search box, tabs, profile…). */
  heroContent?: React.ReactNode;
  /** Sub-pages put the back button + title on the green header too (default). Pass false for a plain header. */
  hero?: boolean;
}) {
  // Sub-pages: round back button + centred title. Top-level tabs: large left-aligned title.
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const header = back && hero ? (
    <Hero>
      <View style={[styles.header, styles.heroHeader]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} onPress={goBack}
                   style={({ pressed }) => [styles.back, styles.backOnHero, pressed && { opacity: 0.7 }]}>
          <Icon name="chevron-left" size={24} color="#FFFFFF" />
        </Pressable>
        <Txt variant="heading" style={[styles.title, { color: '#FFFFFF' }]} numberOfLines={1}
             accessibilityRole="header">{title}</Txt>
        <View style={styles.right}>{right}</View>
      </View>
      {heroContent ? <View style={styles.heroContent}>{heroContent}</View> : null}
    </Hero>
  ) : back ? (
    <View style={styles.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={8}
                 style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}
                 onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
        <Icon name="chevron-left" size={24} color={colors.text} />
      </Pressable>
      <Txt variant="heading" style={styles.title} numberOfLines={1} accessibilityRole="header">{title}</Txt>
      <View style={styles.right}>{right}</View>
    </View>
  ) : title ? (
    <Hero>
      <View style={styles.bigHeader}>
        <View style={{ flex: 1 }}>
          <Txt style={styles.bigTitle} numberOfLines={1} accessibilityRole="header">{title}</Txt>
          {subtitle ? <Txt style={styles.bigSubtitle} numberOfLines={2}>{subtitle}</Txt> : null}
        </View>
        {right ? <View style={styles.heroRight}>{right}</View> : null}
      </View>
      {heroContent ? <View style={styles.heroContent}>{heroContent}</View> : null}
    </Hero>
  ) : null;
  const isHero = (!back && !!title) || (!!back && !!hero);
  const keyboardCtx = useKeyboardAwareScroll();
  const tabSpace = useTabBarSpace();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: background }]}
                  edges={edges ?? (isHero ? ['left', 'right'] : ['top', 'left', 'right'])}>
      {header}
      {banner ? <SyncBanner /> : null}
      {scroll ? (
        <KeyboardScrollProvider value={keyboardCtx.context}>
          <ScrollView
            ref={keyboardCtx.scrollRef}
            style={styles.flex}
            contentContainerStyle={[styles.content, contentStyle,
              tabSpace ? { paddingBottom: tabSpace + spacing.lg } : null,
              keyboardCtx.keyboard ? { paddingBottom: spacing.xxl + keyboardCtx.keyboard } : null]}
            keyboardShouldPersistTaps="handled"
            refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh}
                                                          tintColor={colors.primary} /> : undefined}
          >
            {children}
          </ScrollView>
        </KeyboardScrollProvider>
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={[styles.flex, contentStyle]}>{children}</View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl * 2, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, minHeight: 60, gap: spacing.sm },
  back: {
    width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  heroHeader: { paddingHorizontal: 0, minHeight: 48 },
  backOnHero: { backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'transparent' },
  title: { flex: 1, textAlign: 'center', fontWeight: '700' },
  right: { minWidth: 42, alignItems: 'flex-end' },
  bigHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52, gap: spacing.md },
  bigTitle: { fontSize: 28, fontWeight: '800', color: onHero.title, letterSpacing: -0.3 },
  bigSubtitle: { color: onHero.body, fontSize: 14.5 },
  heroRight: { flexDirection: 'row', gap: spacing.sm },
  heroContent: { marginTop: spacing.md },
});
