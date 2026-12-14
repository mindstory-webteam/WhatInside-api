import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/Card';
import { Illo, type IlloName } from '@/components/Illo';
import { Screen } from '@/components/Screen';
import { FeatureTile, SectionLabel } from '@/components/Tiles';
import { Txt } from '@/components/Txt';
import { shadow, spacing } from '@/theme/tokens';

function Tip({ illo, text }: { illo: IlloName; text: string }) {
  return (
    <View style={styles.tip}>
      <Illo name={illo} size={36} />
      <Txt variant="muted" style={{ flex: 1 }}>{text}</Txt>
    </View>
  );
}

export default function AddProduct() {
  const { t } = useTranslation();
  return (
    <Screen title={t('add.title')} subtitle={t('add.subtitle')}>
      <FeatureTile wide tone="green" illo="scan" title={t('add.ocr')} subtitle={t('add.ocrBody')}
                   badge={t('add.recommended')} onPress={() => router.push('/scan/ocr')} testID="add-ocr"
                   style={shadow.raised} />
      <View style={styles.row}>
        <FeatureTile illo="barcode" title={t('add.barcode')} subtitle={t('add.barcodeBody')}
                     onPress={() => router.push('/scan/barcode')} testID="add-barcode" />
        <FeatureTile illo="manual" title={t('add.manual')} subtitle={t('add.manualBody')}
                     onPress={() => router.push({ pathname: '/review', params: { source: 'manual' } })}
                     testID="add-manual" />
      </View>
      <SectionLabel>{t('add.tipsTitle')}</SectionLabel>
      <Card style={{ gap: spacing.md }}>
        <Tip illo="calendar" text={t('add.tip1')} />
        <Tip illo="bell" text={t('add.tip2')} />
        <Tip illo="pantry" text={t('add.tip3')} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  tip: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
