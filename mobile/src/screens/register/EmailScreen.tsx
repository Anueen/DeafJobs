import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp, ReduceMotion } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

const BLUE = '#0A66C2';
interface EmailProps { onBack: () => void; onNext: (email: string) => void; initialEmail?: string; }
export default function EmailScreen({ onBack, onNext, initialEmail = '' }: EmailProps) {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState('');
  const busy = false;
  const submit = () => {
    const value = email.trim().toLowerCase();

    if (!value) {
      setError('Please enter your email address.');
      return;
    }

    if (
      value.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    Keyboard.dismiss();
    onNext(value);
  };
  return (
    <SafeAreaView style={styles.root}>
      <LinearGradient colors={['#F5FAFF', '#FFFFFF']} style={StyleSheet.absoluteFill} />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={onBack} style={styles.back}>
          <Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M19 12H5M12 5l-7 7 7 7" stroke={BLUE} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </Pressable>
        <Text style={styles.headerTitle}>Create Account</Text>
        <Text style={styles.step}>STEP 3 OF 4</Text>
      </View>
      <View
        style={styles.progress}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Registration progress"
        accessibilityValue={{
          min: 0,
          max: 4,
          now: 3,
          text: 'Step 3 of 4'
        }}
      >
        {[1, 2, 3, 4].map(n => (
          <View
            key={n}
            style={[
              styles.segment,
              n <= 3 && styles.active
            ]}
          />
        ))}
      </View>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" bounces={false} overScrollMode="never">
          <Animated.View entering={FadeInUp.duration(350).reduceMotion(ReduceMotion.System)} style={styles.form}>
            <Text
              accessibilityRole="header"
              style={styles.title}
            >
              What's your email address?
            </Text>
            <Text style={styles.subtitle}>Enter your email address so we can send you important job updates and account information.</Text>
            <Text style={styles.label}>EMAIL ADDRESS</Text>
            <View style={[styles.field, !!error && styles.invalid]}>
              <TextInput accessibilityLabel="Email address" style={styles.input} value={email} onChangeText={v => { setEmail(v); setError(''); }} placeholder="you@example.com" placeholderTextColor="#64748B" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" maxLength={254} returnKeyType="next" onSubmitEditing={submit} />
            </View>
            {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
          </Animated.View>
          <View style={styles.bottom}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next step"
              onPress={submit}
              style={({ pressed }) => [
                styles.button,
                pressed && { opacity: 0.7 }
              ]}
            >
              <LinearGradient
                colors={['#0A66C2', '#0755A6']}
                style={styles.buttonFill}
              >
                <Text style={styles.buttonText}>
                  Next  ›
                </Text>
              </LinearGradient>
            </Pressable>
            <Text style={styles.footer}>BUILT FOR INCLUSION</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' }, flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10, gap: 10 },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#EDF5FF', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 17, fontWeight: '700', color: '#172B40' }, step: { fontSize: 11, fontWeight: '700', color: BLUE },
  progress: { flexDirection: 'row', gap: 6, marginHorizontal: 24, marginBottom: 12 }, segment: { flex: 1, height: 4, borderRadius: 4, backgroundColor: '#DCE5EF' }, active: { backgroundColor: BLUE },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 12 }, form: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  title: { fontSize: 30, lineHeight: 37, fontWeight: '800', color: '#172B40', textAlign: 'center' },
  subtitle: { fontSize: 15, lineHeight: 22, color: '#64748B', textAlign: 'center', marginTop: 12, marginBottom: 28 },
  label: { fontSize: 12, fontWeight: '700', color: '#172B40', letterSpacing: 0.6, marginBottom: 8, marginTop: 12 },
  field: { minHeight: 54, borderWidth: 1, borderColor: '#DCE5EF', borderRadius: 14, backgroundColor: '#F8FAFC', flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, minHeight: 52, paddingHorizontal: 14, fontSize: 16, color: '#172B40' }, invalid: { borderColor: '#B91C1C' },
  error: { color: '#B91C1C', fontSize: 13, marginTop: 8 }, 
  bottom: { marginTop: 'auto', paddingTop: 24, width: '100%', maxWidth: 480, alignSelf: 'center' },
  button: { borderRadius: 15, overflow: 'hidden' }, buttonFill: { minHeight: 54, alignItems: 'center', justifyContent: 'center' }, buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  footer: { textAlign: 'center', fontSize: 10, letterSpacing: 1.5, color: '#64748B', marginTop: 14 },
});
