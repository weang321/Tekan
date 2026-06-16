// RoleSelectionScreen — Choose user role during registration
// Large, accessible role cards with clear descriptions
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../constants/theme';

const ROLES: {
  role: UserRole;
  icon: string;
  title: string;
  description: string;
  color: string;
}[] = [
  {
    role: 'child',
    icon: '🧒',
    title: 'Child',
    description: 'For children who need quick access to emergency help',
    color: Colors.roleChild,
  },
  {
    role: 'senior',
    icon: '👴',
    title: 'Senior',
    description: 'For seniors and vulnerable individuals who need assistance',
    color: Colors.roleSenior,
  },
  {
    role: 'veteran',
    icon: '🎖️',
    title: 'Veteran',
    description: 'For veterans with access to specialized support resources',
    color: Colors.roleVeteran,
  },
  {
    role: 'caregiver',
    icon: '💙',
    title: 'Caregiver',
    description: 'Monitor and manage safety for dependents (children, seniors)',
    color: Colors.roleCaregiver,
  },
  {
    role: 'volunteer',
    icon: '🤝',
    title: 'Volunteer Responder',
    description: 'Help nearby people in emergencies as a community responder',
    color: Colors.roleVolunteer,
  },
  {
    role: 'admin',
    icon: '🛡️',
    title: 'Administrator',
    description: 'Manage the system, view incidents, and oversee operations',
    color: Colors.roleAdmin,
  },
];

export function RoleSelectionScreen({ navigation, route }: any) {
  const { signUp } = useAuth();
  const params = route.params || {};

  const handleSelectRole = async (role: UserRole) => {
    // If coming from sign-up flow, complete registration
    if (params.email && params.password && params.displayName && params.phone) {
      const result = await signUp(
        params.email,
        params.password,
        params.displayName,
        role,
        params.phone
      );
      if (!result.success) {
        Alert.alert('Error', result.error || 'Failed to create account');
      }
      return;
    }

    // If already logged in and changing role
    navigation.goBack();
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Who are you?</Text>
        <Text style={styles.subtitle}>
          Select your role so we can customize your experience
        </Text>
      </View>

      {/* Role Cards */}
      <View style={styles.roleGrid}>
        {ROLES.map((item) => (
          <TouchableOpacity
            key={item.role}
            style={[styles.roleCard, { borderLeftColor: item.color }]}
            onPress={() => handleSelectRole(item.role)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={`Select ${item.title} role`}
            accessibilityHint={item.description}
          >
            <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
              <Text style={styles.roleIcon}>{item.icon}</Text>
            </View>
            <View style={styles.roleInfo}>
              <Text style={styles.roleTitle}>{item.title}</Text>
              <Text style={styles.roleDescription}>{item.description}</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Back button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.xl,
    paddingTop: 60,
    paddingBottom: Spacing['3xl'],
  },
  header: {
    marginBottom: Spacing['2xl'],
  },
  title: {
    fontSize: FontSizes['3xl'],
    fontWeight: FontWeights.extrabold,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: FontSizes.lg,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
  roleGrid: {
    gap: Spacing.md,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderLeftWidth: 5,
    ...Shadows.sm,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  roleIcon: {
    fontSize: 28,
  },
  roleInfo: {
    flex: 1,
  },
  roleTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  roleDescription: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  arrow: {
    fontSize: FontSizes.xl,
    color: Colors.textMuted,
    marginLeft: Spacing.md,
  },
  backButton: {
    marginTop: Spacing['2xl'],
    padding: Spacing.md,
    alignItems: 'center',
  },
  backText: {
    color: Colors.textLink,
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.medium,
  },
});
