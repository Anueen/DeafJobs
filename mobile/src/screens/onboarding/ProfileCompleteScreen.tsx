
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
  ZoomIn,
  FadeIn,
  FadeInUp,
  ReduceMotion,
} from 'react-native-reanimated';

import Svg, {
  Path,
  Circle,
  Rect,
} from 'react-native-svg';

interface Props {
  firstName: string;
  onFindJobs: () => void;
}

export default function ProfileCompleteScreen({
  firstName,
  onFindJobs,
}: Props) {
  return (
    <SafeAreaView style={styles.root}>
      <LinearGradient
        colors={['#F5FAFF', '#FFFFFF']}
        style={styles.gradient}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* Logo */}
          <Image
            source={require('../../assets/Images/logo.png')}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="DeafJobs"
          />

          <View style={styles.center}>
            {/* Success animation */}
            <Animated.View
              entering={ZoomIn
                .duration(600)
                .reduceMotion(ReduceMotion.System)}
              style={styles.illustration}
              accessible={false}
            >
              <Svg
                width="100%"
                height="100%"
                viewBox="0 0 280 250"
              >
                <Circle
                  cx={140}
                  cy={125}
                  r={88}
                  fill="#F0FDF4"
                />

                <Circle
                  cx={140}
                  cy={125}
                  r={70}
                  fill="#DCFCE7"
                />

                <Circle
                  cx={140}
                  cy={125}
                  r={49}
                  fill="#34A853"
                />

                <Path
                  d="M117 125L134 142L165 105"
                  stroke="#FFFFFF"
                  strokeWidth={10}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />

                <Rect
                  x={32}
                  y={42}
                  width={10}
                  height={20}
                  rx={3}
                  fill="#0A66C2"
                  rotation={-25}
                  originX={37}
                  originY={52}
                />

                <Rect
                  x={230}
                  y={42}
                  width={10}
                  height={20}
                  rx={3}
                  fill="#F59E0B"
                  rotation={30}
                  originX={235}
                  originY={52}
                />

                <Rect
                  x={35}
                  y={185}
                  width={10}
                  height={20}
                  rx={3}
                  fill="#34A853"
                  rotation={35}
                  originX={40}
                  originY={195}
                />

                <Rect
                  x={230}
                  y={180}
                  width={10}
                  height={20}
                  rx={3}
                  fill="#0A66C2"
                  rotation={-35}
                  originX={235}
                  originY={190}
                />

                <Circle
                  cx={25}
                  cy={115}
                  r={5}
                  fill="#F59E0B"
                />

                <Circle
                  cx={255}
                  cy={120}
                  r={5}
                  fill="#34A853"
                />

                <Circle
                  cx={95}
                  cy={20}
                  r={4}
                  fill="#0A66C2"
                />

                <Circle
                  cx={185}
                  cy={230}
                  r={4}
                  fill="#F59E0B"
                />
              </Svg>
            </Animated.View>

            {/* Success message */}
            <Animated.View
              entering={FadeInUp
                .delay(200)
                .duration(500)
                .reduceMotion(ReduceMotion.System)}
              style={styles.message}
            >
              <Text
                style={styles.title}
                accessibilityRole="header"
              >
                Your profile is ready!
              </Text>

              <Text style={styles.subtitle}>
                Congratulations, {firstName || 'Candidate'}!
              </Text>

              <Text style={styles.description}>
                Let's find jobs that match your
                skills and preferences.
              </Text>
            </Animated.View>

            <Animated.View
              entering={FadeIn
                .delay(400)
                .duration(500)
                .reduceMotion(ReduceMotion.System)}
              style={styles.completedCard}
            >
              <View style={styles.smallCheck}>
                <Text style={styles.check}>✓</Text>
              </View>

              <Text style={styles.completedText}>
                Onboarding complete
              </Text>
            </Animated.View>
          </View>

          {/* Bottom actions */}
          <Animated.View
            entering={FadeInUp
              .delay(500)
              .duration(400)
              .reduceMotion(ReduceMotion.System)}
            style={styles.footer}
          >
            <Pressable
              accessibilityRole="button"
              onPress={onFindJobs}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.pressed,
              ]}
            >
              <LinearGradient
                colors={['#0A66C2', '#084D99']}
                style={styles.buttonGradient}
              >
                <Text style={styles.buttonText}>
                  Find Jobs
                </Text>

                <Svg
                  width={22}
                  height={22}
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <Path
                    d="M5 12H19M12 5L19 12L12 19"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </LinearGradient>
            </Pressable>

            <Text style={styles.tagline}>
              BUILT FOR INCLUSION
            </Text>
          </Animated.View>
        </ScrollView>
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

  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },

  logo: {
    width: 180,
    height: 70,
    alignSelf: 'center',
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },

  illustration: {
    width: 250,
    height: 230,
    maxWidth: '100%',
  },

  message: {
    alignItems: 'center',
    gap: 12,
  },

  title: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '800',
    color: '#172B40',
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#172B40',
    textAlign: 'center',
  },

  description: {
    fontSize: 15,
    lineHeight: 24,
    color: '#64748B',
    textAlign: 'center',
    maxWidth: 300,
  },

  completedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: '#EAF7EE',
    borderRadius: 24,
    marginTop: 28,
  },

  smallCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#34A853',
    alignItems: 'center',
    justifyContent: 'center',
  },

  check: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  completedText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#238636',
  },

  footer: {
    gap: 18,
    paddingTop: 24,
  },

  button: {
    borderRadius: 16,
    overflow: 'hidden',
  },

  buttonGradient: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 16,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.85,
  },

  tagline: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 2,
    color: '#94A3B8',
    textAlign: 'center',
  },
});
