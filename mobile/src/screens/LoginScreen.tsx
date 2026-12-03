import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    Image,
    TextInput,
    Pressable,
    ScrollView,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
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
import Svg, { Path, Circle, Rect } from 'react-native-svg';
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
    error: '#B91C1C',
    lightBlue: '#EDF5FF',
};
// ─────────────────────────────────────────────
// SVG icons
// ─────────────────────────────────────────────
type IconName =
    | 'back'
    | 'arrow'
    | 'user'
    | 'lock'
    | 'eye'
    | 'eyeOff'
    | 'help';
interface IconProps {
    name: IconName;
    color?: string;
    size?: number;
}
function Icon({
    name,
    color = COLORS.muted,
    size = 22,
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
                    <Circle cx={12} cy={8} r={4} {...stroke} />
                    <Path
                        d="M4 21V19A8 8 0 0 1 20 19V21"
                        {...stroke}
                    />
                </>
            )}
            {name === 'lock' && (
                <>
                    <Rect
                        x={5}
                        y={10}
                        width={14}
                        height={11}
                        rx={3}
                        {...stroke}
                    />
                    <Path
                        d="M8 10V7A4 4 0 0 1 16 7V10M12 14V17"
                        {...stroke}
                    />
                </>
            )}
            {name === 'eye' && (
                <>
                    <Path
                        d="M2 12S5.5 5 12 5S22 12 22 12S18.5 19 12 19S2 12 2 12Z"
                        {...stroke}
                    />
                    <Circle cx={12} cy={12} r={3} {...stroke} />
                </>
            )}
            {name === 'eyeOff' && (
                <>
                    <Path
                        d="M3 3L21 21M10 5.2A10 10 0 0 1 12 5C18.5 5 22 12 22 12A18 18 0 0 1 19 16M6 6C3.5 8 2 12 2 12S5.5 19 12 19A10 10 0 0 0 16 18"
                        {...stroke}
                    />
                    <Path
                        d="M10 10A3 3 0 0 0 14 14"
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
// Google icon
// ─────────────────────────────────────────────
function GoogleIcon() {
    return (
        <Svg width={23} height={23} viewBox="0 0 48 48">
            <Path
                fill="#4285F4"
                d="M43 24C43 22.6 42.9 21.3 42.6 20H24V28H34.7C34.2 30.6 32.7 32.7 30.5 34.2L37 39.2C41 35.5 43 30.3 43 24Z"
            />
            <Path
                fill="#34A853"
                d="M24 44C29.4 44 34 42.2 37.3 39.2L30.8 34.2C29 35.4 26.8 36.1 24 36.1C18.8 36.1 14.4 32.6 12.8 27.9L6.1 33.1C9.4 39.6 16.2 44 24 44Z"
            />
            <Path
                fill="#FBBC05"
                d="M12.8 27.9A12 12 0 0 1 12.8 20.1L6.1 14.9A20 20 0 0 0 6.1 33.1Z"
            />
            <Path
                fill="#EA4335"
                d="M24 11.9C27 11.9 29.7 12.9 31.8 14.9L37.6 9.1C34 5.8 29.4 4 24 4C16.2 4 9.4 8.4 6.1 14.9L12.8 20.1C14.4 15.4 18.8 11.9 24 11.9Z"
            />
        </Svg>
    );
}
// ─────────────────────────────────────────────
// Screen props
// ─────────────────────────────────────────────
interface LoginScreenProps {
    onBack: () => void;
    onLoginPress: (
        identifier: string,
        password: string
    ) => void | Promise<void>;
    onRegisterPress: () => void;
    onForgotPasswordPress?: () => void;
    onGooglePress?: () => void | Promise<void>;
    onHelpPress?: () => void;
}
// ─────────────────────────────────────────────
// Login screen
// ─────────────────────────────────────────────
export default function LoginScreen({
    onBack,
    onLoginPress,
    onRegisterPress,
    onForgotPasswordPress,
    onGooglePress,
    onHelpPress,
}: LoginScreenProps) {
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const compact = height - insets.top - insets.bottom < 760;
    const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [focusedField, setFocusedField] = useState<
        'identifier' | 'password' | null
    >(null);
    const [identifierError, setIdentifierError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [formError, setFormError] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const busy = loading || googleLoading;
    const logoSize = Math.min(
        width * 0.22,
        height * 0.10,
        compact ? 48 : 76
    );
    // Button press animation
    const scale = useSharedValue(1);
    const buttonAnimation = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));
    // ───────────────────────────────────────────
    // Form validation
    // ───────────────────────────────────────────
    const validateForm = () => {
        let valid = true;
        const value = identifier.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const normalizedPhone = value.replace(/[\s-]/g, '');
        const phoneRegex = /^(?:\+91|91)?[6-9]\d{9}$/;
        setIdentifierError('');
        setPasswordError('');
        setFormError('');
        if (!value) {
            setIdentifierError('Enter your email or phone number.');
            valid = false;
        } else if (
            !emailRegex.test(value) &&
            !phoneRegex.test(normalizedPhone)
        ) {
            setIdentifierError(
                'Enter a valid email or Indian mobile number.'
            );
            valid = false;
        }
        if (!password) {
            setPasswordError('Enter your password.');
            valid = false;
        }
        return valid;
    };
    // ───────────────────────────────────────────
    // Login action
    // ───────────────────────────────────────────
    const handleLogin = async () => {
        if (busy || !validateForm()) return;
        setLoading(true);
        try {
            const value = identifier.trim();
            const normalizedIdentifier = value.includes('@')
                ? value
                : value.replace(/[\s-]/g, '');
            await onLoginPress(normalizedIdentifier, password);
        } catch (error) {
            setFormError(
                error instanceof Error
                    ? error.message
                    : 'Unable to log in. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };
    // ───────────────────────────────────────────
    // Google login action
    // ───────────────────────────────────────────
    const handleGoogle = async () => {
        if (!onGooglePress || busy) return;
        setGoogleLoading(true);
        setFormError('');
        try {
            await onGooglePress();
        } catch {
            setFormError(
                'Google sign-in failed. Please try again.'
            );
        } finally {
            setGoogleLoading(false);
        }
    };
    return (
        <SafeAreaView style={styles.container}>
            {/* Background */}
            <LinearGradient
                colors={['#F5FAFF', '#FFFFFF', '#FFFFFF']}
                locations={[0, 0.4, 1]}
                style={StyleSheet.absoluteFill}
            />
            {/* Back button */}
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
            </View>
            <KeyboardAvoidingView
                style={styles.keyboardContainer}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                    overScrollMode="never"
                    style={{ flex: 1 }}
                    contentContainerStyle={styles.scrollContent}
                >
                    <View style={styles.content}>
                        {/* Animated logo */}
                        <Animated.View
                            entering={ZoomIn
                                .duration(500)
                                .reduceMotion(ReduceMotion.System)}
                            style={[styles.brandContainer, compact && { paddingTop: 0 }]}
                        >
                            <LinearGradient
                                colors={['#EAF4FF', '#F1FAF3']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={[
                                    styles.logoBackground,
                                    {
                                        width: logoSize + 12,
                                        height: logoSize + 12,
                                    },
                                ]}
                            >
                                <Image
                                    source={require('../assets/Images/logo.png')}
                                    style={{
                                        width: logoSize,
                                        height: logoSize,
                                    }}
                                    resizeMode="contain"
                                    accessible={false}
                                />
                            </LinearGradient>
                            <Text style={[styles.brandTitle, compact && { fontSize: 26 }]}>
                                <Text style={{ color: COLORS.primary }}>
                                    Deaf
                                </Text>
                                <Text style={{ color: COLORS.secondary }}>
                                    Jobs.in
                                </Text>
                            </Text>
                            <View style={styles.accentContainer}>
                                <View style={styles.blueAccent} />
                                <View style={styles.greenAccent} />
                            </View>
                        </Animated.View>
                        {/* Welcome message */}
                        <Animated.View
                            entering={FadeInUp
                                .delay(100)
                                .duration(450)
                                .reduceMotion(ReduceMotion.System)}
                            style={styles.welcomeContainer}
                        >
                            <Text
                                accessibilityRole="header"
                                style={styles.welcomeTitle}
                            >
                                Welcome Back!
                            </Text>
                            <Text style={styles.welcomeSubtitle}>
                                Log in to continue your job search.
                            </Text>
                        </Animated.View>
                        {/* Login form */}
                        <Animated.View
                            entering={FadeInUp
                                .delay(200)
                                .duration(500)
                                .reduceMotion(ReduceMotion.System)}
                            style={styles.form}
                        >
                            {/* Email or phone */}
                            <Text style={styles.label}>
                                Email or phone number
                            </Text>
                            <View
                                style={[
                                    styles.inputContainer,
                                    focusedField === 'identifier' &&
                                    styles.inputFocused,
                                    !!identifierError && styles.inputError,
                                ]}
                            >
                                <Icon
                                    name="user"
                                    color={
                                        focusedField === 'identifier'
                                            ? COLORS.primary
                                            : COLORS.muted
                                    }
                                />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter email or phone"
                                    placeholderTextColor={COLORS.muted}
                                    accessibilityLabel="Email or phone number"
                                    value={identifier}
                                    onChangeText={value => {
                                        setIdentifier(value);
                                        setIdentifierError('');
                                        setFormError('');
                                    }}
                                    onFocus={() => setFocusedField('identifier')}
                                    onBlur={() => setFocusedField(null)}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    autoComplete="username"
                                    returnKeyType="next"
                                    submitBehavior="submit"
                                    onSubmitEditing={() => passwordRef.current?.focus()}
                                    editable={!busy}
                                />
                            </View>
                            {!!identifierError && (
                                <Text
                                    accessibilityLiveRegion="polite"
                                    style={styles.errorText}
                                >
                                    {identifierError}
                                </Text>
                            )}
                            {/* Password */}
                            <Text style={[styles.label, styles.passwordLabel]}>
                                Password
                            </Text>
                            <View
                                style={[
                                    styles.inputContainer,
                                    focusedField === 'password' &&
                                    styles.inputFocused,
                                    !!passwordError && styles.inputError,
                                ]}
                            >
                                <Icon
                                    name="lock"
                                    color={
                                        focusedField === 'password'
                                            ? COLORS.primary
                                            : COLORS.muted
                                    }
                                />
                                <TextInput
                                    style={styles.input}
                                    ref={passwordRef}
                                    placeholder="Enter password"
                                    placeholderTextColor={COLORS.muted}
                                    accessibilityLabel="Password"
                                    value={password}
                                    onChangeText={value => {
                                        setPassword(value);
                                        setPasswordError('');
                                        setFormError('');
                                    }}
                                    onFocus={() => setFocusedField('password')}
                                    onBlur={() => setFocusedField(null)}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    autoComplete="current-password"
                                    returnKeyType="go"
                                    onSubmitEditing={() => void handleLogin()}
                                    editable={!busy}
                                />
                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel={
                                        showPassword
                                            ? 'Hide password'
                                            : 'Show password'
                                    }
                                    onPress={() => setShowPassword(value => !value)}
                                    style={styles.eyeButton}
                                    hitSlop={4}
                                >
                                    <Icon
                                        name={showPassword ? 'eyeOff' : 'eye'}
                                        size={21}
                                    />
                                </Pressable>
                            </View>
                            {!!passwordError && (
                                <Text
                                    accessibilityLiveRegion="polite"
                                    style={styles.errorText}
                                >
                                    {passwordError}
                                </Text>
                            )}
                            {/* Forgot password */}
                            {onForgotPasswordPress && (
                                <Pressable
                                    accessibilityRole="button"
                                    onPress={onForgotPasswordPress}
                                    style={styles.forgotButton}
                                    disabled={busy}
                                >
                                    <Text style={styles.linkText}>
                                        Forgot password?
                                    </Text>
                                </Pressable>
                            )}
                            {/* Form error */}
                            {!!formError && (
                                <View style={styles.errorBox}>
                                    <Text
                                        accessibilityRole="alert"
                                        accessibilityLiveRegion="polite"
                                        style={styles.errorText}
                                    >
                                        {formError}
                                    </Text>
                                </View>
                            )}
                            {/* Login button */}
                            <Animated.View
                                style={[styles.loginWrapper, buttonAnimation]}
                            >
                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel="Login"
                                    accessibilityState={{
                                        disabled: busy,
                                        busy: loading,
                                    }}
                                    disabled={busy}
                                    onPress={() => void handleLogin()}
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
                                    style={[
                                        styles.loginButton,
                                        busy && styles.disabledButton,
                                    ]}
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
                                    {loading ? (
                                        <>
                                            <ActivityIndicator color={COLORS.white} />
                                            <Text style={styles.loginText}>
                                                Logging in...
                                            </Text>
                                        </>
                                    ) : (
                                        <>
                                            <Text style={styles.loginText}>
                                                Login
                                            </Text>
                                            <Icon
                                                name="arrow"
                                                color={COLORS.white}
                                            />
                                        </>
                                    )}
                                </Pressable>
                            </Animated.View>
                            {/* Google authentication */}
                            <View style={styles.dividerContainer}>
                                <View style={styles.dividerLine} />
                                <Text style={styles.dividerText}>OR</Text>
                                <View style={styles.dividerLine} />
                            </View>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Continue with Google"
                                accessibilityState={{
                                    disabled: busy || !onGooglePress,
                                    busy: googleLoading,
                                }}
                                disabled={busy || !onGooglePress}
                                onPress={() => void handleGoogle()}
                                style={({ pressed }) => [
                                    styles.googleButton,
                                    pressed && styles.pressed,
                                    (busy || !onGooglePress) &&
                                    styles.disabledButton,
                                ]}
                            >
                                {googleLoading ? (
                                    <ActivityIndicator color={COLORS.primary} />
                                ) : (
                                    <GoogleIcon />
                                )}
                                <Text style={styles.googleText}>
                                    {googleLoading
                                        ? 'Connecting...'
                                        : 'Continue with Google'}
                                </Text>
                            </Pressable>
                            {!onGooglePress && (
                                <Text style={styles.comingSoonText}>
                                    Google sign-in coming soon
                                </Text>
                            )}
                            {/* Registration */}
                            <View style={styles.registerContainer}>
                                <Text style={styles.registerText}>
                                    Don't have an account?
                                </Text>
                                <Pressable
                                    accessibilityRole="button"
                                    onPress={onRegisterPress}
                                    style={styles.registerLink}
                                    disabled={busy}
                                >
                                    <Text style={styles.linkText}>
                                        Register
                                    </Text>
                                </Pressable>
                            </View>
                        </Animated.View>
                        {/* Footer */}
                        <Animated.View
                            entering={FadeIn
                                .delay(350)
                                .duration(450)
                                .reduceMotion(ReduceMotion.System)}
                            style={[styles.footer, compact && { paddingTop: 4 }]}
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
                                    <Icon
                                        name="help"
                                        size={19}
                                        color={COLORS.primary}
                                    />
                                    <Text style={styles.linkText}>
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
        paddingHorizontal: 22,
        paddingTop: 8,
        paddingBottom: 4,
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
    keyboardContainer: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingBottom: 6,
    },
    content: {
        width: '100%',
        maxWidth: 420,
        flexGrow: 1,
        justifyContent: 'space-between',
    },
    brandContainer: {
        alignItems: 'center',
        paddingTop: 2,
    },
    logoBackground: {
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 28,
        borderWidth: 1,
        borderColor: '#E8F0F8',
    },
    brandTitle: {
        fontSize: 30,
        fontWeight: '800',
        letterSpacing: -1.2,
        marginTop: 5,
        textAlign: 'center',
    },
    accentContainer: {
        flexDirection: 'row',
        gap: 4,
        marginTop: 5,
    },
    blueAccent: {
        width: 24,
        height: 3,
        borderRadius: 3,
        backgroundColor: COLORS.primary,
    },
    greenAccent: {
        width: 12,
        height: 3,
        borderRadius: 3,
        backgroundColor: COLORS.secondary,
    },
    welcomeContainer: {
        alignItems: 'center',
        marginTop: 8,
    },
    welcomeTitle: {
        fontSize: 24,
        fontWeight: '800',
        letterSpacing: -0.7,
        color: COLORS.text,
        textAlign: 'center',
    },
    welcomeSubtitle: {
        fontSize: 14,
        lineHeight: 22,
        color: COLORS.muted,
        textAlign: 'center',
        marginTop: 3,
    },
    form: {
        width: '100%',
        marginTop: 12,
    },
    label: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
    },
    passwordLabel: {
        marginTop: 8,
    },
    inputContainer: {
        minHeight: 48,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.input,
        borderWidth: 1.2,
        borderColor: COLORS.border,
        borderRadius: 15,
        paddingHorizontal: 15,
        gap: 12,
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
        fontSize: 15,
        color: COLORS.text,
        paddingVertical: 9,
    },
    eyeButton: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: -8,
    },
    errorText: {
        fontSize: 12,
        color: COLORS.error,
        lineHeight: 18,
        marginTop: 5,
    },
    errorBox: {
        backgroundColor: '#FEF2F2',
        borderRadius: 12,
        padding: 12,
        marginTop: 5,
    },
    forgotButton: {
        alignSelf: 'flex-end',
        justifyContent: 'center',
        minHeight: 44,
        paddingVertical: 8,
    },
    linkText: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.primary,
    },
    loginWrapper: {
        marginTop: 4,
    },
    loginButton: {
        minHeight: 48,
        backgroundColor: COLORS.primary,
        borderRadius: 16,
        overflow: 'hidden',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        padding: 10,
    },
    loginText: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.white,
    },
    disabledButton: {
        opacity: 0.55,
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        marginVertical: 6,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: COLORS.border,
    },
    dividerText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.muted,
    },
    googleButton: {
        minHeight: 48,
        borderRadius: 16,
        borderWidth: 1.2,
        borderColor: COLORS.border,
        backgroundColor: COLORS.white,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: 8,
    },
    googleText: {
        fontSize: 15,
        fontWeight: '600',
        color: COLORS.text,
        flexShrink: 1,
        textAlign: 'center',
    },
    comingSoonText: {
        fontSize: 11,
        color: COLORS.muted,
        textAlign: 'center',
        marginTop: 8,
    },
    registerContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        marginTop: 4,
    },
    registerText: {
        fontSize: 13,
        color: COLORS.muted,
    },
    registerLink: {
        minHeight: 44,
        justifyContent: 'center',
    },
    footer: {
        paddingTop: 8,
        alignItems: 'center',
        marginTop: 4,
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
    footerText: {
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 2,
        color: COLORS.muted,
        textAlign: 'center',
        marginTop: 8,
    },
    pressed: {
        opacity: 0.8,
    },
});
