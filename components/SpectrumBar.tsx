import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SPECTRUM_COLORS } from '../constants/colors';

interface Props {
  height?: number;
  style?: object;
}

export function SpectrumBar({ height = 2, style }: Props) {
  return (
    <View style={[styles.container, { height }, style]}>
      {SPECTRUM_COLORS.map((color, i) => (
        <View key={i} style={[styles.segment, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 1,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
  },
});
