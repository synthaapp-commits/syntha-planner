import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme, useThemedStyles } from '../contexts/ThemeContext';
import type { ThemeColors } from '../constants/colors';
import { fonts, radius } from '../constants/colors';

interface Props {
  date: Date;
  isSelected: boolean;
  isToday: boolean;
  taskCount: number;
  onPress: (date: Date) => void;
  compact?: boolean;
  isOutsideMonth?: boolean;
  priorityColor?: string;
}

const DAYS_JP = ['日', '月', '火', '水', '木', '金', '土'];

export function CalendarDay({ date, isSelected, isToday, taskCount, onPress, compact, isOutsideMonth, priorityColor }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const dotColor = priorityColor || colors.purple;

  return (
    <TouchableOpacity
      style={[
        compact ? styles.containerCompact : styles.container,
        isSelected && styles.selected,
        isToday && !isSelected && styles.today,
        isOutsideMonth && styles.outsideMonth,
      ]}
      onPress={() => onPress(date)}
      activeOpacity={0.7}
    >
      {!compact && (
        <Text style={[
          styles.dayName,
          date.getDay() === 0 && { color: colors.coral },
          date.getDay() === 6 && { color: colors.blue },
        ]}>
          {DAYS_JP[date.getDay()]}
        </Text>
      )}
      <Text style={[
        compact ? styles.dayNumberCompact : styles.dayNumber,
        isSelected && styles.selectedText,
        isOutsideMonth && styles.outsideMonthText,
      ]}>
        {date.getDate()}
      </Text>
      {taskCount > 0 && (
        <View style={compact ? styles.dotContainerCompact : styles.dotContainer}>
          <View style={[styles.dot, { backgroundColor: dotColor }, isSelected && styles.dotSelected]} />
        </View>
      )}
    </TouchableOpacity>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 6,
      borderRadius: radius.md,
      minWidth: 44,
    },
    containerCompact: {
      alignItems: 'center',
      paddingVertical: 4,
      borderRadius: radius.sm,
      flex: 1,
      minHeight: 40,
      justifyContent: 'center',
      backgroundColor: colors.bgCard,
      margin: 1,
    },
    selected: {
      backgroundColor: colors.purple,
    },
    today: {
      borderWidth: 2,
      borderColor: colors.purple,
    },
    outsideMonth: {
      opacity: 0.3,
    },
    outsideMonthText: {
      opacity: 0.5,
    },
    dayName: {
      color: colors.textDim,
      fontSize: 11,
      fontFamily: fonts.medium,
      letterSpacing: 1,
      marginBottom: 4,
    },
    dayNumber: {
      color: colors.textPrimary,
      fontSize: 16,
      fontFamily: fonts.semibold,
    },
    dayNumberCompact: {
      color: colors.textPrimary,
      fontSize: 13,
      fontFamily: fonts.medium,
    },
    selectedText: {
      color: '#FFFFFF',
    },
    dotContainer: {
      marginTop: 4,
      height: 6,
    },
    dotContainerCompact: {
      marginTop: 2,
      height: 5,
    },
    dot: {
      width: 5,
      height: 5,
      borderRadius: 2.5,
    },
    dotSelected: {
      backgroundColor: '#FFFFFF',
    },
  });
