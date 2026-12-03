import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp, ReduceMotion } from 'react-native-reanimated';
import Svg, { Path, Circle } from 'react-native-svg';

const BLUE = '#0A66C2';
interface PasswordProps { onBack: () => void; onCreateAccount: (password: string) => void | Promise<void>; }
function Eye({ visible }: { visible: boolean }) {
  return <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" stroke="#64748B" strokeWidth={1.8} /><Circle cx={12} cy={12} r={3} stroke="#64748B" strokeWidth={1.8} />{!visible && <Path d="M3 3l18 18" stroke="#64748B" strokeWidth={2} />}</Svg>;
}
export default function PasswordScreen({ onBack, onCreateAccount }: PasswordProps) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const confirmRef = React.useRef<React.ComponentRef<typeof TextInput>>(null);
  const lock = React.useRef(false);
  const submit = async () => {
    if (lock.current) return;

    if (password.length < 8 || !password.trim()) {
      setError('Use at least 8 characters.');
      return;
    }

    const passwordBytes = Array.from(password).reduce(
      (total, character) => {
        const code = character.codePointAt(0) ?? 0;

        return total + (
          code <= 0x7F ? 1 :
            code <= 0x7FF ? 2 :
              code <= 0xFFFF ? 3 : 4
        );
      },
      0
    );

    if (passwordBytes > 72) {
      setError('Password is too long. Maximum 72 bytes.');
      return;
    }

    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    Keyboard.dismiss();

    lock.current = true;
    setBusy(true);
    setError('');

    try {
      await onCreateAccount(password);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to create account. Please try again.'
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <SafeAreaView style={styles.root}>
      <LinearGradient colors={['#F5FAFF', '#FFFFFF']} style={StyleSheet.absoluteFill} />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          accessibilityState={{ disabled: busy }}
          disabled={busy}
          onPress={onBack}
          style={[
            styles.back,
            busy && { opacity: 0.5 }
          ]}
        >          <Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M19 12H5M12 5l-7 7 7 7" stroke={BLUE} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </Pressable>
        <Text style={styles.headerTitle}>Create Account</Text>
        <Text style={styles.step}>STEP 4 OF 4</Text>
      </View>
      <View
        style={styles.progress}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Registration progress"
        accessibilityValue={{
          min: 0,
          max: 4,
          now: 4,
          text: 'Step 4 of 4'
        }}
      >
        {[1, 2, 3, 4].map(n => (
          <View
            key={n}
            style={[
              styles.segment,
              styles.active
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
              Create your password
            </Text>

            <Text style={styles.subtitle}>
              Choose a strong password to keep your
              DeafJobs.in account safe.
            </Text>
            <Text style={styles.label}>PASSWORD</Text>
            <View style={styles.field}>
              <TextInput accessibilityLabel="Password" style={styles.input} value={password} onChangeText={v => { setPassword(v); setError(''); }} secureTextEntry={!show} autoCapitalize="none" autoCorrect={false} autoComplete="new-password" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => confirmRef.current?.focus()} editable={!busy} />
              <Pressable accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'} onPress={() => setShow(v => !v)} style={styles.eye}><Eye visible={show} /></Pressable>
            </View>
            <Text style={styles.label}>CONFIRM PASSWORD</Text>
            <View style={styles.field}>
              <TextInput ref={confirmRef} accessibilityLabel="Confirm password" style={styles.input} value={confirm} onChangeText={v => { setConfirm(v); setError(''); }} secureTextEntry={!showConfirm} autoCapitalize="none" autoCorrect={false} autoComplete="new-password" returnKeyType="done" onSubmitEditing={submit} editable={!busy} />
              <Pressable accessibilityRole="button" accessibilityLabel={showConfirm ? 'Hide confirm password' : 'Show confirm password'} onPress={() => setShowConfirm(v => !v)} style={styles.eye}><Eye visible={showConfirm} /></Pressable>
            </View>
            <Text style={styles.hint}>Use at least 8 characters. A longer, unique password is safer.</Text>
            {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
          </Animated.View>
          <View style={styles.bottom}>
            <Pressable accessibilityRole="button" accessibilityState={{
              disabled: busy,
              busy: busy
            }} onPress={submit} disabled={busy} style={({ pressed }) => [styles.button, (pressed || busy) && { opacity: 0.7 }]}>
              <LinearGradient colors={['#0A66C2', '#0755A6']} style={styles.buttonFill}><Text style={styles.buttonText}>{busy ? 'Please wait…' : 'Create account'}</Text></LinearGradient>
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
  error: { color: '#B91C1C', fontSize: 13, marginTop: 8 }, hint: { color: '#64748B', fontSize: 13, lineHeight: 19, marginTop: 10 },
  eye: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  bottom: { marginTop: 'auto', paddingTop: 24, width: '100%', maxWidth: 480, alignSelf: 'center' },
  button: { borderRadius: 15, overflow: 'hidden' }, buttonFill: { minHeight: 54, alignItems: 'center', justifyContent: 'center' }, buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  footer: { textAlign: 'center', fontSize: 10, letterSpacing: 1.5, color: '#64748B', marginTop: 14 },
});
