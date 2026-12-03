
import React, { useRef, useState } from 'react';

import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import Animated, {
  FadeInUp,
  ReduceMotion,
} from 'react-native-reanimated';

import Svg, {
  Path,
  Circle,
} from 'react-native-svg';

import {
  saveCommunicationStep,
} from '../../services/onboardingService';

import type {
  CommunicationPreference,
} from '../../services/onboardingService';

const BLUE = '#0A66C2';

const OPTIONS: {
  value: CommunicationPreference;
  label: string;
  description: string;
}[] = [
  {
    value: 'written_text',
    label: 'Written / Text',
    description:
      'Chat, email and written instructions',
  },
  {
    value: 'isl',
    label: 'Indian Sign Language (ISL)',
    description:
      'Communication through sign language',
  },
  {
    value: 'interpreter_assisted',
    label: 'Interpreter assisted',
    description:
      'Communication with interpreter support',
  },
];

interface Props {
  token: string;
  onNext: () => void;
}

function CommunicationIcon({
  type,
  color = BLUE,
}: {
  type: CommunicationPreference;
  color?: string;
}) {
  return (
    <Svg
      width={28}
      height={28}
      viewBox="0 0 24 24"
      fill="none"
    >
      {type === 'written_text' && (
        <Path
          d="M21 4H3V17H7V21L12 17H21V4ZM7 8H17M7 12H14"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {type === 'isl' && (
        <Path
          d="M8 13V5A1.5 1.5 0 0 1 11 5V10V3A1.5 1.5 0 0 1 14 3V10V5A1.5 1.5 0 0 1 17 5V11V8A1.5 1.5 0 0 1 20 8V15A7 7 0 0 1 13 22H12C9 22 7 20 5 17L3 13A1.5 1.5 0 0 1 5.5 11.5L8 14"
          stroke={color}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {type === 'interpreter_assisted' && (
        <>
          <Circle
            cx={8}
            cy={7}
            r={3}
            stroke={color}
            strokeWidth={1.7}
          />

          <Circle
            cx={17}
            cy={7}
            r={3}
            stroke={color}
            strokeWidth={1.7}
          />

          <Path
            d="M2 21V17A6 6 0 0 1 14 17V21M15 12A6 6 0 0 1 22 18V21"
            stroke={color}
            strokeWidth={1.7}
            strokeLinecap="round"
          />
        </>
      )}
    </Svg>
  );
}

export default function CommunicationScreen({
  token,
  onNext,
}: Props) {
  const [selected, setSelected] =
    useState<CommunicationPreference[]>([]);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const lock = useRef(false);

  const togglePreference = (
    value: CommunicationPreference
  ) => {
    if (lock.current) return;

    setError('');

    setSelected(previous =>
      previous.includes(value)
        ? previous.filter(item => item !== value)
        : [...previous, value]
    );
  };

  const submit = async (skip = false) => {
    if (lock.current) return;

    if (!skip && selected.length === 0) {
      setError(
        'Select a preference or skip this step.'
      );
      return;
    }

    lock.current = true;
    setBusy(true);
    setError('');

    try {
      const result = await saveCommunicationStep(
        token,
        skip ? [] : selected,
        skip
      );

      if (!result.completed) {
        throw new Error(
          'Profile completion could not be confirmed.'
        );
      }

      onNext();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete your profile.'
      );

    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <LinearGradient
        colors={['#F5FAFF', '#FFFFFF']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            Complete Profile
          </Text>
        </View>

        {/* Progress */}
        <View style={styles.progressContainer}>
          <Text style={styles.stepText}>
            STEP 6 OF 6
          </Text>

          <View
            style={styles.progressRow}
            accessibilityRole="progressbar"
            accessibilityValue={{
              min: 0,
              max: 6,
              now: 6,
            }}
          >
            {Array.from({ length: 6 }).map(
              (_, index) => (
                <View
                  key={index}
                  style={styles.progressSegment}
                />
              )
            )}
          </View>
        </View>

        {/* Main content */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <Animated.View
            entering={FadeInUp
              .duration(400)
              .reduceMotion(ReduceMotion.System)}
          >
            <View style={styles.iconBox}>
              <CommunicationIcon
                type="written_text"
              />
            </View>

            <Text style={styles.title}>
              How do you prefer to communicate?
            </Text>

            <Text style={styles.subtitle}>
              Help us understand your communication
              preferences for an accessible workplace.
            </Text>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Select all that apply
              </Text>

              <Text style={styles.optional}>
                Optional
              </Text>
            </View>

            {/* Communication options */}
            <View style={styles.options}>
              {OPTIONS.map(option => {
                const active =
                  selected.includes(option.value);

                return (
                  <Pressable
                    key={option.value}
                    disabled={busy}
                    accessibilityRole="checkbox"
                    accessibilityState={{
                      checked: active,
                      disabled: busy,
                    }}
                    onPress={() =>
                      togglePreference(option.value)
                    }
                    style={[
                      styles.optionCard,
                      active &&
                        styles.optionSelected,
                    ]}
                  >
                    <View
                      style={[
                        styles.optionIcon,
                        active &&
                          styles.optionIconSelected,
                      ]}
                    >
                      <CommunicationIcon
                        type={option.value}
                        color={
                          active
                            ? BLUE
                            : '#64748B'
                        }
                      />
                    </View>

                    <View style={styles.optionText}>
                      <Text
                        style={[
                          styles.optionLabel,
                          active &&
                            styles.activeText,
                        ]}
                      >
                        {option.label}
                      </Text>

                      <Text style={styles.description}>
                        {option.description}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.checkbox,
                        active &&
                          styles.checkboxSelected,
                      ]}
                    >
                      {active && (
                        <Text style={styles.check}>
                          ✓
                        </Text>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {/* Optional information */}
            <View style={styles.infoCard}>
              <Svg
                width={24}
                height={24}
                viewBox="0 0 24 24"
                fill="none"
              >
                <Path
                  d="M12 2L21 6V12C21 17 17 21 12 23C7 21 3 17 3 12V6L12 2ZM8 12L11 15L16 9"
                  stroke={BLUE}
                  strokeWidth={1.7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>

              <Text style={styles.infoText}>
                Sharing your communication preferences
                is optional. You can complete onboarding
                without answering this question.
              </Text>
            </View>

            {error !== '' && (
              <Text
                style={styles.error}
                accessibilityLiveRegion="polite"
              >
                {error}
              </Text>
            )}
          </Animated.View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              disabled:
                busy || selected.length === 0,
              busy,
            }}
            disabled={
              busy || selected.length === 0
            }
            onPress={() => submit(false)}
            style={[
              styles.nextButton,
              (busy || selected.length === 0) &&
                styles.disabled,
            ]}
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.nextText}>
                Complete Profile
              </Text>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => submit(true)}
            style={styles.skipButton}
          >
            <Text style={styles.skipText}>
              Skip for now
            </Text>
          </Pressable>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F5FAFF',
  },

  gradient: {
    flex: 1,
  },

  header: {
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#172B40',
  },

  progressContainer: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },

  stepText: {
    fontSize: 12,
    fontWeight: '700',
    color: BLUE,
    letterSpacing: 1,
    marginBottom: 10,
  },

  progressRow: {
    flexDirection: 'row',
    gap: 6,
  },

  progressSegment: {
    flex: 1,
    height: 5,
    borderRadius: 5,
    backgroundColor: BLUE,
  },

  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },

  iconBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#E6F2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  title: {
    fontSize: 30,
    lineHeight: 37,
    fontWeight: '800',
    color: '#172B40',
  },

  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: '#64748B',
    marginTop: 10,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 26,
    marginBottom: 14,
    gap: 8,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#172B40',
  },

  optional: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },

  options: {
    gap: 12,
  },

  optionCard: {
    minHeight: 96,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    padding: 14,
  },

  optionSelected: {
    borderColor: BLUE,
    backgroundColor: '#EAF4FF',
  },

  optionIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  optionIconSelected: {
    backgroundColor: '#DCEEFF',
  },

  optionText: {
    flex: 1,
    gap: 5,
  },

  optionLabel: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
    color: '#172B40',
  },

  activeText: {
    color: BLUE,
  },

  description: {
    fontSize: 13,
    lineHeight: 19,
    color: '#64748B',
  },

  checkbox: {
    width: 23,
    height: 23,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkboxSelected: {
    backgroundColor: BLUE,
    borderColor: BLUE,
  },

  check: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    marginTop: 24,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
  },

  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 21,
    color: '#64748B',
  },

  error: {
    fontSize: 13,
    lineHeight: 20,
    color: '#DC2626',
    marginTop: 16,
  },

  footer: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
  },

  nextButton: {
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
  },

  nextText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  disabled: {
    opacity: 0.5,
  },

  skipButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },

  skipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
});
