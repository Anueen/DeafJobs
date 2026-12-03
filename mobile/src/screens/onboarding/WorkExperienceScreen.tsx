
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
  Rect,
  Circle,
} from 'react-native-svg';

import {
  saveExperienceStep,
} from '../../services/onboardingService';

import type {
  ExperienceBand,
} from '../../services/onboardingService';

const BLUE = '#0A66C2';

const EXPERIENCE_OPTIONS: {
  value: ExperienceBand;
  label: string;
  description: string;
}[] = [
  {
    value: 'fresher',
    label: 'Fresher',
    description: 'No work experience',
  },
  {
    value: 'less_than_1',
    label: 'Less than 1 year',
    description: 'Just getting started',
  },
  {
    value: '1_to_3',
    label: '1–3 years',
    description: 'Early career professional',
  },
  {
    value: '3_to_5',
    label: '3–5 years',
    description: 'Experienced professional',
  },
  {
    value: '5_plus',
    label: '5+ years',
    description: 'Highly experienced professional',
  },
];

interface Props {
  token: string;
  onNext: () => void;
}

export default function WorkExperienceScreen({
  token,
  onNext,
}: Props) {
  const [selected, setSelected] =
    useState<ExperienceBand | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const lock = useRef(false);

  const submit = async (skip = false) => {
    if (lock.current) return;

    if (!skip && !selected) {
      setError('Please select your experience level.');
      return;
    }

    lock.current = true;
    setBusy(true);
    setError('');

    try {
      await saveExperienceStep(
        token,
        skip ? null : selected,
        skip
      );

      onNext();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save your experience.'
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
            STEP 3 OF 6
          </Text>

          <View
            style={styles.progressRow}
            accessibilityRole="progressbar"
            accessibilityValue={{
              min: 0,
              max: 6,
              now: 3,
            }}
          >
            {Array.from({ length: 6 }).map(
              (_, index) => (
                <View
                  key={index}
                  style={[
                    styles.progressSegment,
                    index < 3 &&
                      styles.progressActive,
                  ]}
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
            {/* Briefcase icon */}
            <View style={styles.iconBox}>
              <Svg
                width={34}
                height={34}
                viewBox="0 0 24 24"
              >
                <Rect
                  x={3}
                  y={7}
                  width={18}
                  height={14}
                  rx={2}
                  stroke={BLUE}
                  strokeWidth={1.7}
                  fill="none"
                />

                <Path
                  d="M8 7V5C8 3.9 8.9 3 10 3H14C15.1 3 16 3.9 16 5V7M3 12H21M10 12V15H14V12"
                  stroke={BLUE}
                  strokeWidth={1.7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </Svg>
            </View>

            <Text style={styles.title}>
              How much work experience do you have?
            </Text>

            <Text style={styles.subtitle}>
              This helps us recommend jobs that match
              your experience level.
            </Text>

            {/* Experience options */}
            <View style={styles.options}>
              {EXPERIENCE_OPTIONS.map(option => {
                const active =
                  selected === option.value;

                return (
                  <Pressable
                    key={option.value}
                    disabled={busy}
                    accessibilityRole="radio"
                    accessibilityState={{
                      checked: active,
                      disabled: busy,
                    }}
                    onPress={() => {
                      if (lock.current) return;

                      setSelected(option.value);
                      setError('');
                    }}
                    style={[
                      styles.optionCard,
                      active &&
                        styles.optionSelected,
                    ]}
                  >
                    <View style={styles.optionText}>
                      <Text
                        style={[
                          styles.optionLabel,
                          active &&
                            styles.optionLabelSelected,
                        ]}
                      >
                        {option.label}
                      </Text>

                      <Text style={styles.description}>
                        {option.description}
                      </Text>
                    </View>

                    <Svg
                      width={24}
                      height={24}
                      viewBox="0 0 24 24"
                    >
                      <Circle
                        cx={12}
                        cy={12}
                        r={9}
                        stroke={
                          active ? BLUE : '#CBD5E1'
                        }
                        strokeWidth={2}
                        fill={
                          active ? BLUE : 'none'
                        }
                      />

                      {active && (
                        <Path
                          d="M8 12L11 15L16 9"
                          stroke="#FFFFFF"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                        />
                      )}
                    </Svg>
                  </Pressable>
                );
              })}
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

        {/* Bottom actions */}
        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              disabled: busy || !selected,
              busy,
            }}
            disabled={busy || !selected}
            onPress={() => submit(false)}
            style={[
              styles.nextButton,
              (busy || !selected) &&
                styles.disabled,
            ]}
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.nextText}>
                Next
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
    backgroundColor: '#E2E8F0',
  },

  progressActive: {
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

  options: {
    gap: 12,
    marginTop: 26,
  },

  optionCard: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    gap: 12,
  },

  optionSelected: {
    borderColor: BLUE,
    backgroundColor: '#EAF4FF',
  },

  optionText: {
    flex: 1,
    gap: 5,
  },

  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#172B40',
  },

  optionLabelSelected: {
    color: BLUE,
  },

  description: {
    fontSize: 13,
    lineHeight: 19,
    color: '#64748B',
  },

  error: {
    color: '#DC2626',
    fontSize: 13,
    lineHeight: 20,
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
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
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
