import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, radius } from '../../constants/colors';
import type { CalendarViewMode } from '../../utils/calendar';

const MODES: { value: CalendarViewMode; label: string }[] = [
  { value: 'month', label: '月' },
  { value: 'week', label: '週' },
  { value: 'day', label: '日' },
];

interface Props {
  viewMode: CalendarViewMode;
  onChangeMode: (mode: CalendarViewMode) => void;
}

export function ViewModeToggle({ viewMode, onChangeMode }: Props) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      {MODES.map((m) => (
        <TouchableOpacity
          key={m.value}
          style={[styles.btn, viewMode === m.value && styles.btnActive]}
          onPress={() => onChangeMode(m.value)}
          activeOpacity={0.7}
        >
          <Text style={[styles.label, viewMode === m.value && styles.labelActive]}>
            {m.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      backgroundColor: colors.bgCard,
      borderRadius: radius.pill,
      padding: 2,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
    },
    btn: {
      paddingHorizontal: 16,
      paddingVertical: 6,
      borderRadius: radius.pill,
    },
    btnActive: {
      backgroundColor: colors.purple,
    },
    label: {
      color: colors.textMuted,
      fontSize: 13,
      fontFamily: fonts.semibold,
    },
    labelActive: {
      color: '#FFFFFF',
    },
  });
