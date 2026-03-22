import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme, useThemedStyles } from '../contexts/ThemeContext';
import type { ThemeColors } from '../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../constants/colors';

export function SupporterBadge() {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>Supporter ★</Text>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    badge: {
      backgroundColor: colors.purpleBg,
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
      borderRadius: radius.pill,
      alignSelf: 'flex-start',
    },
    text: {
      color: colors.purple,
      fontSize: fs.xs,
      fontFamily: fonts.enMedium,
      letterSpacing: 1,
    },
  });
