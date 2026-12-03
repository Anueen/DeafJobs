
import React, { useRef, useState } from 'react';

import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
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
  saveSkillsStep,
} from '../../services/onboardingService';

const BLUE = '#0A66C2';
const MAX_SKILLS = 10;

const DEFAULT_SKILLS = [
  'Typing',
  'MS Office',
  'Graphic Design',
  'Coding',
  'Accounting',
  'Data Entry',
  'Tailoring',
  'Customer Support',
  'Photography',
  'Video Editing',
  'Digital Marketing',
  'Computer Basics',
  'Web Development',
  'Cooking',
  'Packaging',
  'Machine Operation',
  'Quality Control',
  'Inventory Management',
];

interface Props {
  token: string;
  onNext: () => void;
  onBack?: () => void;
}

export default function SkillsScreen({
  token,
  onNext,
  onBack,
}: Props) {
  const [selected, setSelected] =
    useState<string[]>([]);

  const [customSkills, setCustomSkills] =
    useState<string[]>([]);

  const [customInput, setCustomInput] =
    useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const lock = useRef(false);

  const allSkills = [
    ...DEFAULT_SKILLS,
    ...customSkills,
  ];

  const toggleSkill = (skill: string) => {
    if (lock.current) return;

    setError('');

    if (selected.includes(skill)) {
      setSelected(previous =>
        previous.filter(item => item !== skill)
      );

      return;
    }

    if (selected.length >= MAX_SKILLS) {
      setError('You can select up to 10 skills.');
      return;
    }

    setSelected(previous => [...previous, skill]);
  };

  const addCustomSkill = () => {
    if (lock.current) return;

    const skill = customInput.trim();

    if (!skill) {
      setError('Please enter a skill.');
      return;
    }

    if (skill.length > 50) {
      setError('Skill must be 50 characters or less.');
      return;
    }

    const existing = allSkills.find(
      item =>
        item.toLowerCase() === skill.toLowerCase()
    );

    if (existing && selected.includes(existing)) {
      setError('This skill is already selected.');
      return;
    }

    if (selected.length >= MAX_SKILLS) {
      setError('You can select up to 10 skills.');
      return;
    }

    if (existing) {
      setSelected(previous => [
        ...previous,
        existing,
      ]);
    } else {
      setCustomSkills(previous => [
        ...previous,
        skill,
      ]);

      setSelected(previous => [
        ...previous,
        skill,
      ]);
    }

    setCustomInput('');
    setError('');
    Keyboard.dismiss();
  };

  const submit = async (skip = false) => {
    if (lock.current) return;

    if (!skip && selected.length === 0) {
      setError('Please select at least one skill.');
      return;
    }

    lock.current = true;
    setBusy(true);
    setError('');

    Keyboard.dismiss();

    try {
      await saveSkillsStep(
        token,
        skip ? [] : selected,
        skip
      );

      onNext();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save your skills.'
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
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={
            Platform.OS === 'ios'
              ? 'padding'
              : undefined
          }
        >
          {/* Header */}
          <View style={styles.header}>
            {onBack ? (
              <Pressable
                onPress={onBack}
                disabled={busy}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                style={styles.backButton}
              >
                <Svg width={24} height={24}
                  viewBox="0 0 24 24">
                  <Path
                    d="M19 12H5M12 19L5 12L12 5"
                    stroke="#172B40"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </Svg>
              </Pressable>
            ) : (
              <View style={styles.headerSpace} />
            )}

            <Text style={styles.headerTitle}>
              Complete Profile
            </Text>

            <View style={styles.headerSpace} />
          </View>

          {/* Progress */}
          <View style={styles.progressContainer}>
            <Text style={styles.stepText}>
              STEP 2 OF 6
            </Text>

            <View
              style={styles.progressRow}
              accessibilityRole="progressbar"
              accessibilityValue={{
                min: 0,
                max: 6,
                now: 2,
              }}
            >
              {Array.from({ length: 6 }).map(
                (_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.progressSegment,
                      index < 2 &&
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
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}
          >
            <Animated.View
              entering={FadeInUp
                .duration(400)
                .reduceMotion(ReduceMotion.System)}
            >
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
                What are your skills?
              </Text>

              <Text style={styles.subtitle}>
                Select the skills you have. This helps
                us find jobs that match your abilities.
              </Text>

              <View style={styles.selectionHeader}>
                <Text style={styles.sectionTitle}>
                  Select up to 10 skills
                </Text>

                <Text style={styles.counter}>
                  {selected.length}/10
                </Text>
              </View>

              {/* Skill chips */}
              <View style={styles.chips}>
                {allSkills.map(skill => {
                  const active =
                    selected.includes(skill);

                  return (
                    <Pressable
                      key={skill}
                      disabled={busy}
                      accessibilityRole="checkbox"
                      accessibilityState={{
                        checked: active,
                        disabled: busy,
                      }}
                      onPress={() =>
                        toggleSkill(skill)
                      }
                      style={[
                        styles.chip,
                        active &&
                          styles.chipSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active &&
                            styles.chipTextSelected,
                        ]}
                      >
                        {skill}
                      </Text>

                      {active && (
                        <Text style={styles.check}>
                          ✓
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>

              {/* Custom skill */}
              <Text style={styles.customLabel}>
                Can't find your skill?
              </Text>

              <View style={styles.customRow}>
                <TextInput
                  value={customInput}
                  onChangeText={setCustomInput}
                  placeholder="Add your own skill"
                  placeholderTextColor="#94A3B8"
                  accessibilityLabel="Custom skill"
                  maxLength={50}
                  editable={!busy}
                  returnKeyType="done"
                  onSubmitEditing={addCustomSkill}
                  style={styles.input}
                />

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Add custom skill"
                  disabled={
                    busy || !customInput.trim()
                  }
                  onPress={addCustomSkill}
                  style={[
                    styles.addButton,
                    (busy || !customInput.trim()) &&
                      styles.disabled,
                  ]}
                >
                  <Text style={styles.addText}>
                    + Add
                  </Text>
                </Pressable>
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

          {/* Bottom actions */}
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
        </KeyboardAvoidingView>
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

  flex: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },

  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerSpace: {
    width: 44,
    height: 44,
  },

  headerTitle: {
    flex: 1,
    textAlign: 'center',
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

  selectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 26,
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#172B40',
  },

  counter: {
    fontSize: 14,
    fontWeight: '700',
    color: BLUE,
  },

  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 15,
    paddingVertical: 10,
    minHeight: 44,
    maxWidth: '100%',
  },

  chipSelected: {
    backgroundColor: '#EAF4FF',
    borderColor: BLUE,
  },

  chipText: {
    fontSize: 14,
    color: '#334155',
    fontWeight: '500',
    flexShrink: 1,
  },

  chipTextSelected: {
    color: BLUE,
    fontWeight: '600',
  },

  check: {
    fontSize: 15,
    fontWeight: '700',
    color: BLUE,
  },

  customLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#172B40',
    marginTop: 28,
    marginBottom: 10,
  },

  customRow: {
    flexDirection: 'row',
    gap: 10,
  },

  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 50,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
    color: '#172B40',
    fontSize: 15,
  },

  addButton: {
    borderWidth: 1,
    borderColor: BLUE,
    borderRadius: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  addText: {
    fontSize: 14,
    fontWeight: '700',
    color: BLUE,
  },

  error: {
    fontSize: 13,
    lineHeight: 20,
    color: '#DC2626',
    marginTop: 14,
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
