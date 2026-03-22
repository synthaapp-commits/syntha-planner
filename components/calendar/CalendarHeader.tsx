import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, fontSize as fs, spacing } from '../../constants/colors';
import type { CalendarViewMode } from '../../utils/calendar';
import { getHeaderLabel } from '../../utils/calendar';
import { ViewModeToggle } from './ViewModeToggle';
import { SpectrumBar } from '../SpectrumBar';

interface Props {
  selectedDate: Date;
  viewMode: CalendarViewMode;
  onChangeMode: (mode: CalendarViewMode) => void;
  onNavigate: (direction: number) => void;
  onToday: () => void;
}

export function CalendarHeader({ selectedDate, viewMode, onChangeMode, onNavigate, onToday }: Props) {
  const styles = useThemedStyles(createStyles);
  const headerLabel = getHeaderLabel(selectedDate, viewMode);

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <TouchableOpacity onPress={() => onNavigate(-1)} style={styles.navBtn}>
          <Text style={styles.navText}>‹</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onToday} activeOpacity={0.7}>
          <Text style={styles.headerLabel}>{headerLabel}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onNavigate(1)} style={styles.navBtn}>
          <Text style={styles.navText}>›</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.toggleRow}>
        <ViewModeToggle viewMode={viewMode} onChangeMode={onChangeMode} />
      </View>
      <SpectrumBar style={styles.spectrumBar} />
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
      paddingBottom: spacing.xs,
    },
    topRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    navBtn: {
      padding: spacing.sm,
    },
    navText: {
      color: colors.textMuted,
      fontSize: 24,
      fontFamily: fonts.light,
    },
    headerLabel: {
      color: colors.textPrimary,
      fontSize: fs.xl,
      fontFamily: fonts.medium,
    },
    toggleRow: {
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    spectrumBar: {
      marginTop: spacing.xs,
    },
  });
