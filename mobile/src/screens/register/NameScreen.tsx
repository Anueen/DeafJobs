
import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  useWindowDimensions,
} from 'react-native';

import Animated, {
  FadeIn,
  FadeInUp,
  ZoomIn,
  ReduceMotion,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle } from 'react-native-svg';

// ─────────────────────────────────────────────
// Brand colors
// ─────────────────────────────────────────────

const COLORS = {
  primary: '#0A66C2',
  primaryDark: '#0755A6',
  secondary: '#34A853',
  white: '#FFFFFF',
  text: '#172B40',
  muted: '#64748B',
  border: '#DCE5EF',
  input: '#F8FAFC',
  lightBlue: '#EDF5FF',
  error: '#B91C1C',
};

// ─────────────────────────────────────────────
// SVG icons
// ─────────────────────────────────────────────

type IconName = 'back' | 'arrow' | 'user' | 'help';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

function Icon({
  name,
  size = 24,
  color = COLORS.primary,
}: IconProps) {
  const stroke = {
    stroke: color,
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      {name === 'back' && (
        <Path
          d="M19 12H5M12 5L5 12L12 19"
          {...stroke}
        />
      )}

      {name === 'arrow' && (
        <Path
          d="M5 12H19M13 6L19 12L13 18"
          {...stroke}
        />
      )}

      {name === 'user' && (
        <>
          <Circle cx={12} cy={7} r={4} {...stroke} />
          <Path
            d="M4 21V19A8 8 0 0 1 20 19V21"
            {...stroke}
          />
        </>
      )}

      {name === 'help' && (
        <>
          <Circle cx={12} cy={12} r={9.5} {...stroke} />
          <Path
            d="M9 9A3 3 0 1 1 13 11.8Q12 12.5 12 14"
            {...stroke}
          />
          <Circle cx={12} cy={17} r={1} fill={color} />
        </>
      )}
    </Svg>
  );
}

// ─────────────────────────────────────────────
// Registration data
// ─────────────────────────────────────────────

export interface NameData {
  firstName: string;
  lastName: string;
}

interface NameScreenProps {
  onBack: () => void;
  onNext: (data: NameData) => void;
  onHelpPress?: () => void;
  initialData?: NameData;
}

// ─────────────────────────────────────────────
// Name screen
// ─────────────────────────────────────────────

export default function NameScreen({
  onBack,
  onNext,
  onHelpPress,
  initialData,
}: NameScreenProps) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const compact = height - insets.top - insets.bottom < 700;

  const [firstName, setFirstName] = useState(
    initialData?.firstName ?? ''
  );

  const [lastName, setLastName] = useState(
    initialData?.lastName ?? ''
  );

  const [firstNameError, setFirstNameError] =
    useState('');

  const [lastNameError, setLastNameError] =
    useState('');

  const [focusedField, setFocusedField] = useState<
    'firstName' | 'lastName' | null
  >(null);

  const firstNameRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const lastNameRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  // Button animation
  const scale = useSharedValue(1);

  const buttonAnimation = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // ───────────────────────────────────────────
  // Name validation
  // ───────────────────────────────────────────

  const validateName = (
    value: string,
    required: boolean
  ): string => {
    const name = value.trim();

    if (!name) {
      return required ? 'Please enter your first name.' : '';
    }

    if (name.length > 80) {
      return 'Please enter a name under 81 characters.';
    }

    // Supports Unicode letters, Indian languages,
    // spaces, apostrophes, hyphens and initials.
    const namePattern = /^[\p{L}\p{M}\s.'’\-]+$/u;

    if (
      !namePattern.test(name) ||
      !/\p{L}/u.test(name)
    ) {
      return 'Please enter a valid name.';
    }

    return '';
  };

  // ───────────────────────────────────────────
  // Next step
  // ───────────────────────────────────────────

  const handleNext = () => {
    const firstError = validateName(firstName, true);
    const lastError = validateName(lastName, false);

    setFirstNameError(firstError);
    setLastNameError(lastError);

    if (firstError) {
      firstNameRef.current?.focus();
      return;
    }

    if (lastError) {
      lastNameRef.current?.focus();
      return;
    }

    Keyboard.dismiss();

    onNext({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    });
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Background gradient */}
      <LinearGradient
        colors={['#F5FAFF', '#FFFFFF', '#FFFFFF']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
        >
          <Icon name="back" color={COLORS.text} />
        </Pressable>

        <Text style={styles.headerTitle}>
          Create Account
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      {/* Registration progress */}
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Registration progress"
        accessibilityValue={{
          min: 0,
          max: 4,
          now: 1,
          text: 'Step 1 of 4',
        }}
        style={styles.progressContainer}
      >
        <View style={styles.progressLabels}>
          <Text style={styles.stepTitle}>
            Personal details
          </Text>

          <Text style={styles.stepCount}>
            Step 1 of 4
          </Text>
        </View>

        <View style={styles.progressTrack}>
          {[1, 2, 3, 4].map(step => (
            <View
              key={step}
              style={[
                styles.progressSegment,
                step === 1 && styles.progressActive,
              ]}
            />
          ))}
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        <ScrollView
          style={styles.keyboardContainer}
          bounces={false}
          overScrollMode="never"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.content}>

            {/* Introduction */}
            <Animated.View
              entering={ZoomIn
                .duration(500)
                .reduceMotion(ReduceMotion.System)}
              style={[styles.introContainer, compact && { paddingTop: 4 }]}
            >
              <LinearGradient
                colors={['#EAF4FF', '#F1FAF3']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.iconBackground, compact && { width: 60, height: 60, borderRadius: 18, marginBottom: 8 }]}
              >
                <Icon name="user" size={compact ? 30 : 38} />
              </LinearGradient>

              <Text style={styles.helloText}>
                Hello! 👋
              </Text>

              <Text
                accessibilityRole="header"
                style={[styles.title, compact && { fontSize: 25 }]}
              >
                What's your name?
              </Text>

              <Text style={styles.subtitle}>
                Enter your name to create your
                job seeker profile.
              </Text>
            </Animated.View>

            {/* Name form */}
            <Animated.View
              entering={FadeInUp
                .delay(150)
                .duration(500)
                .reduceMotion(ReduceMotion.System)}
              style={[styles.form, compact && { marginTop: 12 }]}
            >
              {/* First name */}
              <Text style={styles.label}>
                First name
                <Text style={styles.required}> *</Text>
              </Text>

              <View
                style={[
                  styles.inputContainer,
                  focusedField === 'firstName' &&
                  styles.inputFocused,
                  !!firstNameError && styles.inputError,
                ]}
              >
                <Icon
                  name="user"
                  size={21}
                  color={
                    focusedField === 'firstName'
                      ? COLORS.primary
                      : COLORS.muted
                  }
                />

                <TextInput
                  ref={firstNameRef}
                  style={styles.input}
                  placeholder="Enter first name"
                  placeholderTextColor={COLORS.muted}
                  accessibilityLabel="First name, required"
                  value={firstName}
                  onChangeText={value => {
                    setFirstName(value);
                    setFirstNameError('');
                  }}
                  onFocus={() =>
                    setFocusedField('firstName')
                  }
                  onBlur={() => setFocusedField(null)}
                  autoCapitalize="words"
                  autoCorrect={false}
                  autoComplete="given-name"
                  returnKeyType="next"
                  maxLength={80}
                  onSubmitEditing={() =>
                    lastNameRef.current?.focus()
                  }
                  submitBehavior="submit"
                />
              </View>

              {!!firstNameError && (
                <Text
                  accessibilityLiveRegion="polite"
                  style={styles.errorText}
                >
                  {firstNameError}
                </Text>
              )}

              {/* Last name */}
              <View style={styles.lastNameLabel}>
                <Text style={styles.label}>
                  Last name
                </Text>

                <Text style={styles.optionalText}>
                  Optional
                </Text>
              </View>

              <View
                style={[
                  styles.inputContainer,
                  focusedField === 'lastName' &&
                  styles.inputFocused,
                  !!lastNameError && styles.inputError,
                ]}
              >
                <Icon
                  name="user"
                  size={21}
                  color={
                    focusedField === 'lastName'
                      ? COLORS.primary
                      : COLORS.muted
                  }
                />

                <TextInput
                  ref={lastNameRef}
                  style={styles.input}
                  placeholder="Enter last name"
                  placeholderTextColor={COLORS.muted}
                  accessibilityLabel="Last name, optional"
                  value={lastName}
                  onChangeText={value => {
                    setLastName(value);
                    setLastNameError('');
                  }}
                  onFocus={() =>
                    setFocusedField('lastName')
                  }
                  onBlur={() => setFocusedField(null)}
                  autoCapitalize="words"
                  autoCorrect={false}
                  autoComplete="family-name"
                  returnKeyType="done"
                  maxLength={80}
                  onSubmitEditing={handleNext}
                />
              </View>

              {!!lastNameError && (
                <Text
                  accessibilityLiveRegion="polite"
                  style={styles.errorText}
                >
                  {lastNameError}
                </Text>
              )}

              <Text style={styles.inputHint}>
                If you have only one name, leave
                the last name empty.
              </Text>
            </Animated.View>

            {/* Bottom actions */}
            <Animated.View
              entering={FadeInUp
                .delay(250)
                .duration(500)
                .reduceMotion(ReduceMotion.System)}
              style={styles.actionsContainer}
            >
              <Animated.View style={buttonAnimation}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Next step"
                  onPress={handleNext}
                  onPressIn={() => {
                    scale.value = withSpring(0.97, {
                      damping: 18,
                      stiffness: 250,
                      reduceMotion: ReduceMotion.System,
                    });
                  }}
                  onPressOut={() => {
                    scale.value = withSpring(1, {
                      damping: 18,
                      stiffness: 250,
                      reduceMotion: ReduceMotion.System,
                    });
                  }}
                  style={styles.nextButton}
                >
                  <LinearGradient
                    colors={[
                      COLORS.primary,
                      COLORS.primaryDark,
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />

                  <Text style={styles.nextButtonText}>
                    Next
                  </Text>

                  <Icon
                    name="arrow"
                    color={COLORS.white}
                    size={22}
                  />
                </Pressable>
              </Animated.View>

              <Text style={styles.nextStepHint}>
                Next: Contact details
              </Text>
            </Animated.View>

            {/* Footer */}
            <Animated.View
              entering={FadeIn
                .delay(350)
                .duration(450)
                .reduceMotion(ReduceMotion.System)}
              style={styles.footer}
            >
              {onHelpPress && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Need help?"
                  onPress={onHelpPress}
                  style={({ pressed }) => [
                    styles.helpButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Icon name="help" size={19} />

                  <Text style={styles.helpText}>
                    Need Help?
                  </Text>
                </Pressable>
              )}

              <Text style={styles.footerText}>
                BUILT FOR INCLUSION
              </Text>
            </Animated.View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingVertical: 6,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginHorizontal: 10,
  },

  headerSpacer: {
    width: 44,
  },

  progressContainer: {
    paddingHorizontal: 24,
    paddingTop: 4,
    paddingBottom: 8,
    width: '100%',
    maxWidth: 468,
    alignSelf: 'center',
  },

  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },

  stepTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.muted,
  },

  stepCount: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },

  progressTrack: {
    flexDirection: 'row',
    gap: 6,
  },

  progressSegment: {
    flex: 1,
    height: 5,
    borderRadius: 5,
    backgroundColor: '#E2E8F0',
  },

  progressActive: {
    backgroundColor: COLORS.primary,
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 8,
  },

  content: {
    width: '100%',
    maxWidth: 420,
    flexGrow: 1,
  },

  introContainer: {
    alignItems: 'center',
    paddingTop: 12,
  },

  iconBackground: {
    width: 80,
    height: 80,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#E8F0F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  helloText: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },

  title: {
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: -0.7,
    color: COLORS.text,
    textAlign: 'center',
    marginTop: 5,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.muted,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 300,
  },

  form: {
    width: '100%',
    marginTop: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },

  required: {
    color: COLORS.error,
  },

  lastNameLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },

  optionalText: {
    fontSize: 12,
    color: COLORS.muted,
    marginBottom: 6,
  },

  inputContainer: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    borderRadius: 15,
    backgroundColor: COLORS.input,
    paddingHorizontal: 15,
  },

  inputFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
  },

  inputError: {
    borderColor: COLORS.error,
  },

  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 16,
    color: COLORS.text,
    paddingVertical: 10,
  },

  errorText: {
    fontSize: 12,
    color: COLORS.error,
    lineHeight: 18,
    marginTop: 6,
  },

  inputHint: {
    fontSize: 12,
    color: COLORS.muted,
    lineHeight: 19,
    marginTop: 6,
  },

  actionsContainer: {
    width: '100%',
    marginTop: 'auto',
    paddingTop: 12,
  },

  nextButton: {
    minHeight: 50,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 10,
  },

  nextButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.white,
  },

  nextStepHint: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 6,
  },

  footer: {
    alignItems: 'center',
    paddingTop: 8,
  },

  helpButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: COLORS.lightBlue,
    borderRadius: 30,
  },

  helpText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },

  footerText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 6,
  },

  pressed: {
    opacity: 0.8,
  },
});
