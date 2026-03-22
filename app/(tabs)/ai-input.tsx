import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../../constants/colors';
import { SpectrumBar } from '../../components/SpectrumBar';

export default function AIInputScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <SpectrumBar height={3} style={styles.spectrumBar} />

        <Text style={styles.title}>AI入力モード</Text>
        <Text style={styles.subtitle}>Coming Soon</Text>

        <View style={styles.descriptionCard}>
          <Text style={styles.description}>
            依頼ページのURLやテキストをコピペするだけで、{'\n'}
            AIが内容を解析し、タスクカードを自動生成します。
          </Text>

          <View style={styles.divider} />

          <Text style={styles.description}>
            自然言語での入力にも対応予定です。
          </Text>

          <View style={styles.exampleBox}>
            <Text style={styles.exampleLabel}>入力例</Text>
            <Text style={styles.exampleText}>
              「来月末納品のイラスト依頼、ラフは2週間後まで」
            </Text>
            <Text style={styles.exampleArrow}>↓</Text>
            <Text style={styles.exampleResult}>
              マイルストーンが自動展開
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.noteRow}>
            <Text style={styles.noteIcon}>🔒</Text>
            <Text style={styles.noteText}>
              AIの解析結果は必ず確認画面を通します。{'\n'}
              自動で確定されることはありません。
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.supportBtn}
          onPress={() => router.push('/support')}
          activeOpacity={0.7}
        >
          <Text style={styles.supportBtnText}>開発を応援する</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    content: { padding: spacing.lg, paddingBottom: spacing.xxl },
    hero: {
      flex: 1,
      alignItems: 'center',
      paddingTop: spacing.xxl,
    },
    spectrumBar: {
      width: 120,
      marginBottom: spacing.xl,
    },
    title: {
      color: colors.textPrimary,
      fontSize: fs.xl,
      fontFamily: fonts.medium,
      marginBottom: spacing.sm,
      letterSpacing: 1,
    },
    subtitle: {
      color: colors.purple,
      fontSize: fs.lg,
      fontFamily: fonts.regular,
      marginBottom: spacing.xl,
    },
    descriptionCard: {
      backgroundColor: colors.bgCard,
      borderRadius: radius.lg,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      width: '100%',
    },
    description: {
      color: colors.textMuted,
      fontSize: fs.md,
      fontFamily: fonts.regular,
      lineHeight: 24,
      textAlign: 'center',
    },
    divider: {
      height: 1,
      backgroundColor: colors.borderSubtle,
      marginVertical: spacing.lg,
    },
    exampleBox: {
      backgroundColor: colors.bgElevated,
      borderRadius: radius.md,
      padding: spacing.md,
      marginTop: spacing.md,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.borderSubtle,
    },
    exampleLabel: {
      color: colors.textDim,
      fontSize: fs.xs,
      fontFamily: fonts.medium,
      letterSpacing: 2,
      textTransform: 'uppercase',
      marginBottom: spacing.sm,
    },
    exampleText: {
      color: colors.textPrimary,
      fontSize: fs.sm,
      fontFamily: fonts.regular,
      textAlign: 'center',
      lineHeight: 20,
    },
    exampleArrow: {
      color: colors.purple,
      fontSize: fs.lg,
      marginVertical: spacing.xs,
    },
    exampleResult: {
      color: colors.purple,
      fontSize: fs.sm,
      fontFamily: fonts.medium,
    },
    noteRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.sm,
    },
    noteIcon: { fontSize: 16, marginTop: 2 },
    noteText: {
      flex: 1,
      color: colors.textDim,
      fontSize: fs.sm,
      fontFamily: fonts.regular,
      lineHeight: 20,
    },
    supportBtn: {
      marginTop: spacing.xl,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.purple + '40',
      backgroundColor: colors.purpleBg,
    },
    supportBtnText: {
      color: colors.purple,
      fontSize: fs.md,
      fontFamily: fonts.medium,
    },
  });
