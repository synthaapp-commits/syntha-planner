import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { router } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useTheme, useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeMode } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../../constants/colors';
import { useAuth } from '../../contexts/AuthContext';
import { SpectrumBar } from '../../components/SpectrumBar';
import { SupporterBadge } from '../../components/SupporterBadge';
import { getSupportStatus } from '../../db/operations';
import type { SupportStatus } from '../../db/operations';
import Svg, { Polygon, Line, Rect, Text as SvgText } from 'react-native-svg';

const APP_VERSION = 'v0.1.0';
const BUILD_NUMBER = '1';
const PRIVACY_POLICY_URL = 'https://syntha.dev/privacy'; // TODO: 実URLに差し替え
const FEEDBACK_URL = 'https://x.com/syntha_dev'; // TODO: 実URLに差し替え

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: string }[] = [
  { value: 'dark', label: 'ダーク', icon: '🌙' },
  { value: 'light', label: 'ライト', icon: '☀️' },
  { value: 'system', label: 'システム', icon: '📱' },
];

function SynthaLogo() {
  const { colors } = useTheme();
  return (
    <Svg width={280} viewBox="0 0 380 230" style={{ alignSelf: 'center' }}>
      <Polygon points="190,16 148,112 232,112" fill="none" stroke={colors.textPrimary} strokeWidth={0.8} opacity={0.4} />
      <Line x1={100} y1={58} x2={168} y2={64} stroke={colors.textMuted} strokeWidth={1.2} opacity={0.25} />
      <Line x1={215} y1={50} x2={290} y2={28} stroke={colors.purple} strokeWidth={2} strokeLinecap="round" opacity={0.85} />
      <Line x1={218} y1={58} x2={293} y2={44} stroke={colors.teal} strokeWidth={2} strokeLinecap="round" opacity={0.85} />
      <Line x1={220} y1={66} x2={295} y2={61} stroke={colors.blue} strokeWidth={2} strokeLinecap="round" opacity={0.85} />
      <Line x1={218} y1={74} x2={293} y2={78} stroke={colors.amber} strokeWidth={2} strokeLinecap="round" opacity={0.85} />
      <Line x1={215} y1={82} x2={290} y2={94} stroke={colors.coral} strokeWidth={2} strokeLinecap="round" opacity={0.85} />
      <SvgText x={155} y={152} fontSize={30} fontWeight="500" fill={colors.textPrimary} letterSpacing={5}>SYNTH</SvgText>
      <SvgText x={295} y={152} fontSize={30} fontWeight="500" fill={colors.purple}>/</SvgText>
      <SvgText x={308} y={152} fontSize={30} fontWeight="500" fill={colors.textPrimary} letterSpacing={5}>A</SvgText>
      <Rect x={120} y={168} width={28} height={2} rx={1} fill={colors.purple} opacity={0.85} />
      <Rect x={148} y={168} width={28} height={2} rx={1} fill={colors.teal} opacity={0.85} />
      <Rect x={176} y={168} width={28} height={2} rx={1} fill={colors.blue} opacity={0.85} />
      <Rect x={204} y={168} width={28} height={2} rx={1} fill={colors.amber} opacity={0.85} />
      <Rect x={232} y={168} width={28} height={2} rx={1} fill={colors.coral} opacity={0.85} />
      <SvgText x={190} y={195} textAnchor="middle" fontSize={9} fontWeight="300" fill={colors.textDim} letterSpacing={4}>SYNTHETIC AETHER</SvgText>
    </Svg>
  );
}

export default function SettingsScreen() {
  const { colors, mode, setMode } = useTheme();
  const { user, signOut } = useAuth();
  const styles = useThemedStyles(createStyles);
  const [supportStatus, setSupportStatus] = useState<SupportStatus | null>(null);

  useFocusEffect(useCallback(() => {
    getSupportStatus().then(setSupportStatus);
  }, []));

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <SynthaLogo />
      <Text style={styles.appName}>SYNTH/A Planner</Text>

      {/* Account Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>アカウント</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>メール</Text>
            <Text style={styles.infoValue} numberOfLines={1}>{user?.email || '未設定'}</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.infoLabel}>SYNTH/A ID</Text>
            <Text style={[styles.infoValue, { color: colors.teal }]}>接続済み</Text>
          </View>
        </View>
        {supportStatus?.is_supporter && (
          <View style={styles.badgeRow}>
            <SupporterBadge />
          </View>
        )}
        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut} activeOpacity={0.7}>
          <Text style={styles.signOutText}>サインアウト</Text>
        </TouchableOpacity>
      </View>

      <SpectrumBar style={styles.spectrumDivider} />

      {/* Theme Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>テーマ</Text>
        <View style={styles.themeRow}>
          {THEME_OPTIONS.map((opt) => (
            <TouchableOpacity key={opt.value} style={[styles.themeBtn, mode === opt.value && styles.themeBtnActive]} onPress={() => setMode(opt.value)} activeOpacity={0.7}>
              <Text style={styles.themeIcon}>{opt.icon}</Text>
              <Text style={[styles.themeLabel, mode === opt.value && styles.themeLabelActive]}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <SpectrumBar style={styles.spectrumDivider} />

      {/* Support Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>応援</Text>
        <TouchableOpacity
          style={styles.supportLink}
          onPress={() => router.push('/support')}
          activeOpacity={0.7}
        >
          <Text style={styles.supportLinkIcon}>💜</Text>
          <Text style={styles.supportLinkText}>SYNTH/A Planner を応援する</Text>
          <Text style={styles.supportLinkArrow}>→</Text>
        </TouchableOpacity>
      </View>

      <SpectrumBar style={styles.spectrumDivider} />

      {/* Info Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>情報</Text>
        <View style={styles.infoCard}>
          <TouchableOpacity
            style={styles.infoRow}
            onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}
            activeOpacity={0.7}
          >
            <Text style={styles.infoLabel}>プライバシーポリシー</Text>
            <Text style={styles.linkArrow}>↗</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.infoRow, { borderBottomWidth: 0 }]}
            onPress={() => Linking.openURL(FEEDBACK_URL)}
            activeOpacity={0.7}
          >
            <Text style={styles.infoLabel}>フィードバック (X)</Text>
            <Text style={styles.linkArrow}>↗</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footerSection}>
        <Text style={styles.versionText}>バージョン {APP_VERSION} (Build {BUILD_NUMBER})</Text>
        <Text style={styles.copyright}>© 2026 SYNTH/A</Text>
        <Text style={styles.footerSub}>SYNTHETIC AETHER</Text>
      </View>
    </ScrollView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    content: { padding: spacing.lg, paddingBottom: spacing.xxl * 2 },
    appName: { color: colors.textPrimary, fontSize: fs.xl, fontFamily: fonts.enSemibold, textAlign: 'center', marginTop: spacing.md, letterSpacing: 2, marginBottom: spacing.xl },
    section: { marginBottom: spacing.lg },
    sectionTitle: { color: colors.purple, fontSize: fs.xs, fontFamily: fonts.medium, letterSpacing: 3, textTransform: 'uppercase', marginBottom: spacing.sm, paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: colors.purple + '25' },
    spectrumDivider: { marginVertical: spacing.md },
    // Theme
    themeRow: { flexDirection: 'row', gap: spacing.sm },
    themeBtn: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderLight, backgroundColor: colors.bgCard },
    themeBtnActive: { borderColor: colors.purple, backgroundColor: colors.purpleBg },
    themeIcon: { fontSize: 24, marginBottom: 6 },
    themeLabel: { color: colors.textMuted, fontSize: fs.sm, fontFamily: fonts.medium },
    themeLabelActive: { color: colors.purple, fontFamily: fonts.semibold },
    // Info Card
    infoCard: { backgroundColor: colors.bgCard, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.borderSubtle },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.borderSubtle },
    infoLabel: { color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.regular },
    infoValue: { color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.medium, maxWidth: '60%' },
    linkArrow: { color: colors.textDim, fontSize: fs.md },
    // Badge
    badgeRow: { marginTop: spacing.sm },
    // Sign out
    signOutBtn: { marginTop: spacing.md, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.coral + '40', alignItems: 'center' },
    signOutText: { color: colors.coral, fontSize: fs.md, fontFamily: fonts.semibold },
    // Support link
    supportLink: {
      flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
      backgroundColor: colors.bgCard, borderRadius: radius.lg, padding: spacing.lg,
      borderWidth: 1, borderColor: colors.purple + '30',
    },
    supportLinkIcon: { fontSize: 20 },
    supportLinkText: { flex: 1, color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.medium },
    supportLinkArrow: { color: colors.purple, fontSize: fs.lg, fontFamily: fonts.medium },
    // Footer
    footerSection: { alignItems: 'center', marginTop: spacing.xl },
    versionText: { color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.regular, marginBottom: spacing.xs },
    copyright: { color: colors.textDim, fontSize: fs.sm, fontFamily: fonts.enRegular, marginBottom: 2 },
    footerSub: { color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.enLight, letterSpacing: 3, opacity: 0.5 },
  });
