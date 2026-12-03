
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
} from 'react-native-svg';

import {
  saveJobPreferencesStep,
} from '../../services/onboardingService';

import type {
  JobType,
  WorkMode,
} from '../../services/onboardingService';

const BLUE = '#0A66C2';

const JOB_TYPES: {
  value: JobType;
  label: string;
  description: string;
}[] = [
  {
    value: 'full_time',
    label: 'Full-time',
    description: 'Regular full-time employment',
  },
  {
    value: 'part_time',
    label: 'Part-time',
    description: 'Flexible working hours',
  },
  {
    value: 'internship',
    label: 'Internship',
    description: 'Learn and gain experience',
  },
  {
    value: 'freelance',
    label: 'Freelance',
    description: 'Independent project-based work',
  },
  {
    value: 'contract',
    label: 'Contract',
    description: 'Fixed-duration employment',
  },
];

const WORK_MODES: {
  value: WorkMode;
  label: string;
}[] = [
  {
    value: 'on_site',
    label: 'On-site',
  },
  {
    value: 'remote',
    label: 'Remote',
  },
  {
    value: 'hybrid',
    label: 'Hybrid',
  },
];

interface Props {
  token: string;
  onNext: () => void;
}

function WorkModeIcon({
  mode,
  color,
}: {
  mode: WorkMode;
  color: string;
}) {
  return (
    <Svg
      width={28}
      height={28}
      viewBox="0 0 24 24"
      fill="none"
    >
      {mode === 'on_site' && (
        <Path
          d="M3 21H21M5 21V5H15V21M15 9H19V21M8 8H12M8 12H12M8 16H12"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {mode === 'remote' && (
        <>
          <Rect
            x={4}
            y={4}
            width={16}
            height={12}
            rx={2}
            stroke={color}
            strokeWidth={1.7}
          />

          <Path
            d="M2 20H22L20 16H4L2 20Z"
            stroke={color}
            strokeWidth={1.7}
            strokeLinejoin="round"
          />
        </>
      )}

      {mode === 'hybrid' && (
        <Path
          d="M4 7H20M16 3L20 7L16 11M20 17H4M8 13L4 17L8 21"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </Svg>
  );
}

export default function JobPreferencesScreen({
  token,
  onNext,
}: Props) {
  const [jobTypes, setJobTypes] =
    useState<JobType[]>([]);

  const [workModes, setWorkModes] =
    useState<WorkMode[]>([]);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const lock = useRef(false);

  const canContinue =
    jobTypes.length > 0 &&
    workModes.length > 0;

  const toggleJobType = (value: JobType) => {
    if (lock.current) return;

    setError('');

    setJobTypes(previous =>
      previous.includes(value)
        ? previous.filter(item => item !== value)
        : [...previous, value]
    );
  };

  const toggleWorkMode = (value: WorkMode) => {
    if (lock.current) return;

    setError('');

    setWorkModes(previous =>
      previous.includes(value)
        ? previous.filter(item => item !== value)
        : [...previous, value]
    );
  };

  const submit = async (skip = false) => {
    if (lock.current) return;

    if (!skip && !canContinue) {
      setError(
        'Please select at least one job type and work mode.'
      );

      return;
    }

    lock.current = true;
    setBusy(true);
    setError('');

    try {
      await saveJobPreferencesStep(
        token,
        skip ? [] : jobTypes,
        skip ? [] : workModes,
        skip
      );

      onNext();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save your job preferences.'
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
            STEP 4 OF 6
          </Text>

          <View
            style={styles.progressRow}
            accessibilityRole="progressbar"
            accessibilityValue={{
              min: 0,
              max: 6,
              now: 4,
            }}
          >
            {Array.from({ length: 6 }).map(
              (_, index) => (
                <View
                  key={index}
                  style={[
                    styles.progressSegment,
                    index < 4 &&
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
            <View style={styles.iconBox}>
              <WorkModeIcon
                mode="on_site"
                color={BLUE}
              />
            </View>

            <Text style={styles.title}>
              What type of job are you looking for?
            </Text>

            <Text style={styles.subtitle}>
              Select all that apply. We'll find
              opportunities that match your
              preferences.
            </Text>

            {/* Job types */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Job type
              </Text>

              <Text style={styles.counter}>
                {jobTypes.length} selected
              </Text>
            </View>

            <View style={styles.options}>
              {JOB_TYPES.map(option => {
                const active =
                  jobTypes.includes(option.value);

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
                      toggleJobType(option.value)
                    }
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

            {/* Work modes */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Preferred work mode
              </Text>
            </View>

            <Text style={styles.modeDescription}>
              Choose where you would like to work.
            </Text>

            <View style={styles.modeRow}>
              {WORK_MODES.map(mode => {
                const active =
                  workModes.includes(mode.value);

                return (
                  <Pressable
                    key={mode.value}
                    disabled={busy}
                    accessibilityRole="checkbox"
                    accessibilityState={{
                      checked: active,
                      disabled: busy,
                    }}
                    onPress={() =>
                      toggleWorkMode(mode.value)
                    }
                    style={[
                      styles.modeCard,
                      active &&
                        styles.optionSelected,
                    ]}
                  >
                    <WorkModeIcon
                      mode={mode.value}
                      color={
                        active ? BLUE : '#64748B'
                      }
                    />

                    <Text
                      style={[
                        styles.modeLabel,
                        active &&
                          styles.activeText,
                      ]}
                    >
                      {mode.label}
                    </Text>

                    <Text
                      style={[
                        styles.modeCheck,
                        !active && {
                          opacity: 0,
                        },
                      ]}
                    >
                      ✓
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {error !== '' && (
              <Text
                accessibilityLiveRegion="polite"
                style={styles.error}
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
              disabled: busy || !canContinue,
              busy,
            }}
            disabled={busy || !canContinue}
            onPress={() => submit(false)}
            style={[
              styles.nextButton,
              (busy || !canContinue) &&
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

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 26,
    marginBottom: 12,
    gap: 8,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172B40',
  },

  counter: {
    fontSize: 13,
    fontWeight: '600',
    color: BLUE,
  },

  options: {
    gap: 10,
  },

  optionCard: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },

  optionSelected: {
    borderColor: BLUE,
    backgroundColor: '#EAF4FF',
  },

  optionText: {
    flex: 1,
    gap: 4,
  },

  optionLabel: {
    fontSize: 16,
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
    width: 24,
    height: 24,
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

  modeDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: '#64748B',
    marginBottom: 14,
  },

  modeRow: {
    flexDirection: 'row',
    gap: 10,
  },

  modeCard: {
    flex: 1,
    minHeight: 108,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
    gap: 8,
  },

  modeLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#172B40',
    textAlign: 'center',
  },

  modeCheck: {
    color: BLUE,
    fontSize: 14,
    fontWeight: '700',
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
