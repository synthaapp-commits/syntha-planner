import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import Svg, { Polygon, Line, Text as SvgText } from 'react-native-svg';
import { useTheme, useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../../constants/colors';
import { useAuth } from '../../contexts/AuthContext';
import { SpectrumBar } from '../../components/SpectrumBar';

function SynthaLogoSmall() {
  const { colors } = useTheme();
  return (
    <Svg width={200} viewBox="0 0 420 64" style={{ alignSelf: 'center' }}>
      <Polygon points="40,4 18,52 62,52" fill="none" stroke={colors.textPrimary} strokeWidth={0.8} opacity={0.4} />
      <Line x1={2} y1={26} x2={28} y2={28} stroke={colors.textMuted} strokeWidth={1} opacity={0.25} />
      <Line x1={52} y1={22} x2={76} y2={13} stroke={colors.purple} strokeWidth={1.5} strokeLinecap="round" opacity={0.85} />
      <Line x1={54} y1={27} x2={78} y2={22} stroke={colors.teal} strokeWidth={1.5} strokeLinecap="round" opacity={0.85} />
      <Line x1={55} y1={32} x2={79} y2={31} stroke={colors.blue} strokeWidth={1.5} strokeLinecap="round" opacity={0.85} />
      <Line x1={54} y1={37} x2={78} y2={40} stroke={colors.amber} strokeWidth={1.5} strokeLinecap="round" opacity={0.85} />
      <Line x1={52} y1={42} x2={76} y2={49} stroke={colors.coral} strokeWidth={1.5} strokeLinecap="round" opacity={0.85} />
      <SvgText x={92} y={37} fontSize={24} fontWeight="500" fill={colors.textPrimary} letterSpacing={3}>SYNTH</SvgText>
      <SvgText x={222} y={37} fontSize={24} fontWeight="500" fill={colors.purple}>/</SvgText>
      <SvgText x={233} y={37} fontSize={24} fontWeight="500" fill={colors.textPrimary} letterSpacing={3}>A</SvgText>
      <SvgText x={92} y={54} fontSize={8.5} fontWeight="300" fill={colors.textDim} letterSpacing={3}>SYNTHETIC AETHER</SvgText>
    </Svg>
  );
}

export default function LoginScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    // テストモード: 空欄ならスキップ
    if (!email.trim() && !password) {
      router.replace('/(tabs)/calendar');
      return;
    }
    if (!email.trim() || !password) { setError('メールアドレスとパスワードを入力してください'); return; }
    setError(''); setLoading(true);
    const result = await signIn(email.trim(), password);
    setLoading(false);
    if (result.error) { setError(result.error); } else { router.replace('/(tabs)/calendar'); }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.logoSection}>
          <SynthaLogoSmall />
          <Text style={styles.appTitle}>Planner</Text>
        </View>
        <SpectrumBar style={styles.spectrumBar} />
        <Text style={styles.heading}>サインイン</Text>
        {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
        <Text style={styles.label}>メールアドレス</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="your@email.com" placeholderTextColor={colors.textDim} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
        <Text style={styles.label}>パスワード</Text>
        <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="パスワードを入力" placeholderTextColor={colors.textDim} secureTextEntry />
        <TouchableOpacity style={[styles.submitBtn, loading && styles.submitBtnDisabled]} onPress={handleSignIn} disabled={loading} activeOpacity={0.8}>
          {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitText}>サインイン</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={styles.switchLink} onPress={() => router.replace('/(auth)/signup')}>
          <Text style={styles.switchText}>アカウントをお持ちでない方は <Text style={styles.switchHighlight}>新規登録</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    content: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
    logoSection: { alignItems: 'center', marginBottom: spacing.sm },
    appTitle: { color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.enLight, letterSpacing: 4, marginTop: spacing.xs },
    spectrumBar: { marginVertical: spacing.lg },
    heading: { color: colors.textPrimary, fontSize: fs.xxl, fontFamily: fonts.semibold, marginBottom: spacing.lg, textAlign: 'center' },
    errorBox: { backgroundColor: colors.coralBg, borderWidth: 1, borderColor: colors.coral + '40', borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
    errorText: { color: colors.coral, fontSize: fs.sm, fontFamily: fonts.medium, textAlign: 'center' },
    label: { color: colors.textMuted, fontSize: fs.sm, fontFamily: fonts.medium, letterSpacing: 1, marginBottom: spacing.sm, marginTop: spacing.md },
    input: { backgroundColor: colors.bgCard, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: spacing.md, color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.regular, borderWidth: 1, borderColor: colors.borderSubtle },
    submitBtn: { backgroundColor: colors.purple, borderRadius: radius.md, padding: spacing.md, alignItems: 'center', marginTop: spacing.xl },
    submitBtnDisabled: { opacity: 0.6 },
    submitText: { color: '#FFFFFF', fontSize: fs.lg, fontFamily: fonts.semibold },
    switchLink: { marginTop: spacing.lg, alignItems: 'center', padding: spacing.sm },
    switchText: { color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.regular },
    switchHighlight: { color: colors.purple, fontFamily: fonts.semibold },
  });
