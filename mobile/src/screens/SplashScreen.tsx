import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import Animated, {
  Easing,
  FadeIn,
  FadeInUp,
  FadeInDown,
  ZoomIn,
  ReduceMotion,
  cancelAnimation,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  useReducedMotion,
} from 'react-native-reanimated';

import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Svg, {
  Circle,
  Path,
  Defs,
  LinearGradient as SvgGradient,
  Stop,
} from 'react-native-svg';

// ─────────────────────────────────────────────
// Brand colors
// ─────────────────────────────────────────────

const COLORS = {
  primary: '#0A66C2',
  secondary: '#34A853',
  white: '#FFFFFF',
  text: '#172B40',
  muted: '#64748B',
  spinnerTrack: '#E8F0FE',
};

// ─────────────────────────────────────────────
// Animation configuration
// ─────────────────────────────────────────────

const ANIMATION = {
  spinnerDuration: 900,
  splashDuration: 2200,
  exitDuration: 280,
};

// ─────────────────────────────────────────────
// Gradient loading spinner
// ─────────────────────────────────────────────

function LoadingSpinner() {
  const rotation = useSharedValue(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!reducedMotion) {
      rotation.value = withRepeat(
        withTiming(360, {
          duration: ANIMATION.spinnerDuration,
          easing: Easing.linear,
        }),
        -1,
        false
      );
    }

    return () => {
      cancelAnimation(rotation);
    };
  }, [rotation, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Svg width={38} height={38} viewBox="0 0 38 38">
        <Defs>
          <SvgGradient
            id="spinnerGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor={COLORS.primary} />
            <Stop offset="100%" stopColor={COLORS.secondary} />
          </SvgGradient>
        </Defs>

        <Circle
          cx={19}
          cy={19}
          r={15}
          stroke={COLORS.spinnerTrack}
          strokeWidth={3.5}
          fill="none"
        />

        <Circle
          cx={19}
          cy={19}
          r={15}
          stroke="url(#spinnerGradient)"
          strokeWidth={3.5}
          strokeDasharray={[68, 26.25]}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
// Splash screen
// ─────────────────────────────────────────────

interface SplashScreenProps {
  onFinish: () => void;
}

export default function SplashScreen({
  onFinish,
}: SplashScreenProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();

  const opacity = useSharedValue(1);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const [layoutHeight, setLayoutHeight] = useState(0);
  const screenHeight = layoutHeight || height;
  const usableHeight = Math.max(0, screenHeight - insets.top - insets.bottom);
  const compact = usableHeight < 680;
  const sceneHeight = insets.bottom + Math.min(240, usableHeight * (compact ? 0.23 : 0.28));
  const mainHeight = Math.max(0, screenHeight - sceneHeight - insets.top);
  const logoSize = Math.min(width * 0.38, mainHeight * 0.30, 155);
  const logoPadding = compact ? 16 : 28;

  const screenStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  // ───────────────────────────────────────────
  // Startup timing and cleanup
  // ───────────────────────────────────────────

  useEffect(() => {
    opacity.value = 1;

    const exitDuration = reducedMotion
      ? 0
      : ANIMATION.exitDuration;

    const splashDuration = reducedMotion
      ? 600
      : ANIMATION.splashDuration;

    const fadeTimer = setTimeout(() => {
      opacity.value = withTiming(0, {
        duration: exitDuration,
        easing: Easing.inOut(Easing.quad),
        reduceMotion: ReduceMotion.System,
      });
    }, splashDuration - exitDuration);

    const finishTimer = setTimeout(() => {
      onFinishRef.current();
    }, splashDuration);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(finishTimer);
      cancelAnimation(opacity);
    };
  }, [opacity, reducedMotion]);

  return (
    <Animated.View
      style={[styles.container, screenStyle]}
      onLayout={({ nativeEvent }) => setLayoutHeight(nativeEvent.layout.height)}
    >

      {/* Subtle background gradient */}
      <LinearGradient
        colors={['#F5FAFF', '#FFFFFF', '#FFFFFF']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Main content */}
      <View
        style={[
          styles.mainContent,
          {
            paddingTop: insets.top + (compact ? 4 : 12),
            paddingBottom: compact ? 6 : 16,
          },
        ]}
      >
        {/* Animated logo */}
        <Animated.View
          entering={ZoomIn
            .springify()
            .damping(16)
            .stiffness(140)
            .reduceMotion(ReduceMotion.System)}
          style={styles.logoWrapper}
        >
          <LinearGradient
            colors={['#EAF4FF', '#F1FAF3']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.logoBackground,
              {
                width: logoSize + logoPadding,
                height: logoSize + logoPadding,
                borderRadius: (logoSize + logoPadding) * 0.25,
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

        {/* Brand title and tagline */}
        <Animated.View
          entering={FadeInUp
            .delay(150)
            .duration(550)
            .reduceMotion(ReduceMotion.System)}
          style={[
            styles.brandContainer,
            { marginTop: compact ? 8 : 24 },
          ]}
        >
          <Text
            accessibilityRole="header"
            style={[
              styles.title,
              { fontSize: compact ? 30 : 38 },
            ]}
          >
            <Text style={styles.titleBlue}>Deaf</Text>
            <Text style={styles.titleGreen}>Jobs.in</Text>
          </Text>

          <Text style={[styles.subtitle, compact && { marginTop: 4 }]}>
            Your Skills. Your Career. Your Future.
          </Text>

          {/* Decorative brand accent */}
          <View style={[styles.accentContainer, compact && { marginTop: 8 }]}>
            <View style={styles.blueAccent} />
            <View style={styles.greenAccent} />
          </View>
        </Animated.View>

        {/* Loading indicator */}
        <Animated.View
          entering={FadeIn
            .delay(350)
            .duration(450)
            .reduceMotion(ReduceMotion.System)}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel="DeafJobs is loading"
          accessibilityState={{ busy: true }}
          style={[
            styles.loadingContainer,
            { marginTop: compact ? 12 : 36 },
          ]}
        >
          <LoadingSpinner />

          <Text style={[styles.loadingText, compact && { marginTop: 6 }]}>
            Getting things ready...
          </Text>
        </Animated.View>
      </View>

      {/* India monuments scene */}
      <Animated.View
        entering={FadeInDown
          .duration(750)
          .reduceMotion(ReduceMotion.System)}
        style={[
          styles.sceneContainer,
          { height: sceneHeight },
        ]}
      >
        <Image
          source={require('../assets/Images/india-scene.jpg')}
          style={styles.indiaScene}
          resizeMode="cover"
          accessible={false}
        />

        {/* Curved white wave */}
        <Svg
          width={width}
          height={42}
          viewBox={`0 0 ${width} 42`}
          style={styles.waveOverlay}
        >
          <Path
            d={`
              M0 0
              H${width}
              V15
              Q${width * 0.75} 40 ${width * 0.5} 22
              Q${width * 0.25} 4 0 26
              Z
            `}
            fill={COLORS.white}
          />
        </Svg>

        {/* Footer gradient */}
        <LinearGradient
          colors={[
            'rgba(255,255,255,0)',
            'rgba(255,255,255,0.95)',
            '#FFFFFF',
          ]}
          locations={[0, 0.75, 1]}
          style={[
            styles.footerGradient,
            { paddingBottom: Math.max(insets.bottom, 12) },
          ]}
        >
          <Animated.View
            entering={FadeIn
              .delay(500)
              .duration(450)
              .reduceMotion(ReduceMotion.System)}
          >
            <Text style={styles.footerText}>
              BUILT FOR INCLUSION
            </Text>
          </Animated.View>
        </LinearGradient>
      </Animated.View>

    </Animated.View>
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

  mainContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  logoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoBackground: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E8F0F8',
  },

  brandContainer: {
    alignItems: 'center',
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
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
  },

  accentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 16,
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

  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.muted,
    marginTop: 12,
    textAlign: 'center',
  },

  sceneContainer: {
    width: '100%',
    flexShrink: 0,
    position: 'relative',
    overflow: 'hidden',
  },

  indiaScene: {
    width: '100%',
    height: '100%',
  },

  waveOverlay: {
    position: 'absolute',
    top: -1,
    left: 0,
  },

  footerGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 40,
    alignItems: 'center',
  },

  footerText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#345849',
    textAlign: 'center',
  },
});
