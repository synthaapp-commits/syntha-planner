import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Platform } from 'react-native';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '../contexts/ThemeContext';
import type { ThemeColors } from '../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../constants/colors';
import { SpectrumBar } from './SpectrumBar';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function SupportPopup({ visible, onClose }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const handleSupport = () => {
    onClose();
    router.push('/support');
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <SpectrumBar height={3} style={styles.spectrumBar} />

          <Text style={styles.title}>
            SYNTH/A Planner をご利用いただき{'\n'}ありがとうございます！
          </Text>

          <Text style={styles.description}>
            このアプリの開発を応援しませんか？
          </Text>

          <TouchableOpacity style={styles.supportBtn} onPress={handleSupport} activeOpacity={0.7}>
            <Text style={styles.supportBtnText}>応援ページへ</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.laterBtn} onPress={onClose} activeOpacity={0.7}>
            <Text style={styles.laterBtnText}>あとで</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.6)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing.lg,
    },
    container: {
      backgroundColor: colors.bgElevated,
      borderRadius: radius.xl,
      padding: spacing.xl,
      width: '100%',
      maxWidth: 340,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.borderSubtle,
    },
    spectrumBar: {
      width: 80,
      marginBottom: spacing.lg,
    },
    title: {
      color: colors.textPrimary,
      fontSize: fs.md,
      fontFamily: fonts.medium,
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: spacing.md,
    },
    description: {
      color: colors.textMuted,
      fontSize: fs.md,
      fontFamily: fonts.regular,
      textAlign: 'center',
      marginBottom: spacing.xl,
    },
    supportBtn: {
      backgroundColor: colors.purple,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
      borderRadius: radius.md,
      width: '100%',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    supportBtnText: {
      color: '#FFFFFF',
      fontSize: fs.md,
      fontFamily: fonts.semibold,
    },
    laterBtn: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
      width: '100%',
      alignItems: 'center',
    },
    laterBtnText: {
      color: colors.textMuted,
      fontSize: fs.md,
      fontFamily: fonts.medium,
    },
  });
