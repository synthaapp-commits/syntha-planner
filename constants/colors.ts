// SYNTH/A Brand Kit — Design System

export interface ThemeColors {
  // Backgrounds
  bgPrimary: string;
  bgCard: string;
  bgElevated: string;

  // Text
  textPrimary: string;
  textMuted: string;
  textDim: string;

  // Spectrum colors
  purple: string;
  teal: string;
  blue: string;
  amber: string;
  coral: string;
  pink: string;

  // Semantic aliases
  success: string;
  warning: string;
  danger: string;
  info: string;

  // Borders
  borderSubtle: string;
  borderLight: string;

  // Spectrum with opacity (backgrounds)
  purpleBg: string;
  tealBg: string;
  blueBg: string;
  amberBg: string;
  coralBg: string;
}

const SPECTRUM = {
  purple: '#7F77DD',
  teal: '#1D9E75',
  blue: '#378ADD',
  amber: '#EF9F27',
  coral: '#D85A30',
  pink: '#D4537E',
  success: '#1D9E75',
  warning: '#EF9F27',
  danger: '#D85A30',
  info: '#378ADD',
};

export const darkTheme: ThemeColors = {
  ...SPECTRUM,
  bgPrimary: '#0B0D14',
  bgCard: '#12141E',
  bgElevated: '#1A1D2B',
  textPrimary: '#E8ECF1',
  textMuted: '#8891A0',
  textDim: '#515A6A',
  borderSubtle: 'rgba(255,255,255,0.04)',
  borderLight: 'rgba(255,255,255,0.08)',
  purpleBg: 'rgba(127,119,221,0.12)',
  tealBg: 'rgba(29,158,117,0.12)',
  blueBg: 'rgba(55,138,221,0.12)',
  amberBg: 'rgba(239,159,39,0.12)',
  coralBg: 'rgba(216,90,48,0.12)',
};

export const lightTheme: ThemeColors = {
  ...SPECTRUM,
  bgPrimary: '#F5F5F3',
  bgCard: '#FFFFFF',
  bgElevated: '#EDEDED',
  textPrimary: '#2C2C2A',
  textMuted: '#666666',
  textDim: '#999999',
  borderSubtle: 'rgba(0,0,0,0.04)',
  borderLight: 'rgba(0,0,0,0.08)',
  purpleBg: 'rgba(127,119,221,0.10)',
  tealBg: 'rgba(29,158,117,0.10)',
  blueBg: 'rgba(55,138,221,0.10)',
  amberBg: 'rgba(239,159,39,0.10)',
  coralBg: 'rgba(216,90,48,0.10)',
};

export function getThemeColors(mode: 'dark' | 'light'): ThemeColors {
  return mode === 'dark' ? darkTheme : lightTheme;
}

// Design Tokens
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
};

export const fontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 20,
  xxl: 28,
  display: 36,
};

// Font families (loaded via expo-font)
// English-only text: Outfit, Japanese text: M PLUS 1
export const fonts = {
  // Japanese (default for all UI text)
  light: 'MPLUS1_300Light',
  regular: 'MPLUS1_400Regular',
  medium: 'MPLUS1_500Medium',
  semibold: 'MPLUS1_600SemiBold',
  // English-only (logos, brand text)
  enLight: 'Outfit_300Light',
  enRegular: 'Outfit_400Regular',
  enMedium: 'Outfit_500Medium',
  enSemibold: 'Outfit_600SemiBold',
};

// Spectrum array for SpectrumBar
export const SPECTRUM_COLORS = ['#7F77DD', '#1D9E75', '#378ADD', '#EF9F27', '#D85A30'];
