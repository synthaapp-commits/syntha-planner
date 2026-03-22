import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '../contexts/ThemeContext';
import type { ThemeColors } from '../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../constants/colors';
import { SpectrumBar } from '../components/SpectrumBar';
import { getSupportStatus, updateSupportStatus } from '../db/operations';
import type { SupportStatus } from '../db/operations';
import Svg, { Polygon, Line, Rect, Text as SvgText } from 'react-native-svg';

const DONATION_AMOUNTS = [
  { amount: 100, label: '¥100' },
  { amount: 500, label: '¥500' },
  { amount: 1000, label: '¥1,000' },
];

function SynthaLogoSmall() {
  const { colors } = useTheme();
  return (
    <Svg width={180} viewBox="0 0 380 200" style={{ alignSelf: 'center' }}>
      <Polygon points="190,16 148,100 232,100" fill="none" stroke={colors.textPrimary} strokeWidth={0.8} opacity={0.4} />
      <Line x1={215} y1={50} x2={290} y2={28} stroke={colors.purple} strokeWidth={2} strokeLinecap="round" opacity={0.85} />
      <Line x1={218} y1={58} x2={293} y2={44} stroke={colors.teal} strokeWidth={2} strokeLinecap="round" opacity={0.85} />
      <Line x1={220} y1={66} x2={295} y2={61} stroke={colors.blue} strokeWidth={2} strokeLinecap="round" opacity={0.85} />
      <Line x1={218} y1={74} x2={293} y2={78} stroke={colors.amber} strokeWidth={2} strokeLinecap="round" opacity={0.85} />
      <Line x1={215} y1={82} x2={290} y2={94} stroke={colors.coral} strokeWidth={2} strokeLinecap="round" opacity={0.85} />
      <SvgText x={155} y={140} fontSize={28} fontWeight="500" fill={colors.textPrimary} letterSpacing={5}>SYNTH</SvgText>
      <SvgText x={290} y={140} fontSize={28} fontWeight="500" fill={colors.purple}>/</SvgText>
      <SvgText x={302} y={140} fontSize={28} fontWeight="500" fill={colors.textPrimary} letterSpacing={5}>A</SvgText>
      <Rect x={120} y={155} width={26} height={2} rx={1} fill={colors.purple} opacity={0.85} />
      <Rect x={146} y={155} width={26} height={2} rx={1} fill={colors.teal} opacity={0.85} />
      <Rect x={172} y={155} width={26} height={2} rx={1} fill={colors.blue} opacity={0.85} />
      <Rect x={198} y={155} width={26} height={2} rx={1} fill={colors.amber} opacity={0.85} />
      <Rect x={224} y={155} width={26} height={2} rx={1} fill={colors.coral} opacity={0.85} />
    </Svg>
  );
}

export default function SupportScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [status, setStatus] = useState<SupportStatus | null>(null);

  useEffect(() => {
    getSupportStatus().then(setStatus);
  }, []);

  const handleDonation = (amount: number) => {
    Alert.alert(
      '準備中',
      `¥${amount.toLocaleString()} の課金機能は準備中です。\nもうしばらくお待ちください。`,
      [{ text: 'OK' }]
    );
  };

  const handleCustomDonation = () => {
    Alert.alert(
      '準備中',
      'カスタム金額での課金機能は準備中です。\nもうしばらくお待ちください。',
      [{ text: 'OK' }]
    );
  };

  const handleAdView = () => {
    Alert.alert(
      '準備中',
      '広告視聴機能は準備中です。\nもうしばらくお待ちください。',
      [{ text: 'OK' }]
    );
  };

  const adViewsNeeded = status ? Math.max(0, 5 - status.ad_views) : 5;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Back button */}
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backBtnText}>← 戻る</Text>
      </TouchableOpacity>

      <SynthaLogoSmall />

      <Text style={styles.title}>SYNTH/A Planner を応援する</Text>

      <Text style={styles.description}>
        このアプリはクリエイターの声で進化します。{'\n'}
        応援いただいた方には感謝の印として{'\n'}
        サポーターバッジをお贈りします。
      </Text>

      <SpectrumBar height={2} style={styles.divider} />

      {/* Donation Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionIcon}>💰</Text>
          <Text style={styles.sectionTitle}>課金で応援する</Text>
        </View>

        <View style={styles.amountRow}>
          {DONATION_AMOUNTS.map((d) => (
            <TouchableOpacity
              key={d.amount}
              style={styles.amountBtn}
              onPress={() => handleDonation(d.amount)}
              activeOpacity={0.7}
            >
              <Text style={styles.amountBtnText}>{d.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.customBtn} onPress={handleCustomDonation} activeOpacity={0.7}>
          <Text style={styles.customBtnText}>任意の金額</Text>
        </TouchableOpacity>

        <Text style={styles.note}>Stripeによる安全な決済</Text>
      </View>

      <SpectrumBar height={2} style={styles.divider} />

      {/* Ad Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionIcon}>📺</Text>
          <Text style={styles.sectionTitle}>広告を見て応援する</Text>
        </View>

        <TouchableOpacity style={styles.adBtn} onPress={handleAdView} activeOpacity={0.7}>
          <Text style={styles.adBtnText}>15秒の動画を見る</Text>
        </TouchableOpacity>

        <Text style={styles.note}>
          {adViewsNeeded > 0
            ? `あと${adViewsNeeded}回の視聴でサポーターバッジ獲得`
            : 'サポーターバッジ獲得済み'}
        </Text>
      </View>

      <SpectrumBar height={2} style={styles.divider} />

      {/* Benefits */}
      <View style={styles.section}>
        <Text style={styles.benefitsTitle}>サポーター特典</Text>

        <View style={styles.benefitRow}>
          <Text style={styles.benefitCheck}>✓</Text>
          <Text style={styles.benefitText}>サポーターバッジ（プロフィールに表示）</Text>
        </View>
        <View style={styles.benefitRow}>
          <Text style={styles.benefitCheck}>✓</Text>
          <Text style={styles.benefitText}>開発ロードマップ投票権（月1回）</Text>
        </View>
        <View style={styles.benefitRow}>
          <Text style={styles.benefitCheck}>✓</Text>
          <Text style={styles.benefitText}>応援ポップアップの永久非表示</Text>
        </View>
      </View>

      <Text style={styles.footer}>応援は任意です。アプリの全機能は無料でご利用いただけます。</Text>
    </ScrollView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    content: { padding: spacing.lg, paddingBottom: spacing.xxl * 2 },
    backBtn: { marginBottom: spacing.md },
    backBtnText: { color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.regular },
    title: {
      color: colors.textPrimary, fontSize: fs.xl, fontFamily: fonts.medium,
      textAlign: 'center', marginTop: spacing.md, marginBottom: spacing.md, letterSpacing: 1,
    },
    description: {
      color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.regular,
      textAlign: 'center', lineHeight: 24,
    },
    divider: { marginVertical: spacing.lg },
    section: { marginBottom: spacing.sm },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
    sectionIcon: { fontSize: 20 },
    sectionTitle: { color: colors.textPrimary, fontSize: fs.lg, fontFamily: fonts.medium },
    amountRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
    amountBtn: {
      flex: 1, alignItems: 'center', paddingVertical: spacing.md,
      backgroundColor: colors.bgCard, borderRadius: radius.md,
      borderWidth: 1, borderColor: colors.purple + '40',
    },
    amountBtnText: { color: colors.purple, fontSize: fs.lg, fontFamily: fonts.semibold },
    customBtn: {
      alignItems: 'center', paddingVertical: spacing.md,
      backgroundColor: colors.bgCard, borderRadius: radius.md,
      borderWidth: 1, borderColor: colors.borderSubtle,
    },
    customBtnText: { color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.regular },
    note: {
      color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.regular,
      textAlign: 'center', marginTop: spacing.sm,
    },
    adBtn: {
      alignItems: 'center', paddingVertical: spacing.lg,
      backgroundColor: colors.bgCard, borderRadius: radius.md,
      borderWidth: 1, borderColor: colors.amber + '40',
    },
    adBtnText: { color: colors.amber, fontSize: fs.md, fontFamily: fonts.semibold },
    benefitsTitle: {
      color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.medium,
      marginBottom: spacing.md,
    },
    benefitRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
    benefitCheck: { color: colors.teal, fontSize: fs.md, fontFamily: fonts.semibold },
    benefitText: { color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.regular },
    footer: {
      color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.regular,
      textAlign: 'center', marginTop: spacing.xl, lineHeight: 18,
    },
  });
