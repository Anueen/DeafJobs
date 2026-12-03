
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Linking,
  Alert,
  Platform,
} from 'react-native';

import Animated, {
  FadeIn,
  FadeInUp,
  LinearTransition,
  ReduceMotion,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  useReducedMotion,
} from 'react-native-reanimated';

import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Circle, Rect } from 'react-native-svg';

// ─────────────────────────────────────────────
// Brand colors
// ─────────────────────────────────────────────

const COLORS = {
  primary: '#0A66C2',
  primaryDark: '#0755A6',
  secondary: '#34A853',
  greenDark: '#1E7E34',
  white: '#FFFFFF',
  text: '#172B40',
  muted: '#64748B',
  border: '#DCE5EF',
  background: '#F8FBFF',
  lightBlue: '#EDF5FF',
  lightGreen: '#E6F7EA',
};

// ─────────────────────────────────────────────
// Support configuration
// ─────────────────────────────────────────────

const SUPPORT_PHONE = '8847408708';
const SUPPORT_WHATSAPP = '918847408708';
const SUPPORT_EMAIL = 'deafinjobs@gmail.com';

// Add your official ISL video URL when ready.
const ISL_VIDEO_URL: string = '';

// ─────────────────────────────────────────────
// SVG icons
// ─────────────────────────────────────────────

type IconName =
  | 'back'
  | 'arrow'
  | 'whatsapp'
  | 'email'
  | 'video'
  | 'sms'
  | 'clock'
  | 'help'
  | 'plus'
  | 'minus';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

function Icon({
  name,
  size = 24,
  color = COLORS.primary,
}: IconProps) {
  const common = {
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
          {...common}
        />
      )}

      {name === 'arrow' && (
        <Path d="M9 6L15 12L9 18" {...common} />
      )}

      {name === 'whatsapp' && (
        <>
          <Path
            d="M12 2A10 10 0 0 0 3.4 17.1L2 22L7.1 20.7A10 10 0 1 0 12 2Z"
            {...common}
          />
          <Path
            d="M8.5 9.5C8.5 12.5 11.5 15.5 14.5 15.5L16 14L14 12.5L13 13.5C11.5 13 11 12.5 10.5 11L11.5 10L10 8Z"
            fill={color}
          />
        </>
      )}

      {name === 'email' && (
        <>
          <Rect
            x={3}
            y={5}
            width={18}
            height={14}
            rx={3}
            {...common}
          />
          <Path
            d="M3 8L12 14L21 8"
            {...common}
          />
        </>
      )}

      {name === 'video' && (
        <>
          <Rect
            x={2}
            y={5}
            width={14}
            height={14}
            rx={3}
            {...common}
          />
          <Path
            d="M16 10L22 7V17L16 14Z"
            {...common}
          />
        </>
      )}

      {name === 'sms' && (
        <>
          <Path
            d="M21 15A2 2 0 0 1 19 17H7L3 21V5A2 2 0 0 1 5 3H19A2 2 0 0 1 21 5Z"
            {...common}
          />
          <Path
            d="M7 8H17M7 12H14"
            {...common}
          />
        </>
      )}

      {name === 'clock' && (
        <>
          <Circle cx={12} cy={12} r={9} {...common} />
          <Path d="M12 7V12L15 14" {...common} />
        </>
      )}

      {name === 'help' && (
        <>
          <Circle cx={12} cy={12} r={9.5} {...common} />
          <Path
            d="M9 9A3 3 0 1 1 13 11.8Q12 12.5 12 14"
            {...common}
          />
          <Circle cx={12} cy={17} r={1} fill={color} />
        </>
      )}

      {name === 'plus' && (
        <Path d="M5 12H19M12 5V19" {...common} />
      )}

      {name === 'minus' && (
        <Path d="M5 12H19" {...common} />
      )}
    </Svg>
  );
}

// ─────────────────────────────────────────────
// FAQ data
// ─────────────────────────────────────────────

const FAQS = [
  {
    q: 'Is DeafJobs.in free to use?',
    a: 'Yes! DeafJobs.in is 100% free for Deaf and Hard of Hearing job seekers. Never pay money to anyone for a job.',
  },
  {
    q: 'Can I get help in Indian Sign Language (ISL)?',
    a: `Yes! Message us on WhatsApp at ${SUPPORT_PHONE} and request an ISL video call with our support team.`,
  },
  {
    q: 'How do I create a new account?',
    a: 'Go back to the Welcome screen, tap "Create Account", and enter your registration details.',
  },
  {
    q: 'I forgot my password. What should I do?',
    a: 'Contact us through WhatsApp or email for password reset assistance. Never share your password or OTP with anyone.',
  },
];

// ─────────────────────────────────────────────
// Reusable animated contact card
// ─────────────────────────────────────────────

interface ContactCardProps {
  title: string;
  value: string;
  description: string;
  icon: IconName;
  onPress: () => void;
  green?: boolean;
}

function ContactCard({
  title,
  value,
  description,
  icon,
  onPress,
  green = false,
}: ContactCardProps) {
  const scale = useSharedValue(1);
  const reducedMotion = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const iconColor = green
    ? COLORS.greenDark
    : COLORS.primary;

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${value}`}
        accessibilityHint={description}
        onPress={onPress}
        onPressIn={() => {
          if (!reducedMotion) {
            scale.value = withSpring(0.98, {
              damping: 18,
              stiffness: 250,
            });
          }
        }}
        onPressOut={() => {
          scale.value = withSpring(1, {
            damping: 18,
            stiffness: 250,
            reduceMotion: ReduceMotion.System,
          });
        }}
        style={({ pressed }) => [
          styles.contactCard,
          green && styles.whatsappCard,
          pressed && styles.pressed,
        ]}
      >
        <View
          style={[
            styles.iconBox,
            {
              backgroundColor: green
                ? COLORS.lightGreen
                : COLORS.lightBlue,
            },
          ]}
        >
          <Icon
            name={icon}
            size={27}
            color={iconColor}
          />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>
            {title}
          </Text>

          <Text
            style={[
              styles.cardValue,
              { color: iconColor },
            ]}
          >
            {value}
          </Text>

          <Text style={styles.cardDescription}>
            {description}
          </Text>
        </View>

        <Icon
          name="arrow"
          size={18}
          color={iconColor}
        />
      </Pressable>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
// FAQ accordion
// ─────────────────────────────────────────────

interface FaqItemProps {
  question: string;
  answer: string;
  expanded: boolean;
  onPress: () => void;
}

function FaqItem({
  question,
  answer,
  expanded,
  onPress,
}: FaqItemProps) {
  return (
    <Animated.View
      layout={LinearTransition
        .duration(250)
        .reduceMotion(ReduceMotion.System)}
      style={[
        styles.faqCard,
        expanded && styles.faqCardActive,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={question}
        accessibilityState={{ expanded }}
        onPress={onPress}
        style={styles.faqHeader}
      >
        <Text style={styles.faqQuestion}>
          {question}
        </Text>

        <View style={styles.faqIcon}>
          <Icon
            name={expanded ? 'minus' : 'plus'}
            size={18}
          />
        </View>
      </Pressable>

      {expanded && (
        <Animated.View
          entering={FadeIn
            .duration(220)
            .reduceMotion(ReduceMotion.System)}
          style={styles.faqAnswerContainer}
        >
          <Text style={styles.faqAnswer}>
            {answer}
          </Text>
        </Animated.View>
      )}
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
// Help screen
// ─────────────────────────────────────────────

interface HelpScreenProps {
  onBack: () => void;
}

export default function HelpScreen({
  onBack,
}: HelpScreenProps) {
  const [openFaqIndex, setOpenFaqIndex] =
    useState<number | null>(0);

  const openLink = async (
    url: string,
    errorTitle: string,
    errorMessage: string
  ) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(errorTitle, errorMessage);
    }
  };

  // WhatsApp support
  const handleWhatsApp = () => {
    const message = encodeURIComponent(
      'Hello DeafJobs.in Team! I need help.'
    );

    void openLink(
      `https://wa.me/${SUPPORT_WHATSAPP}?text=${message}`,
      'Unable to open WhatsApp',
      `Please message us at +91 ${SUPPORT_PHONE}.`
    );
  };

  // Email support
  const handleEmail = () => {
    const subject = encodeURIComponent(
      'Help Request - DeafJobs.in'
    );

    const body = encodeURIComponent(
      'Hello DeafJobs Support Team,\n\nI need help with:\n'
    );

    void openLink(
      `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`,
      'Unable to open email',
      `Please email us at ${SUPPORT_EMAIL}.`
    );
  };

  // SMS support
  const handleSMS = () => {
    const body = encodeURIComponent(
      'Hello DeafJobs Team, I need help.'
    );

    const separator =
      Platform.OS === 'ios' ? '&' : '?';

    void openLink(
      `sms:+91${SUPPORT_PHONE}${separator}body=${body}`,
      'Unable to open SMS',
      `Please send an SMS to +91 ${SUPPORT_PHONE}.`
    );
  };

  // ISL video guide
  const handleVideoGuide = () => {
    if (!ISL_VIDEO_URL) {
      Alert.alert(
        'ISL Video Guide',
        'Our Indian Sign Language tutorial is coming soon. You can request ISL support through WhatsApp.',
        [
          {
            text: 'Close',
            style: 'cancel',
          },
          {
            text: 'WhatsApp',
            onPress: handleWhatsApp,
          },
        ]
      );

      return;
    }

    void openLink(
      ISL_VIDEO_URL,
      'Unable to open video',
      'Please try again later or contact our support team.'
    );
  };

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(current =>
      current === index ? null : index
    );
  };

  return (
    <SafeAreaView style={styles.container}>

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

      {/* Header */}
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
          <Icon
            name="back"
            color={COLORS.text}
          />
        </Pressable>

        <Text
          accessibilityRole="header"
          style={styles.headerTitle}
        >
          Help & Support
        </Text>

        <View style={styles.headerIcon}>
          <Icon name="help" size={23} />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.content}>

          {/* Support banner */}
          <Animated.View
            entering={FadeInUp
              .duration(500)
              .reduceMotion(ReduceMotion.System)}
          >
            <LinearGradient
              colors={[
                COLORS.primary,
                COLORS.primaryDark,
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.banner}
            >
              {/* Decorative circles */}
              <View style={styles.bannerCircleOne} />
              <View style={styles.bannerCircleTwo} />

              <View style={styles.bannerIcon}>
                <Icon
                  name="sms"
                  size={28}
                  color={COLORS.white}
                />
              </View>

              <Text style={styles.bannerTitle}>
                We're here for you.
              </Text>

              <Text style={styles.bannerSubtitle}>
                Deaf-friendly support in your preferred way.
                Chat, ISL video support, SMS or email.
              </Text>

              <View style={styles.hoursContainer}>
                <Icon
                  name="clock"
                  size={16}
                  color={COLORS.white}
                />

                <Text style={styles.hoursText}>
                  Mon – Sat · 10 AM – 6 PM IST
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Contact support */}
          <Animated.View
            entering={FadeInUp
              .delay(100)
              .duration(500)
              .reduceMotion(ReduceMotion.System)}
            style={styles.section}
          >
            <Text
              accessibilityRole="header"
              style={styles.sectionTitle}
            >
              Contact support
            </Text>

            <Text style={styles.sectionSubtitle}>
              Choose how you want to contact us.
            </Text>

            <View style={styles.contactList}>
              <ContactCard
                title="WhatsApp & ISL"
                value={`+91 ${SUPPORT_PHONE}`}
                description="Chat or request an ISL video call"
                icon="whatsapp"
                onPress={handleWhatsApp}
                green
              />

              <ContactCard
                title="Email support"
                value={SUPPORT_EMAIL}
                description="Send us your questions"
                icon="email"
                onPress={handleEmail}
              />
            </View>

            {/* Additional support options */}
            <View style={styles.smallCardRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  ISL_VIDEO_URL
                    ? 'Watch ISL video guide'
                    : 'ISL video guide, coming soon'
                }
                onPress={handleVideoGuide}
                style={({ pressed }) => [
                  styles.smallCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.smallIconBox}>
                  <Icon name="video" size={25} />
                </View>

                <Text style={styles.smallCardTitle}>
                  ISL Guide
                </Text>

                <Text style={styles.smallCardSubtitle}>
                  {ISL_VIDEO_URL
                    ? 'Watch tutorial'
                    : 'Coming soon'}
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Send text SMS"
                onPress={handleSMS}
                style={({ pressed }) => [
                  styles.smallCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.smallIconBox}>
                  <Icon name="sms" size={25} />
                </View>

                <Text style={styles.smallCardTitle}>
                  Send SMS
                </Text>

                <Text style={styles.smallCardSubtitle}>
                  Text support
                </Text>
              </Pressable>
            </View>
          </Animated.View>

          {/* FAQ section */}
          <Animated.View
            entering={FadeInUp
              .delay(200)
              .duration(500)
              .reduceMotion(ReduceMotion.System)}
            style={styles.section}
          >
            <Text
              accessibilityRole="header"
              style={styles.sectionTitle}
            >
              Common questions
            </Text>

            <Text style={styles.sectionSubtitle}>
              Quick answers to help you get started.
            </Text>

            <View style={styles.faqList}>
              {FAQS.map((item, index) => (
                <FaqItem
                  key={item.q}
                  question={item.q}
                  answer={item.a}
                  expanded={openFaqIndex === index}
                  onPress={() => toggleFaq(index)}
                />
              ))}
            </View>
          </Animated.View>

          {/* Safety notice */}
          <Animated.View
            entering={FadeInUp
              .delay(300)
              .duration(500)
              .reduceMotion(ReduceMotion.System)}
            style={styles.safetyCard}
          >
            <Icon
              name="help"
              color={COLORS.greenDark}
              size={22}
            />

            <View style={styles.cardContent}>
              <Text style={styles.safetyTitle}>
                Stay safe
              </Text>

              <Text style={styles.safetyText}>
                Never share your password or OTP.
                Never pay anyone to get a job.
              </Text>
            </View>
          </Animated.View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerBrand}>
              <Text style={{ color: COLORS.primary }}>
                Deaf
              </Text>
              <Text style={{ color: COLORS.secondary }}>
                Jobs.in
              </Text>
            </Text>

            <Text style={styles.footerText}>
              BUILT FOR INCLUSION
            </Text>
          </View>
        </View>
      </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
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

  headerTitle: {
    flex: 1,
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginHorizontal: 10,
  },

  headerIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
    alignItems: 'center',
  },

  content: {
    width: '100%',
    maxWidth: 600,
  },

  banner: {
    borderRadius: 22,
    padding: 22,
    overflow: 'hidden',
  },

  bannerCircleOne: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.07)',
    top: -60,
    right: -45,
  },

  bannerCircleTwo: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: -40,
    right: 30,
  },

  bannerIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  bannerTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.5,
  },

  bannerSubtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: '#E0EDFF',
    marginTop: 8,
  },

  hoursContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 18,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },

  hoursText: {
    flexShrink: 1,
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.white,
  },

  section: {
    marginTop: 28,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
  },

  sectionSubtitle: {
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 20,
    marginTop: 5,
  },

  contactList: {
    gap: 12,
    marginTop: 16,
  },

  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
    gap: 12,
    minHeight: 100,
  },

  whatsappCard: {
    backgroundColor: '#F3FBF5',
    borderColor: '#C4E6CE',
  },

  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardContent: {
    flex: 1,
    minWidth: 0,
  },

  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },

  cardValue: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },

  cardDescription: {
    fontSize: 12,
    color: COLORS.muted,
    lineHeight: 18,
    marginTop: 4,
  },

  pressed: {
    opacity: 0.8,
  },

  smallCardRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },

  smallCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
  },

  smallIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  smallCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },

  smallCardSubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 5,
    textAlign: 'center',
  },

  faqList: {
    gap: 10,
    marginTop: 16,
  },

  faqCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },

  faqCardActive: {
    borderColor: '#B9D7F5',
    backgroundColor: '#F8FBFF',
  },

  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    minHeight: 60,
  },

  faqQuestion: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    lineHeight: 21,
  },

  faqIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },

  faqAnswerContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },

  faqAnswer: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 22,
  },

  safetyCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F0FAF3',
    borderWidth: 1,
    borderColor: '#C4E6CE',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    marginTop: 24,
  },

  safetyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.greenDark,
  },

  safetyText: {
    fontSize: 12,
    color: '#345849',
    lineHeight: 19,
    marginTop: 5,
  },

  footer: {
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 10,
  },

  footerBrand: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  footerText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: COLORS.muted,
    marginTop: 8,
    textAlign: 'center',
  },
});
