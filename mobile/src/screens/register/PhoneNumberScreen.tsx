import React, { useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Modal, Keyboard, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp, ReduceMotion } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

const C = { blue: '#0A66C2', dark: '#0755A6', text: '#172B40', muted: '#64748B', border: '#DCE5EF', white: '#FFFFFF', error: '#B91C1C' };
export interface PhoneNumberProps {
  onBack: () => void;
  onNext: (phone: string) => void;
  initialPhone?: string;
}
export default function PhoneNumberScreen({
  onBack,
  onNext,
  initialPhone = '',
}: PhoneNumberProps) {

  const { height } = useWindowDimensions();
  const compact = height < 740;
  const [phone, setPhone] = useState(
    initialPhone.replace(/^\+91/, '')
  );
  const [code, setCode] = useState('');
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [otpError, setOtpError] = useState('');
  const otpInput = useRef<React.ComponentRef<typeof TextInput>>(null);
  const fullPhone = `+91${phone}`;
  // Development demo only. Never use local OTP verification in production.
  const send = () => {
    if (!__DEV__) { setError('Demo verification is disabled in production.'); return; }
    if (!/^[6-9]\d{9}$/.test(phone)) { setError('Enter a valid 10-digit Indian mobile number.'); return; }
    setError(''); setOtpError(''); setCode(''); Keyboard.dismiss(); setOpen(true);
  };
  const verify = () => {
    if (!__DEV__) return;
    if (code !== '1234') { setOtpError('Incorrect code. Please try again.'); return; }
    Keyboard.dismiss(); setOpen(false); setCode(''); onNext(fullPhone);
  };
  const close = () => { Keyboard.dismiss(); setOpen(false); setCode(''); setOtpError(''); };
  return (
    <SafeAreaView style={s.root}>
      <LinearGradient colors={['#F5FAFF', '#FFFFFF', '#FFFFFF']} style={StyleSheet.absoluteFill} />
      <View style={s.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={onBack} style={s.back}>
          <Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M19 12H5M12 5L5 12L12 19" stroke={C.text} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
        </Pressable>
        <Text style={s.headerTitle}>Create Account</Text><View style={{ width: 44 }} />
      </View>
      <View style={s.progress} accessible accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 4, now: 2, text: 'Step 2 of 4' }}>
        <View style={s.row}><Text style={s.muted}>Mobile verification</Text><Text style={s.step}>Step 2 of 4</Text></View>
        <View style={s.track}>{[1, 2, 3, 4].map(n => <View key={n} style={[s.segment, n <= 2 && { backgroundColor: C.blue }]} />)}</View>
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" bounces={false} overScrollMode="never" showsVerticalScrollIndicator={false}>
          <View style={s.content}>
            <Animated.View entering={FadeInUp.duration(450).reduceMotion(ReduceMotion.System)} style={{ paddingTop: compact ? 16 : 32 }}>
              <Text accessibilityRole="header" style={[s.title, { fontSize: compact ? 26 : 30 }]}>What's your mobile number?</Text>
              <Text style={s.subtitle}>Enter your mobile number to continue with demo verification.</Text>
              <View style={{ marginTop: compact ? 28 : 40 }}>
                <Text style={s.label}>Mobile number</Text>
                <View style={s.phoneRow}><View style={s.prefix}><Text style={s.phoneText}>+91</Text></View>
                  <TextInput accessibilityLabel="Indian mobile number" style={[s.phoneInput, !!error && { borderColor: C.error }]} value={phone} onChangeText={v => { setPhone(v.replace(/\D/g, '').slice(0, 10)); setError(''); }} keyboardType="phone-pad" autoComplete="tel-national" maxLength={10} placeholder="Enter mobile number" placeholderTextColor={C.muted} />
                </View>
                {!!error && <Text accessibilityLiveRegion="polite" style={s.error}>{error}</Text>}
              </View>
            </Animated.View>
            <View style={s.actions}><Pressable accessibilityRole="button" onPress={send} style={s.button}><Text style={s.buttonText}>Next  →</Text></Pressable><Text style={s.footer}>BUILT FOR INCLUSION</Text></View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <KeyboardAvoidingView style={s.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.modalScroll} bounces={false}>
            <View style={s.dialog} accessibilityViewIsModal>
              <Text accessibilityRole="header" style={s.dialogTitle}>Enter verification code</Text>
              <Text style={s.dialogSubtitle}>Demo only: enter 1234 to verify {fullPhone}. No SMS is sent.</Text>
              <View style={s.otpWrap}>
                <View style={s.otpRow} pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants">{Array.from({ length: 4 }, (_, i) => <View key={i} style={[s.digit, i === code.length && { borderColor: C.blue }]}><Text style={s.digitText}>{code[i] || '–'}</Text></View>)}</View>
                <TextInput ref={otpInput} accessibilityLabel="Four digit verification code" value={code} onChangeText={v => { setCode(v.replace(/\D/g, '').slice(0, 4)); setOtpError(''); }} keyboardType="number-pad" maxLength={4} caretHidden style={s.otpInput} />
              </View>
              {!!otpError && <Text accessibilityLiveRegion="polite" style={s.error}>{otpError}</Text>}
              <Pressable accessibilityRole="button" accessibilityState={{ disabled: code.length !== 4 }} disabled={code.length !== 4} onPress={verify} style={[s.button, code.length !== 4 && s.disabled]}><Text style={s.buttonText}>Verify OTP</Text></Pressable>
              <Pressable accessibilityRole="button" onPress={close} style={s.change}><Text style={s.step}>Change mobile number</Text></Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.white }, header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22, paddingVertical: 6 }, back: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }, headerTitle: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '700', color: C.text }, progress: { paddingHorizontal: 24, paddingVertical: 10, width: '100%', maxWidth: 468, alignSelf: 'center' }, row: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }, muted: { color: C.muted, fontSize: 13, fontWeight: '600' }, step: { color: C.blue, fontSize: 13, fontWeight: '700' }, track: { flexDirection: 'row', gap: 6, marginTop: 8 }, segment: { flex: 1, height: 5, borderRadius: 5, backgroundColor: '#E2E8F0' }, scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 8, alignItems: 'center' }, content: { flexGrow: 1, width: '100%', maxWidth: 420 }, title: { fontWeight: '800', color: C.text, textAlign: 'center', letterSpacing: -0.7 }, subtitle: { fontSize: 14, lineHeight: 21, color: C.muted, textAlign: 'center', marginTop: 12 }, label: { fontSize: 14, fontWeight: '700', color: C.text, marginBottom: 8 }, phoneRow: { flexDirection: 'row', gap: 8 }, prefix: { minHeight: 52, paddingHorizontal: 14, borderWidth: 1, borderColor: C.border, borderRadius: 12, justifyContent: 'center', backgroundColor: C.white }, phoneText: { fontSize: 16, color: C.text }, phoneInput: { flex: 1, minWidth: 0, minHeight: 52, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: C.border, borderRadius: 12, fontSize: 16, color: C.text, backgroundColor: C.white }, error: { fontSize: 12, lineHeight: 18, color: C.error, marginTop: 6 }, actions: { marginTop: 'auto', paddingTop: 20 }, button: { minHeight: 52, padding: 12, backgroundColor: C.blue, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, buttonText: { fontSize: 16, fontWeight: '700', color: C.white }, disabled: { opacity: 0.5 }, footer: { textAlign: 'center', fontSize: 10, fontWeight: '700', letterSpacing: 2, color: C.muted, marginTop: 12 }, overlay: { flex: 1, backgroundColor: 'rgba(23,43,64,0.48)' }, modalScroll: { flexGrow: 1, justifyContent: 'center', padding: 20 }, dialog: { width: '100%', maxWidth: 420, alignSelf: 'center', backgroundColor: C.white, borderRadius: 22, padding: 20 }, dialogTitle: { fontSize: 20, fontWeight: '800', color: C.text }, dialogSubtitle: { fontSize: 13, lineHeight: 20, color: C.muted, marginTop: 8 }, otpWrap: { position: 'relative', marginVertical: 20 }, otpRow: { flexDirection: 'row', gap: 6 }, digit: { flex: 1, minWidth: 0, minHeight: 48, borderWidth: 1, borderColor: C.border, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, digitText: { fontSize: 20, fontWeight: '700', color: C.text }, otpInput: { ...StyleSheet.absoluteFill, color: 'transparent', backgroundColor: 'transparent', fontSize: 18 }, change: { minHeight: 44, justifyContent: 'center', alignItems: 'center', marginTop: 6 }
});
