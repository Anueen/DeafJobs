
import React, {
    useEffect,
    useRef,
    useState,
} from 'react';

import {
    View,
    Text,
    Pressable,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from
    'react-native-safe-area-context';

import { LinearGradient } from
    'expo-linear-gradient';

import Animated, {
    FadeInUp,
    ReduceMotion,
} from 'react-native-reanimated';

import Svg, {
    Path,
    Circle,
} from 'react-native-svg';

import {
    getEducationLevels,
} from '../../services/candidateService';

import {
    saveEducationStep,
} from '../../services/onboardingService';

const BLUE = '#0A66C2';

interface EducationLevel {
    id: number;
    label: string;
}

interface EducationProps {
    token: string;
    onBack: () => void;
    onNext: () => void;
}

export default function EducationScreen({
    token,
    onBack,
    onNext,
}: EducationProps) {

    const [levels, setLevels] =
        useState<EducationLevel[]>([]);

    const [selected, setSelected] =
        useState<number | null>(null);

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [retry, setRetry] = useState(0);

    const lock = useRef(false);

    useEffect(() => {
        let active = true;

        const load = async () => {
            setLoading(true);
            setError('');

            try {
                const result =
                    await getEducationLevels(token);

                if (active) {
                    setLevels(result.education_levels);
                }

            } catch (error) {
                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : 'Unable to load education options.'
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        load();

        return () => {
            active = false;
        };

    }, [token, retry]);

    const submit = async (skip = false) => {
        if (lock.current || loading) return;

        if (!skip && selected === null) {
            setError('Please select your education level.');
            return;
        }

        lock.current = true;
        setBusy(true);
        setError('');

        try {
            await saveEducationStep(
                token,
                skip ? null : selected,
                skip
            );

            onNext();

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to save education.'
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
                style={StyleSheet.absoluteFill}
            />

            <View style={styles.header}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                    disabled={busy}
                    onPress={onBack}
                    style={styles.back}
                >
                    <Svg width={24} height={24}
                        viewBox="0 0 24 24">
                        <Path
                            d="M19 12H5M12 5l-7 7 7 7"
                            stroke={BLUE}
                            strokeWidth={2}
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </Svg>
                </Pressable>

                <Text style={styles.headerTitle}>
                    Complete Profile
                </Text>

                <Text style={styles.step}>
                    STEP 1 OF 6
                </Text>
            </View>

            <View
                style={styles.progress}
                accessible
                accessibilityRole="progressbar"
                accessibilityLabel="Profile progress"
                accessibilityValue={{
                    min: 0,
                    max: 6,
                    now: 1,
                    text: 'Step 1 of 6',
                }}
            >
                {[1, 2, 3, 4, 5, 6].map(n => (
                    <View
                        key={n}
                        style={[
                            styles.segment,
                            n === 1 && styles.active,
                        ]}
                    />
                ))}
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <Animated.View
                    entering={FadeInUp.duration(350)
                        .reduceMotion(ReduceMotion.System)}
                >
                    <View style={styles.iconCircle}>
                        <Svg
                            width={36}
                            height={36}
                            viewBox="0 0 24 24"
                            fill="none"
                        >
                            <Path
                                d="M2 10l10-5 10 5-10 5-10-5ZM6 12v5c4 3 8 3 12 0v-5M22 10v7"
                                stroke={BLUE}
                                strokeWidth={1.7}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </Svg>
                    </View>

                    <Text
                        accessibilityRole="header"
                        style={styles.title}
                    >
                        What's your highest education level?
                    </Text>

                    <Text style={styles.subtitle}>
                        Select your highest qualification
                        to help us find suitable jobs for you.
                    </Text>

                    {loading ? (
                        <ActivityIndicator
                            size="large"
                            color={BLUE}
                            style={{ marginTop: 24 }}
                        />
                    ) : (
                        <View style={styles.options}>
                            {levels.map(level => {
                                const checked =
                                    selected === level.id;

                                return (
                                    <Pressable
                                        key={level.id}
                                        accessibilityRole="radio"
                                        accessibilityState={{
                                            checked,
                                            disabled: busy,
                                        }}
                                        disabled={busy}
                                        onPress={() => {
                                            setSelected(level.id);
                                            setError('');
                                        }}
                                        style={[
                                            styles.option,
                                            checked &&
                                                styles.selected,
                                        ]}
                                    >
                                        <Text style={[
                                            styles.optionText,
                                            checked &&
                                                styles.selectedText,
                                        ]}>
                                            {level.label}
                                        </Text>

                                        <Svg
                                            width={24}
                                            height={24}
                                            viewBox="0 0 24 24"
                                        >
                                            <Circle
                                                cx={12}
                                                cy={12}
                                                r={9}
                                                fill={
                                                    checked
                                                        ? BLUE
                                                        : 'none'
                                                }
                                                stroke={
                                                    checked
                                                        ? BLUE
                                                        : '#CBD5E1'
                                                }
                                                strokeWidth={1.8}
                                            />

                                            {checked && (
                                                <Path
                                                    d="M8 12l3 3 5-6"
                                                    stroke="#FFFFFF"
                                                    strokeWidth={2}
                                                    fill="none"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            )}
                                        </Svg>
                                    </Pressable>
                                );
                            })}
                        </View>
                    )}

                    {!!error && (
                        <Text
                            accessibilityLiveRegion="polite"
                            style={styles.error}
                        >
                            {error}
                        </Text>
                    )}

                    {!loading && levels.length === 0 && (
                        <Pressable
                            accessibilityRole="button"
                            onPress={() => setRetry(v => v + 1)}
                            style={styles.skip}
                        >
                            <Text style={styles.skipText}>
                                Retry loading options
                            </Text>
                        </Pressable>
                    )}
                </Animated.View>
            </ScrollView>

            <View style={styles.bottom}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityState={{
                        disabled:
                            selected === null ||
                            busy ||
                            loading,
                        busy,
                    }}
                    disabled={
                        selected === null ||
                        busy ||
                        loading
                    }
                    onPress={() => submit(false)}
                    style={[
                        styles.button,
                        (selected === null ||
                            busy ||
                            loading) &&
                            styles.disabled,
                    ]}
                >
                    <LinearGradient
                        colors={[BLUE, '#0755A6']}
                        style={styles.buttonFill}
                    >
                        {busy ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.buttonText}>
                                Next  →
                            </Text>
                        )}
                    </LinearGradient>
                </Pressable>

                <Pressable
                    accessibilityRole="button"
                    disabled={busy || loading}
                    onPress={() => submit(true)}
                    style={styles.skip}
                >
                    <Text style={styles.skipText}>
                        Skip for now
                    </Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        gap: 10,
    },
    back: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#EDF5FF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        flex: 1,
        fontSize: 16,
        fontWeight: '700',
        color: '#172B40',
    },
    step: {
        fontSize: 11,
        fontWeight: '700',
        color: BLUE,
    },
    progress: {
        flexDirection: 'row',
        gap: 6,
        marginHorizontal: 24,
        marginBottom: 12,
    },
    segment: {
        flex: 1,
        height: 4,
        borderRadius: 4,
        backgroundColor: '#DCE5EF',
    },
    active: {
        backgroundColor: BLUE,
    },
    content: {
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 24,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
    },
    iconCircle: {
        width: 68,
        height: 68,
        borderRadius: 34,
        backgroundColor: '#EDF5FF',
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
        marginTop: 12,
        marginBottom: 24,
    },
    options: {
        gap: 10,
    },
    option: {
        minHeight: 56,
        borderWidth: 1.5,
        borderColor: '#DCE5EF',
        borderRadius: 14,
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 12,
    },
    selected: {
        borderColor: BLUE,
        backgroundColor: '#EDF5FF',
    },
    optionText: {
        flex: 1,
        fontSize: 16,
        fontWeight: '500',
        color: '#172B40',
    },
    selectedText: {
        color: BLUE,
        fontWeight: '700',
    },
    error: {
        color: '#B91C1C',
        fontSize: 13,
        marginTop: 12,
    },
    bottom: {
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 8,
        backgroundColor: '#FFFFFF',
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
    },
    button: {
        borderRadius: 15,
        overflow: 'hidden',
    },
    buttonFill: {
        minHeight: 54,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    disabled: {
        opacity: 0.45,
    },
    skip: {
        minHeight: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
    skipText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
    },
});
