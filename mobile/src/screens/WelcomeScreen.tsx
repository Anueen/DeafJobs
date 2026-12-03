import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  ScrollView,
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
  useReducedMotion,
} from 'react-native-reanimated';

import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  lightBlue: '#EDF5FF',
};

// ─────────────────────────────────────────────
// SVG icons
// ─────────────────────────────────────────────

function UserIcon() {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Circle
        cx={12}
        cy={7}
        r={4}
        stroke={COLORS.white}
        strokeWidth={1.8}
      />

      <Path
        d="M4 21V19A8 8 0 0 1 20 19V21"
        stroke={COLORS.white}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function RegisterIcon() {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Circle
        cx={9}
        cy={7}
        r={4}
        stroke={COLORS.primary}
        strokeWidth={1.8}
      />

      <Path
        d="M2 21V19A7 7 0 0 1 16 19V21"
        stroke={COLORS.primary}
        strokeWidth={1.8}
        strokeLinecap="round"
      />

      <Path
        d="M19 8V16M15 12H23"
        stroke={COLORS.primary}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function HelpIcon() {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Circle
        cx={12}
        cy={12}
        r={9.5}
        stroke={COLORS.primary}
        strokeWidth={1.8}
      />

      <Path
        d="M9 9A3 3 0 1 1 13 11.8Q12 12.5 12 14"
        stroke={COLORS.primary}
        strokeWidth={1.8}
        strokeLinecap="round"
      />

      <Circle
        cx={12}
        cy={17}
        r={1}
        fill={COLORS.primary}
      />
    </Svg>
  );
}

function ArrowIcon() {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        d="M5 12H19M13 6L19 12L13 18"
        stroke={COLORS.white}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ─────────────────────────────────────────────
// Reusable animated button
// ─────────────────────────────────────────────

interface AnimatedButtonProps {
  title: string;
  onPress: () => void;
  icon: React.ReactNode;
  variant?: 'primary' | 'secondary';
}

function AnimatedButton({
  title,
  onPress,
  icon,
  variant = 'primary',
}: AnimatedButtonProps) {
  const scale = useSharedValue(1);
  const reducedMotion = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const primary = variant === 'primary';

  const handlePressIn = () => {
    if (!reducedMotion) {
      scale.value = withSpring(0.97, {
        damping: 18,
        stiffness: 250,
      });
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {
      damping: 18,
      stiffness: 250,
      reduceMotion: ReduceMotion.System,
    });
  };

  return (
    <Animated.View
      style={[styles.buttonWrapper, animatedStyle]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => [
          styles.button,
          primary
            ? styles.primaryButton
            : styles.secondaryButton,
          pressed && styles.pressedButton,
        ]}
      >
        {primary && (
          <LinearGradient
            colors={[
              COLORS.primary,
              COLORS.primaryDark,
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        )}

        <View style={styles.buttonIcon}>
          {icon}
        </View>

        <Text
          style={[
            styles.buttonText,
            {
              color: primary
                ? COLORS.white
                : COLORS.primary,
            },
          ]}
        >
          {title}
        </Text>

        <View style={styles.buttonArrow}>
          {primary && <ArrowIcon />}
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
// Welcome screen
// ─────────────────────────────────────────────

interface WelcomeScreenProps {
  onLoginPress: () => void;
  onRegisterPress: () => void;
  onHelpPress?: () => void;
}

export default function WelcomeScreen({
  onLoginPress,
  onRegisterPress,
  onHelpPress,
}: WelcomeScreenProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const availableHeight = Math.max(0, height - insets.top - insets.bottom);
  const compact = availableHeight < 700;

  const logoSize = Math.min(
    width * 0.28,
    availableHeight * 0.15,
    compact ? 88 : 115
  );

  return (
    <View style={styles.container}>

      {/* Background gradient */}
      <LinearGradient
        colors={[
          '#F5FAFF',
          '#FFFFFF',
          '#FFFFFF',
        ]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 8,
            paddingBottom: insets.bottom + 8,
          },
        ]}
      >
        <View style={styles.content}>

          {/* Animated logo */}
          <Animated.View
            entering={ZoomIn
              .duration(600)
              .reduceMotion(ReduceMotion.System)}
          >
            <LinearGradient
              colors={['#EAF4FF', '#F1FAF3']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.logoBackground,
                {
                  width: logoSize + 20,
                  height: logoSize + 20,
                  borderRadius: (logoSize + 20) * 0.25,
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
          </Animated.View>

          {/* Brand title */}
          <Animated.View
            entering={FadeInUp
              .delay(100)
              .duration(500)
              .reduceMotion(ReduceMotion.System)}
            style={styles.brandContainer}
          >
            <Text
              accessibilityRole="header"
              style={[
                styles.title,
                { fontSize: compact ? 30 : 36 },
              ]}
            >
              <Text style={styles.titleBlue}>
                Deaf
              </Text>

              <Text style={styles.titleGreen}>
                Jobs.in
              </Text>
            </Text>

            <Text style={styles.subtitle}>
              India’s Job Platform for{'\n'}
              Deaf &amp; Hard of Hearing
            </Text>

            <View style={styles.accentContainer}>
              <View style={styles.blueAccent} />
              <View style={styles.greenAccent} />
            </View>
          </Animated.View>

          {/* Welcome message */}
          <Animated.View
            entering={FadeInUp
              .delay(200)
              .duration(500)
              .reduceMotion(ReduceMotion.System)}
            style={[
              styles.welcomeContainer,
              { marginTop: compact ? 14 : 24 },
            ]}
          >
            <Text
              accessibilityRole="header"
              style={styles.welcomeTitle}
            >
              Welcome!
            </Text>

            <Text style={styles.welcomeSubtitle}>
              Your career journey starts here.
            </Text>
          </Animated.View>

          {/* Authentication actions */}
          <Animated.View
            entering={FadeInUp
              .delay(300)
              .duration(550)
              .reduceMotion(ReduceMotion.System)}
            style={styles.actionsContainer}
          >
            <AnimatedButton
              title="Login"
              icon={<UserIcon />}
              onPress={onLoginPress}
            />

            {/* Divider */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />

              <Text style={styles.dividerText}>
                NEW TO DEAFJOBS?
              </Text>

              <View style={styles.dividerLine} />
            </View>

            <AnimatedButton
              title="Create Account"
              icon={<RegisterIcon />}
              variant="secondary"
              onPress={onRegisterPress}
            />
          </Animated.View>
        </View>

        {/* Footer */}
        <Animated.View
          entering={FadeIn
            .delay(450)
            .duration(500)
            .reduceMotion(ReduceMotion.System)}
          style={styles.footer}
        >
          {onHelpPress && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Need help?"
              onPress={onHelpPress}
              hitSlop={8}
              style={({ pressed }) => [
                styles.helpButton,
                pressed && styles.pressedButton,
              ]}
            >
              <HelpIcon />

              <Text style={styles.helpText}>
                Need Help?
              </Text>
            </Pressable>
          )}

          <Text style={styles.footerText}>
            BUILT FOR INCLUSION
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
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

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  content: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 8,
  },

  logoBackground: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E8F0F8',
  },

  brandContainer: {
    alignItems: 'center',
    marginTop: 10,
  },

  title: {
    fontWeight: '800',
    letterSpacing: -1.2,
    textAlign: 'center',
  },

  titleBlue: {
    color: COLORS.primary,
  },

  titleGreen: {
    color: COLORS.secondary,
  },

  subtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 23,
    marginTop: 10,
  },

  accentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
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
  },

  welcomeTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
    textAlign: 'center',
  },

  welcomeSubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 7,
    lineHeight: 21,
  },

  actionsContainer: {
    width: '100%',
    marginTop: 18,
  },

  buttonWrapper: {
    width: '100%',
  },

  button: {
    width: '100%',
    minHeight: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    overflow: 'hidden',
  },

  primaryButton: {
    backgroundColor: COLORS.primary,
  },

  secondaryButton: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },

  pressedButton: {
    opacity: 0.85,
  },

  buttonIcon: {
    width: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonText: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
    marginHorizontal: 10,
  },

  buttonArrow: {
    width: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },

  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
    gap: 12,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },

  dividerText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.muted,
    letterSpacing: 0.8,
    textAlign: 'center',
    flexShrink: 1,
  },

  footer: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 8,
  },

  helpButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.lightBlue,
    paddingHorizontal: 20,
    paddingVertical: 8,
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
    marginTop: 10,
  },
});
