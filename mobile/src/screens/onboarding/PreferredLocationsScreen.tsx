
import React, {
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Switch,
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
  Circle,
} from 'react-native-svg';

import {
  saveLocationsStep,
} from '../../services/onboardingService';

import type {
  PreferredLocation,
} from '../../services/onboardingService';

import {
  INDIAN_CITIES,
  POPULAR_CITIES,
  getLocationKey,
  formatLocation,
} from '../../constants/indianCities';

const BLUE = '#0A66C2';
const MAX_LOCATIONS = 3;

interface Props {
  token: string;
  onNext: () => void;
}

function LocationIcon({
  size = 24,
  color = BLUE,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        d="M20 10C20 16 12 22 12 22S4 16 4 10A8 8 0 1 1 20 10Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <Circle
        cx={12}
        cy={10}
        r={3}
        stroke={color}
        strokeWidth={1.8}
      />
    </Svg>
  );
}

export default function PreferredLocationsScreen({
  token,
  onNext,
}: Props) {
  const [selected, setSelected] =
    useState<PreferredLocation[]>([]);

  const [search, setSearch] = useState('');

  const [relocate, setRelocate] =
    useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const lock = useRef(false);

  const results = useMemo(() => {
    const query = search.trim().toLowerCase();

    const source = query
      ? INDIAN_CITIES
      : POPULAR_CITIES;

    const selectedKeys = new Set(
      selected.map(getLocationKey)
    );

    return source
      .filter(location => {
        const key = getLocationKey(location);

        if (selectedKeys.has(key)) {
          return false;
        }

        if (!query) return true;

        const label =
          `${location.city}, ${location.state}`
            .toLowerCase();

        return label.includes(query);
      })
      .slice(0, query ? 30 : 8);

  }, [search, selected]);

  const addLocation = (
    location: PreferredLocation
  ) => {
    if (lock.current) return;

    if (selected.length >= MAX_LOCATIONS) {
      setError(
        'You can select up to 3 locations.'
      );
      return;
    }

    const key = getLocationKey(location);

    if (
      selected.some(
        item => getLocationKey(item) === key
      )
    ) {
      return;
    }

    setSelected(previous => [
      ...previous,
      location,
    ]);

    setSearch('');
    setError('');
    Keyboard.dismiss();
  };

  const removeLocation = (
    location: PreferredLocation
  ) => {
    if (lock.current) return;

    const key = getLocationKey(location);

    setSelected(previous =>
      previous.filter(
        item => getLocationKey(item) !== key
      )
    );

    setError('');
  };

  const submit = async (skip = false) => {
    if (lock.current) return;

    if (!skip && selected.length === 0) {
      setError(
        'Please select at least one location.'
      );
      return;
    }

    lock.current = true;
    setBusy(true);
    setError('');

    Keyboard.dismiss();

    try {
      await saveLocationsStep(
        token,
        skip ? [] : selected,
        skip ? false : relocate,
        skip
      );

      onNext();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save your locations.'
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
            <Text style={styles.headerTitle}>
              Complete Profile
            </Text>
          </View>

          {/* Progress */}
          <View style={styles.progressContainer}>
            <Text style={styles.stepText}>
              STEP 5 OF 6
            </Text>

            <View
              style={styles.progressRow}
              accessibilityRole="progressbar"
              accessibilityValue={{
                min: 0,
                max: 6,
                now: 5,
              }}
            >
              {Array.from({ length: 6 }).map(
                (_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.progressSegment,
                      index < 5 &&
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
                <LocationIcon size={34} />
              </View>

              <Text style={styles.title}>
                Where would you like to work?
              </Text>

              <Text style={styles.subtitle}>
                Choose up to 3 preferred job
                locations. We'll find opportunities
                in these areas.
              </Text>

              {/* Search */}
              <View style={styles.searchBox}>
                <Svg
                  width={22}
                  height={22}
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <Circle
                    cx={10.5}
                    cy={10.5}
                    r={6.5}
                    stroke="#64748B"
                    strokeWidth={1.8}
                  />

                  <Path
                    d="M16 16L21 21"
                    stroke="#64748B"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                  />
                </Svg>

                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  editable={!busy}
                  placeholder="Search city or state"
                  placeholderTextColor="#94A3B8"
                  accessibilityLabel="Search city or state"
                  autoCorrect={false}
                  maxLength={100}
                  returnKeyType="search"
                  style={styles.searchInput}
                />

                {search !== '' && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Clear search"
                    disabled={busy}
                    onPress={() => setSearch('')}
                    style={styles.clearButton}
                  >
                    <Text style={styles.clearText}>
                      ×
                    </Text>
                  </Pressable>
                )}
              </View>

              {/* Selected locations */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Selected locations
                </Text>

                <Text style={styles.counter}>
                  {selected.length}/3
                </Text>
              </View>

              {selected.length === 0 ? (
                <Text style={styles.emptyText}>
                  No locations selected yet.
                </Text>
              ) : (
                <View style={styles.chips}>
                  {selected.map(location => (
                    <Pressable
                      key={getLocationKey(location)}
                      disabled={busy}
                      accessibilityRole="button"
                      accessibilityLabel={
                        `Remove ${formatLocation(location)}`
                      }
                      onPress={() =>
                        removeLocation(location)
                      }
                      style={styles.chip}
                    >
                      <Text style={styles.chipText}>
                        {formatLocation(location)}
                      </Text>

                      <Text style={styles.removeText}>
                        ×
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}

              {/* Search results */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  {search.trim()
                    ? 'Search results'
                    : 'Popular cities'}
                </Text>
              </View>

              {selected.length >= MAX_LOCATIONS && (
                <Text style={styles.limitText}>
                  Maximum 3 locations selected.
                  Remove one to add another.
                </Text>
              )}

              {results.length === 0 ? (
                <Text style={styles.emptyText}>
                  No additional matching cities found.
                  Try another city or state.
                </Text>
              ) : (
                <View style={styles.results}>
                  {results.map(location => {
                    const disabled =
                      busy ||
                      selected.length >= MAX_LOCATIONS;

                    return (
                      <Pressable
                        key={getLocationKey(location)}
                        accessibilityRole="button"
                        accessibilityLabel={
                          `Add ${formatLocation(location)}`
                        }
                        accessibilityState={{
                          disabled,
                        }}
                        disabled={disabled}
                        onPress={() =>
                          addLocation(location)
                        }
                        style={[
                          styles.locationRow,
                          disabled &&
                            styles.disabled,
                        ]}
                      >
                        <View style={styles.pinBox}>
                          <LocationIcon
                            size={22}
                            color="#64748B"
                          />
                        </View>

                        <View style={styles.locationText}>
                          <Text style={styles.city}>
                            {location.city}
                          </Text>

                          <Text style={styles.state}>
                            {location.state}
                          </Text>
                        </View>

                        <Text style={styles.plus}>
                          +
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}

              {/* Relocation preference */}
              <View style={styles.relocationCard}>
                <View style={styles.relocationText}>
                  <Text style={styles.relocationTitle}>
                    Willing to relocate
                  </Text>

                  <Text style={styles.relocationSubtitle}>
                    I'm open to job opportunities
                    in other cities.
                  </Text>
                </View>

                <Switch
                  value={relocate}
                  disabled={busy}
                  onValueChange={setRelocate}
                  accessibilityLabel="Willing to relocate"
                  trackColor={{
                    false: '#CBD5E1',
                    true: BLUE,
                  }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor="#CBD5E1"
                />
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

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 54,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    marginTop: 24,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 15,
    color: '#172B40',
    paddingVertical: 12,
  },

  clearButton: {
    minWidth: 36,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  clearText: {
    fontSize: 24,
    color: '#64748B',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172B40',
  },

  counter: {
    fontSize: 14,
    fontWeight: '700',
    color: BLUE,
  },

  emptyText: {
    fontSize: 14,
    lineHeight: 21,
    color: '#64748B',
  },

  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: '100%',
    minHeight: 44,
    borderWidth: 1,
    borderColor: BLUE,
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#EAF4FF',
  },

  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: BLUE,
    flexShrink: 1,
  },

  removeText: {
    fontSize: 21,
    fontWeight: '500',
    color: BLUE,
  },

  limitText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#64748B',
    marginBottom: 12,
  },

  results: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 66,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E2E8F0',
  },

  pinBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  locationText: {
    flex: 1,
    gap: 4,
  },

  city: {
    fontSize: 15,
    fontWeight: '600',
    color: '#172B40',
  },

  state: {
    fontSize: 12,
    color: '#64748B',
  },

  plus: {
    fontSize: 24,
    fontWeight: '500',
    color: BLUE,
  },

  relocationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#FFFFFF',
    marginTop: 24,
  },

  relocationText: {
    flex: 1,
    gap: 6,
  },

  relocationTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#172B40',
  },

  relocationSubtitle: {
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
