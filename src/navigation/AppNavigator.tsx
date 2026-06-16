// App Navigation — Root stack + Tab navigator for authenticated users
// Emergency button available from all main tabs
import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useEmergency } from '../context/EmergencyContext';
import { RootStackParamList, MainTabParamList } from '../types';
import { Colors, FontSizes, Spacing } from '../constants/theme';

// Screens
import { SplashScreen } from '../screens/SplashScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { SignUpScreen } from '../screens/SignUpScreen';
import { RoleSelectionScreen } from '../screens/RoleSelectionScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { CountdownScreen } from '../screens/CountdownScreen';
import { ActiveEmergencyScreen } from '../screens/ActiveEmergencyScreen';
import { LiveLocationMapScreen } from '../screens/LiveLocationMapScreen';
import { EmergencyContactsScreen } from '../screens/EmergencyContactsScreen';
import { FamilyDashboardScreen } from '../screens/FamilyDashboardScreen';
import { SafetyMapScreen } from '../screens/SafetyMapScreen';
import { IncidentHistoryScreen } from '../screens/IncidentHistoryScreen';
import { ProfileSettingsScreen } from '../screens/ProfileSettingsScreen';
import { VeteranSupportScreen } from '../screens/VeteranSupportScreen';
import { VolunteerResponderScreen } from '../screens/VolunteerResponderScreen';
import { AdminDashboardScreen } from '../screens/AdminDashboardScreen';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// ─── Tab Icon Component ───────────────────────────────────────────────────────

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Home: focused ? '🏠' : '🏡',
    SafetyMap: focused ? '🗺️' : '🌍',
    FamilyDashboard: focused ? '👨‍👩‍👧' : '👪',
    Contacts: focused ? '📞' : '📱',
    Profile: focused ? '⚙️' : '👤',
  };
  return <Text style={{ fontSize: 22 }}>{icons[name] || '📌'}</Text>;
}

// ─── Floating Emergency Button (always visible in tabs) ──────────────────────

function FloatingEmergencyButton({ navigation }: { navigation: any }) {
  const { isActive, startCountdown } = useEmergency();

  return (
    <TouchableOpacity
      onPress={() => {
        if (isActive) {
          navigation.navigate('ActiveEmergency');
        } else {
          startCountdown();
          navigation.navigate('Countdown', { incidentId: '' });
        }
      }}
      style={[
        styles.fabButton,
        isActive && styles.fabButtonActive,
      ]}
      accessibilityRole="button"
      accessibilityLabel="Emergency button"
    >
      <Text style={styles.fabText}>{isActive ? '🚨' : 'SOS'}</Text>
    </TouchableOpacity>
  );
}

// ─── Main Tab Navigator ───────────────────────────────────────────────────────

function MainTabNavigator() {
  const { user } = useAuth();

  // Build tab list based on role
  const showFamilyDashboard =
    user?.role === 'caregiver' || user?.role === 'admin';
  const showResponder = user?.role === 'volunteer';
  const showAdmin = user?.role === 'admin';

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
          tabBarActiveTintColor: Colors.emergency,
          tabBarInactiveTintColor: Colors.gray500,
          tabBarStyle: {
            height: 70,
            paddingBottom: 12,
            paddingTop: 8,
            borderTopWidth: 1,
            borderTopColor: Colors.gray200,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
          headerStyle: {
            backgroundColor: Colors.primary,
            elevation: 0,
            shadowOpacity: 0,
          },
          headerTintColor: Colors.white,
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: FontSizes.xl,
          },
        })}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Tekan' }}
        />
        <Tab.Screen
          name="SafetyMap"
          component={SafetyMapScreen}
          options={{ title: 'Safety Map' }}
        />
        {showFamilyDashboard && (
          <Tab.Screen
            name="FamilyDashboard"
            component={FamilyDashboardScreen}
            options={{ title: 'Family' }}
          />
        )}
        {showResponder && (
          <Tab.Screen
            name="Home"
            component={VolunteerResponderScreen}
            options={{ title: 'Respond' }}
          />
        )}
        <Tab.Screen
          name="Contacts"
          component={EmergencyContactsScreen}
          options={{ title: 'Contacts' }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileSettingsScreen}
          options={{ title: 'Profile' }}
        />
      </Tab.Navigator>
    </View>
  );
}

// ─── Root Navigator ───────────────────────────────────────────────────────────

export function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  const navTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: Colors.emergency,
      background: Colors.background,
      card: Colors.card,
      text: Colors.textPrimary,
      border: Colors.gray200,
      notification: Colors.emergency,
    },
  };

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          gestureEnabled: true,
          cardStyle: { backgroundColor: Colors.background },
        }}
      >
        {!isAuthenticated ? (
          // Auth screens
          <>
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
            <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
          </>
        ) : (
          // Authenticated screens
          <>
            <Stack.Screen name="MainTabs" component={MainTabNavigator} />
            <Stack.Screen
              name="Countdown"
              component={CountdownScreen}
              options={{
                presentation: 'fullScreenModal',
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="ActiveEmergency"
              component={ActiveEmergencyScreen}
              options={{
                presentation: 'fullScreenModal',
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="LiveMap"
              component={LiveLocationMapScreen}
              options={{ headerShown: true, title: 'Live Location' }}
            />
            <Stack.Screen
              name="IncidentHistory"
              component={IncidentHistoryScreen}
              options={{ headerShown: true, title: 'Incident History' }}
            />
            <Stack.Screen
              name="VeteranSupport"
              component={VeteranSupportScreen}
              options={{ headerShown: true, title: 'Veteran Support' }}
            />
            <Stack.Screen
              name="ResponderDashboard"
              component={VolunteerResponderScreen}
              options={{ headerShown: true, title: 'Responder Dashboard' }}
            />
            <Stack.Screen
              name="AdminDashboard"
              component={AdminDashboardScreen}
              options={{ headerShown: true, title: 'Admin Dashboard' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  fabButton: {
    position: 'absolute',
    bottom: 85,
    right: Spacing.lg,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.emergency,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: Colors.emergency,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    zIndex: 999,
  },
  fabButtonActive: {
    backgroundColor: Colors.emergencyDark,
  },
  fabText: {
    color: Colors.white,
    fontSize: FontSizes.lg,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
