import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { hapticImpact } from '../utils/platform';
import { useTheme, useThemedStyles } from '../contexts/ThemeContext';
import type { ThemeColors } from '../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../constants/colors';
import { StatusBadge } from './StatusBadge';
import type { Task } from '../types';

interface Props {
  task: Task;
  onPress?: (task: Task) => void;
}

function getAccentColor(task: Task, colors: ThemeColors): string {
  if (task.category === 'commission') return colors.purple;
  if (task.category === 'event') return colors.blue;
  if (task.priority === 'high') return colors.coral;
  if (task.priority === 'medium') return colors.amber;
  return colors.teal;
}

function getDueDateStyle(dueDate: string | null, colors: ThemeColors): { color: string; bold: boolean } {
  if (!dueDate) return { color: colors.textDim, bold: false };
  const now = new Date();
  const due = new Date(dueDate);
  const daysUntil = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (daysUntil <= 0) return { color: colors.coral, bold: true };
  if (daysUntil <= 3) return { color: colors.coral, bold: false };
  return { color: colors.textDim, bold: false };
}

export function TaskCard({ task, onPress }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const accentColor = getAccentColor(task, colors);
  const dueDateStyle = getDueDateStyle(task.due_date, colors);

  const handleLongPress = () => {
    hapticImpact();
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress?.(task)}
      onLongPress={handleLongPress}
      activeOpacity={0.7}
    >
      <View style={[styles.accentBar, { backgroundColor: accentColor }]} />
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>{task.title}</Text>
        {task.description ? (
          <Text style={styles.description} numberOfLines={2}>{task.description}</Text>
        ) : null}
        <View style={styles.footer}>
          <StatusBadge type="task" status={task.status} />
          {task.due_date ? (
            <Text style={[
              styles.date,
              { color: dueDateStyle.color },
              dueDateStyle.bold && styles.dateBold,
            ]}>
              {task.due_date}
            </Text>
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
    title: {
      color: colors.textPrimary,
      fontSize: fs.md,
      fontFamily: fonts.medium,
      marginBottom: spacing.xs,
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
    date: {
      fontSize: fs.xs,
      fontFamily: fonts.regular,
    },
    dateBold: {
      fontFamily: fonts.semibold,
    },
  });
