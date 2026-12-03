
import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';

// Authentication screens
import SplashScreen from '../screens/SplashScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import HelpScreen from '../screens/HelpScreen';

// Registration screens
import NameScreen from '../screens/register/NameScreen';
import type { NameData } from '../screens/register/NameScreen';
import PhoneNumberScreen from '../screens/register/PhoneNumberScreen';
import EmailScreen from '../screens/register/EmailScreen';
import PasswordScreen from '../screens/register/PasswordScreen';

// Onboarding screens
import ProfileIntroScreen from '../screens/onboarding/ProfileIntroScreen';
import EducationScreen from '../screens/onboarding/EducationScreen';
import SkillsScreen from '../screens/onboarding/SkillsScreen';
import WorkExperienceScreen from '../screens/onboarding/WorkExperienceScreen';
import JobPreferencesScreen from '../screens/onboarding/JobPreferencesScreen';
import PreferredLocationsScreen from '../screens/onboarding/PreferredLocationsScreen';
import CommunicationScreen from '../screens/onboarding/CommunicationScreen';

import ProfileCompleteScreen from '../screens/onboarding/ProfileCompleteScreen';
// API services
import {
  registerCandidate,
  loginCandidate,
} from '../services/authService';

import { getDashboard } from '../services/candidateService';

import {
  getOnboardingProgress,
  startOnboarding,
} from '../services/onboardingService';

const TOKEN_KEY = 'deafjobs_auth_token';

export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  PhoneNumber: undefined;
  Email: undefined;
  Password: undefined;
  AccountCreated: undefined;
  JobPreferences: undefined;
  Help: undefined;
  Communication: undefined;
  WorkExperience: undefined;
  ProfileIntro: undefined;
  Education: undefined;
  Skills: undefined;
  Dashboard: undefined;
  PreferredLocations: undefined;
  ProfileComplete: undefined;
};

const Stack =
  createNativeStackNavigator<RootStackParamList>();

interface RegistrationData extends NameData {
  phone: string;
  email: string;
}

interface Session {
  token: string;
  firstName: string;
  lastName: string;
}

const INITIAL_REGISTRATION: RegistrationData = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
};

export default function AppNavigator() {
  const [registrationData, setRegistrationData] =
    useState<RegistrationData>(INITIAL_REGISTRATION);

  const [session, setSession] =
    useState<Session | null>(null);

  const [starting, setStarting] = useState(false);

  const resetRegistration = () => {
    setRegistrationData({ ...INITIAL_REGISTRATION });
  };

  // Determine where the candidate should continue.
  const loadSession = async (
    token: string
  ): Promise<keyof RootStackParamList> => {
    const [dashboard, onboarding] = await Promise.all([
      getDashboard(token),
      getOnboardingProgress(token),
    ]);

    const progress = onboarding.progress;

    let destination: keyof RootStackParamList;

    if (progress.completed_at) {
      destination = 'Dashboard';

    } else if (!progress.started_at) {
      destination = 'ProfileIntro';

    } else if (progress.current_step === 1) {
      destination = 'Education';

    } else if (progress.current_step === 2) {
      destination = 'Skills';

    } else if (progress.current_step === 3) {
      destination = 'WorkExperience';

    } else if (progress.current_step === 4) {
      destination = 'JobPreferences';

    } else if (progress.current_step === 5) {
      destination = 'PreferredLocations';

    } else if (progress.current_step === 6) {
      destination = 'Communication';

    } else {
      throw new Error(
        'Invalid onboarding progress.'
      );
    }

    await SecureStore.setItemAsync(TOKEN_KEY, token);

    setSession({
      token,
      firstName: dashboard.user.first_name,
      lastName: dashboard.user.last_name || '',
    });

    return destination;
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setSession(null);
    resetRegistration();
  };

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: {
            backgroundColor: '#FFFFFF',
          },
        }}
      >
        {/* Splash */}
        <Stack.Screen
          name="Splash"
          options={{
            animation: 'fade',
            gestureEnabled: false,
          }}
        >
          {({ navigation }) => (
            <SplashScreen
              onFinish={async () => {
                try {
                  const token =
                    await SecureStore.getItemAsync(
                      TOKEN_KEY
                    );

                  if (token) {
                    const destination =
                      await loadSession(token);

                    navigation.reset({
                      index: 0,
                      routes: [{ name: destination }],
                    });

                    return;
                  }
                } catch (error) {
                  console.warn(
                    'Session restoration failed:',
                    error
                  );
                }

                navigation.replace('Welcome');
              }}
            />
          )}
        </Stack.Screen>

        {/* Welcome */}
        <Stack.Screen
          name="Welcome"
          options={{
            animation: 'fade',
            gestureEnabled: false,
          }}
        >
          {({ navigation }) => (
            <WelcomeScreen
              onLoginPress={() =>
                navigation.navigate('Login')
              }
              onRegisterPress={() => {
                resetRegistration();
                navigation.navigate('Register');
              }}
              onHelpPress={() =>
                navigation.navigate('Help')
              }
            />
          )}
        </Stack.Screen>

        {/* Login */}
        <Stack.Screen name="Login">
          {({ navigation }) => (
            <LoginScreen
              onBack={() => navigation.goBack()}
              onLoginPress={async (
                identifier,
                password
              ) => {
                const email = identifier
                  .trim()
                  .toLowerCase();

                if (
                  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                    email
                  )
                ) {
                  throw new Error(
                    'Please use your registered email address.'
                  );
                }

                const result = await loginCandidate(
                  email,
                  password
                );

                if (!result.token) {
                  throw new Error(
                    'Authentication token was not received.'
                  );
                }

                const destination =
                  await loadSession(result.token);

                navigation.reset({
                  index: 0,
                  routes: [{ name: destination }],
                });
              }}
              onRegisterPress={() => {
                resetRegistration();
                navigation.navigate('Register');
              }}
              onForgotPasswordPress={() =>
                Alert.alert(
                  'Forgot Password',
                  'Password recovery is coming soon.'
                )
              }
              onHelpPress={() =>
                navigation.navigate('Help')
              }
            />
          )}
        </Stack.Screen>

        {/* Registration: Name */}
        <Stack.Screen name="Register">
          {({ navigation }) => (
            <NameScreen
              initialData={{
                firstName: registrationData.firstName,
                lastName: registrationData.lastName,
              }}
              onBack={() => navigation.goBack()}
              onNext={data => {
                setRegistrationData(previous => ({
                  ...previous,
                  ...data,
                }));

                navigation.navigate('PhoneNumber');
              }}
              onHelpPress={() =>
                navigation.navigate('Help')
              }
            />
          )}
        </Stack.Screen>

        {/* Registration: Phone */}
        <Stack.Screen name="PhoneNumber">
          {({ navigation }) => (
            <PhoneNumberScreen
              initialPhone={registrationData.phone}
              onBack={() => navigation.goBack()}
              onNext={phone => {
                setRegistrationData(previous => ({
                  ...previous,
                  phone,
                }));

                navigation.navigate('Email');
              }}
            />
          )}
        </Stack.Screen>

        {/* Registration: Email */}
        <Stack.Screen name="Email">
          {({ navigation }) => (
            <EmailScreen
              initialEmail={registrationData.email}
              onBack={() => navigation.goBack()}
              onNext={email => {
                setRegistrationData(previous => ({
                  ...previous,
                  email,
                }));

                navigation.navigate('Password');
              }}
            />
          )}
        </Stack.Screen>

        {/* Registration: Password */}
        <Stack.Screen
          name="Password"
          options={{ gestureEnabled: false }}
        >
          {({ navigation }) => (
            <PasswordScreen
              onBack={() => navigation.goBack()}
              onCreateAccount={async password => {
                const firstName =
                  registrationData.firstName.trim();

                const lastName =
                  registrationData.lastName.trim();

                const email = registrationData.email
                  .trim()
                  .toLowerCase();

                const phone =
                  registrationData.phone.trim();

                if (!firstName || !email || !phone) {
                  throw new Error(
                    'Registration details are incomplete.'
                  );
                }

                await registerCandidate({
                  first_name: firstName,
                  last_name: lastName,
                  email,
                  phone,
                  password,
                });

                navigation.reset({
                  index: 0,
                  routes: [
                    { name: 'AccountCreated' },
                  ],
                });
              }}
            />
          )}
        </Stack.Screen>

        {/* Account Created */}
        <Stack.Screen
          name="AccountCreated"
          options={{
            animation: 'fade',
            gestureEnabled: false,
          }}
        >
          {({ navigation }) => (
            <SafeAreaView style={styles.root}>
              <View style={styles.center}>
                <View style={styles.circle}>
                  <Text style={styles.check}>✓</Text>
                </View>

                <Text style={styles.title}>
                  Registration complete!
                </Text>

                <Text style={styles.subtitle}>
                  Welcome, {registrationData.firstName}!
                </Text>

                <Text style={styles.subtitle}>
                  Your DeafJobs account has been created
                  successfully.
                </Text>
              </View>

              <Pressable
                accessibilityRole="button"
                style={styles.button}
                onPress={() => {
                  resetRegistration();

                  navigation.reset({
                    index: 1,
                    routes: [
                      { name: 'Welcome' },
                      { name: 'Login' },
                    ],
                  });
                }}
              >
                <Text style={styles.buttonText}>
                  Continue to Login
                </Text>
              </Pressable>
            </SafeAreaView>
          )}
        </Stack.Screen>

        {/* Profile Introduction */}
        <Stack.Screen
          name="ProfileIntro"
          options={{
            animation: 'fade',
            gestureEnabled: false,
          }}
        >
          {({ navigation }) =>
            session ? (
              <ProfileIntroScreen
                firstName={session.firstName}
                lastName={session.lastName}
                onGetStarted={async () => {
                  if (starting) return;

                  setStarting(true);

                  try {
                    await startOnboarding(
                      session.token
                    );

                    navigation.reset({
                      index: 0,
                      routes: [{ name: 'Education' }],
                    });
                  } catch (error) {
                    Alert.alert(
                      'Unable to continue',
                      error instanceof Error
                        ? error.message
                        : 'Please try again.'
                    );
                  } finally {
                    setStarting(false);
                  }
                }}
              />
            ) : null
          }
        </Stack.Screen>

        {/* Step 1: Education */}
        <Stack.Screen
          name="Education"
          options={{ gestureEnabled: false }}
        >
          {({ navigation }) =>
            session ? (
              <EducationScreen
                token={session.token}
                onBack={() => {
                  navigation.replace('ProfileIntro');
                }}
                onNext={() => {
                  navigation.replace('Skills');
                }}
              />
            ) : null
          }
        </Stack.Screen>

        <Stack.Screen
          name="Skills"
          options={{ gestureEnabled: false }}
        >
          {({ navigation }) =>
            session ? (
              <SkillsScreen
                token={session.token}
                onNext={() => {
                  navigation.replace('WorkExperience');
                }}
              />
            ) : null
          }
        </Stack.Screen>

        <Stack.Screen
          name="WorkExperience"
          options={{ gestureEnabled: false }}
        >
          {({ navigation }) =>
            session ? (
              <WorkExperienceScreen
                token={session.token}
                onNext={() => {
                  navigation.replace('JobPreferences');
                }}
              />
            ) : null
          }
        </Stack.Screen>


        <Stack.Screen
          name="JobPreferences"
          options={{ gestureEnabled: false }}
        >
          {({ navigation }) =>
            session ? (
              <JobPreferencesScreen
                token={session.token}
                onNext={() => {
                  navigation.replace('PreferredLocations');
                }}
              />
            ) : null
          }
        </Stack.Screen>


        <Stack.Screen
          name="PreferredLocations"
          options={{ gestureEnabled: false }}
        >
          {({ navigation }) =>
            session ? (
              <PreferredLocationsScreen
                token={session.token}
                onNext={() => {
                  navigation.replace('Communication');
                }}
              />
            ) : null
          }
        </Stack.Screen>

        <Stack.Screen
          name="Communication"
          options={{ gestureEnabled: false }}
        >
          {({ navigation }) =>
            session ? (
              <CommunicationScreen
                token={session.token}
                onNext={() => {
                  navigation.reset({
                    index: 0,
                    routes: [
                      { name: 'ProfileComplete' },
                    ],
                  });
                }}
              />
            ) : null
          }
        </Stack.Screen>

        <Stack.Screen
          name="ProfileComplete"
          options={{
            animation: 'fade',
            gestureEnabled: false,
          }}
        >
          {({ navigation }) =>
            session ? (
              <ProfileCompleteScreen
                firstName={session.firstName}
                onFindJobs={() => {
                  navigation.reset({
                    index: 0,
                    routes: [
                      { name: 'Dashboard' },
                    ],
                  });
                }}
              />
            ) : null
          }
        </Stack.Screen>

        {/* Temporary Dashboard */}
        <Stack.Screen
          name="Dashboard"
          options={{
            animation: 'fade',
            gestureEnabled: false,
          }}
        >
          {({ navigation }) => (
            <SafeAreaView style={styles.root}>
              <View style={styles.center}>
                <Text style={styles.title}>
                  Welcome, {session?.firstName}!
                </Text>

                <Text style={styles.subtitle}>
                  Your DeafJobs profile is ready.
                </Text>
              </View>

              <Pressable
                accessibilityRole="button"
                style={styles.button}
                onPress={async () => {
                  try {
                    await logout();

                    navigation.reset({
                      index: 0,
                      routes: [{ name: 'Welcome' }],
                    });
                  } catch {
                    Alert.alert(
                      'Error',
                      'Unable to sign out.'
                    );
                  }
                }}
              >
                <Text style={styles.buttonText}>
                  Sign out
                </Text>
              </Pressable>
            </SafeAreaView>
          )}
        </Stack.Screen>

        {/* Help */}
        <Stack.Screen
          name="Help"
          options={{
            animation: 'slide_from_bottom',
          }}
        >
          {({ navigation }) => (
            <HelpScreen
              onBack={() => navigation.goBack()}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  circle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#EAF7EE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },

  check: {
    fontSize: 44,
    fontWeight: '700',
    color: '#34A853',
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#172B40',
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
  },

  stepLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0A66C2',
    letterSpacing: 1,
    marginBottom: 16,
  },

  button: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: '#0A66C2',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
