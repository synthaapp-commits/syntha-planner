import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import type { ThemeColors } from '../constants/colors';
import { fonts, fontSize as fs, radius } from '../constants/colors';
import type { TaskStatus, CommissionStatus } from '../types';

function getTaskStatusConfig(colors: ThemeColors): Record<TaskStatus, { label: string; color: string }> {
  return {
    todo: { label: '未着手', color: colors.textMuted },
    in_progress: { label: '作業中', color: colors.blue },
    review: { label: '確認待ち', color: colors.amber },
    done: { label: '完了', color: colors.teal },
  };
}

function getCommissionStatusConfig(colors: ThemeColors): Record<CommissionStatus, { label: string; color: string }> {
  return {
    received: { label: '受付', color: colors.purple },
    in_progress: { label: '制作中', color: colors.blue },
    delivered: { label: '納品済', color: colors.teal },
    paid: { label: '完了', color: colors.teal },
    declined: { label: '辞退', color: colors.textDim },
  };
}

type Props =
  | { type: 'task'; status: TaskStatus }
  | { type: 'commission'; status: CommissionStatus };

export function StatusBadge(props: Props) {
  const { colors } = useTheme();
  const config =
    props.type === 'task'
      ? getTaskStatusConfig(colors)[props.status]
      : getCommissionStatusConfig(colors)[props.status];

  return (
    <View style={[styles.badge, { backgroundColor: config.color + '1F' }]}>
      <Text style={[styles.text, { color: config.color }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: fs.xs,
    fontFamily: fonts.semibold,
    letterSpacing: 0.5,
  },
});
