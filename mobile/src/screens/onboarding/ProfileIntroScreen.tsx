
import React from 'react';
import {
    View,
    Text,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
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

const BLUE = '#0A66C2';

interface ProfileIntroProps {
    firstName: string;
    lastName?: string;
    onGetStarted: () => void;
}

function FeatureIcon({
    type,
}: {
    type: 'time' | 'people' | 'update';
}) {
    return (
        <Svg
            width={26}
            height={26}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#172B40"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {type === 'time' && (
                <>
                    <Circle cx={12} cy={13} r={8} />
                    <Path d="M12 9v4l3 2M9 2h6M12 2v3" />
                </>
            )}

            {type === 'people' && (
                <>
                    <Circle cx={9} cy={7} r={3} />
                    <Path d="M2 21v-3a7 7 0 0 1 14 0v3M17 4a3 3 0 0 1 0 6M18 14a5 5 0 0 1 4 5v2" />
                </>
            )}

            {type === 'update' && (
                <>
                    <Path d="M20 7v5h-5M4 17v-5h5" />
                    <Path d="M5 8a8 8 0 0 1 13-2l2 6M4 12l2 6a8 8 0 0 0 13-2" />
                </>
            )}
        </Svg>
    );
}

export default function ProfileIntroScreen({
    firstName,
    lastName = '',
    onGetStarted,
}: ProfileIntroProps) {
    const fullName = [firstName, lastName]
        .map(name => name.trim())
        .filter(Boolean)
        .join(' ');

    return (
        <SafeAreaView style={styles.root}>
            <LinearGradient
                colors={['#F5FAFF', '#FFFFFF']}
                style={StyleSheet.absoluteFill}
            />

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                bounces={false}
            >
                <Image
                    source={require('../../assets/Images/logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                    accessibilityLabel="DeafJobs.in"
                />

                <Animated.View
                    entering={FadeInUp.duration(450)
                        .reduceMotion(ReduceMotion.System)}
                    style={styles.main}
                >
                    <Image
                        source={require('../../assets/Images/image 9.png')}
                        style={styles.illustration}
                        resizeMode="contain"
                        accessible={false}
                    />
                    <Text
                        accessibilityRole="header"
                        style={styles.title}
                    >
                        Hi, {fullName || 'Candidate'}!
                    </Text>

                    <Text style={styles.subtitle}>
                        Let's complete your profile to find
                        the right job for you.
                    </Text>

                    <View style={styles.features}>
                        <View style={styles.feature}>
                            <FeatureIcon type="time" />
                            <Text style={styles.featureText}>
                                Takes about 3–5 minutes
                            </Text>
                        </View>

                        <View style={styles.feature}>
                            <FeatureIcon type="people" />
                            <Text style={styles.featureText}>
                                Helps employers know your skills
                            </Text>
                        </View>

                        <View style={styles.feature}>
                            <FeatureIcon type="update" />
                            <Text style={styles.featureText}>
                                You can update it anytime
                            </Text>
                        </View>
                    </View>
                </Animated.View>

                <View style={styles.bottom}>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Get started with your profile"
                        onPress={onGetStarted}
                        style={({ pressed }) => [
                            styles.button,
                            pressed && { opacity: 0.75 },
                        ]}
                    >
                        <LinearGradient
                            colors={['#0A66C2', '#0755A6']}
                            style={styles.buttonFill}
                        >
                            <Text style={styles.buttonText}>
                                Get Started
                            </Text>

                            <Svg
                                width={20}
                                height={20}
                                viewBox="0 0 24 24"
                            >
                                <Path
                                    d="M5 12h14m-7-7 7 7-7 7"
                                    stroke="#FFFFFF"
                                    strokeWidth={2}
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </Svg>
                        </LinearGradient>
                    </Pressable>

                    <Text style={styles.footer}>
                        BUILT FOR INCLUSION
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    content: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 16,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
    },
    logo: {
        width: 180,
        height: 70,
        alignSelf: 'center',
        marginBottom: 24,
    },
    main: {
        alignItems: 'center',
    },
    illustration: {
        width: 200,
        height: 200,
        alignSelf: 'center',
        marginBottom: 24,
    },
    title: {
        fontSize: 28,
        lineHeight: 36,
        fontWeight: '800',
        color: '#172B40',
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        lineHeight: 24,
        fontWeight: '500',
        color: '#172B40',
        textAlign: 'center',
        marginTop: 12,
    },
    features: {
        width: '100%',
        gap: 24,
        marginTop: 32,
        marginBottom: 24,
    },
    feature: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },
    featureText: {
        flex: 1,
        fontSize: 15,
        lineHeight: 22,
        fontWeight: '500',
        color: '#172B40',
    },
    bottom: {
        marginTop: 'auto',
        paddingTop: 32,
    },
    button: {
        borderRadius: 15,
        overflow: 'hidden',
    },
    buttonFill: {
        minHeight: 54,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    footer: {
        textAlign: 'center',
        fontSize: 10,
        letterSpacing: 1.5,
        color: '#64748B',
        marginTop: 14,
    },
});
