import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { hapticImpact } from '../utils/platform';
import { useTheme, useThemedStyles } from '../contexts/ThemeContext';
import type { ThemeColors } from '../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../constants/colors';
import { StatusBadge } from './StatusBadge';
import type { Commission, CommissionStatus } from '../types';

const TEMPLATE_ICONS: Record<string, string> = {
  illustration: '🎨', video: '🎬', music: '🎵', live2d: '✨', general: '📋',
};

function getStatusColor(status: CommissionStatus, colors: ThemeColors): string {
  const map: Record<CommissionStatus, string> = {
    received: colors.purple,
    in_progress: colors.blue,
    delivered: colors.teal,
    paid: colors.teal,
    declined: colors.textDim,
  };
  return map[status];
}

interface Props {
  commission: Commission;
  onPress?: (commission: Commission) => void;
}

export function CommissionCard({ commission, onPress }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const icon = TEMPLATE_ICONS[commission.template_type] || '📋';
  const accentColor = getStatusColor(commission.status, colors);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress?.(commission)}
      onLongPress={() => hapticImpact()}
      activeOpacity={0.7}
    >
      <View style={[styles.accentBar, { backgroundColor: accentColor }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.icon}>{icon}</Text>
          <Text style={styles.client} numberOfLines={1}>
            {commission.client_name || '(クライアント未設定)'}
          </Text>
          <StatusBadge type="commission" status={commission.status} />
        </View>
        {commission.description ? (
          <Text style={styles.description} numberOfLines={2}>{commission.description}</Text>
        ) : null}
        <View style={styles.footer}>
          {commission.price > 0 ? (
            <Text style={styles.price}>¥{commission.price.toLocaleString()}</Text>
          ) : (
            <Text style={styles.priceEmpty}>金額未設定</Text>
          )}
          {commission.deadline ? (
            <Text style={styles.deadline}>〆 {commission.deadline}</Text>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.bgCard,
      borderRadius: radius.lg,
      marginBottom: spacing.sm,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      flexDirection: 'row',
      overflow: 'hidden',
    },
    accentBar: {
      width: 3,
      borderTopLeftRadius: radius.lg,
      borderBottomLeftRadius: radius.lg,
    },
    content: {
      flex: 1,
      padding: spacing.md,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.sm,
      gap: spacing.sm,
    },
    icon: { fontSize: 20 },
    client: {
      color: colors.textPrimary,
      fontSize: fs.md,
      fontFamily: fonts.medium,
      flex: 1,
    },
    description: {
      color: colors.textMuted,
      fontSize: fs.sm,
      fontFamily: fonts.regular,
      marginBottom: spacing.sm,
      lineHeight: 18,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    price: {
      color: colors.amber,
      fontSize: fs.lg,
      fontFamily: fonts.semibold,
    },
    priceEmpty: {
      color: colors.textDim,
      fontSize: fs.sm,
      fontFamily: fonts.regular,
    },
    deadline: {
      color: colors.amber,
      fontSize: fs.sm,
      fontFamily: fonts.medium,
    },
  });
