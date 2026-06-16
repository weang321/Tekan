// HomeScreen — Main emergency screen with the large red SOS button
// Always accessible, minimal UI, one-tap activation
import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useEmergency } from '../context/EmergencyContext';
import { EmergencyButton } from '../components/EmergencyButton';
import { StatusBadge } from '../components/StatusBadge';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows, Layout } from '../constants/theme';
import { formatTimeAgo, getRoleDisplayName } from '../utils/helpers';

export function HomeScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const { isActive, activeIncident, isCountingDown, startCountdown } = useEmergency();

  const handleEmergencyPress = () => {
    if (isActive) {
      navigation.navigate('ActiveEmergency', {
        incidentId: activeIncident?.id,
      });
    } else {
      startCountdown();
      navigation.navigate('Countdown', { incidentId: '' });
    }
  };

  // Role-specific quick actions
  const quickActions = getQuickActions(user?.role || 'senior');

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello,</Text>
            <Text style={styles.userName}>{user?.displayName || 'User'}</Text>
          </View>
          <View style={styles.headerRight}>
            <StatusBadge
              status={user?.role as any || 'info'}
              label={getRoleDisplayName(user?.role || 'senior')}
              size="md"
            />
            {isActive && (
              <StatusBadge status="active" size="sm" />
            )}
          </View>
        </View>

        {/* Active emergency banner */}
        {isActive && activeIncident && (
          <TouchableOpacity
            style={styles.activeBanner}
            onPress={() =>
              navigation.navigate('ActiveEmergency', {
                incidentId: activeIncident.id,
              })
            }
            activeOpacity={0.8}
          >
            <Text style={styles.activeBannerIcon}>🚨</Text>
            <View style={styles.activeBannerContent}>
              <Text style={styles.activeBannerTitle}>Active Emergency</Text>
              <Text style={styles.activeBannerSub}>
                Started {formatTimeAgo(activeIncident.startedAt)} •{' '}
                {activeIncident.status === 'responding'
                  ? 'Help is on the way'
                  : 'Awaiting response'}
              </Text>
            </View>
            <Text style={styles.activeBannerArrow}>→</Text>
          </TouchableOpacity>
        )}

        {/* EMERGENCY BUTTON — The core of the app */}
        <View style={styles.emergencySection}>
          <Text style={styles.emergencyLabel}>EMERGENCY</Text>
          <EmergencyButton
            onPress={handleEmergencyPress}
            isActive={isActive}
            size={Layout.emergencyButtonSize}
          />
          <Text style={styles.emergencyHint}>
            One tap to alert contacts and share your location
          </Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={styles.actionCard}
                onPress={() => navigation.navigate(action.screen)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={action.label}
              >
                <Text style={styles.actionIcon}>{action.icon}</Text>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Activity (if any incidents) */}
        <View style={styles.recentSection}>
          <TouchableOpacity
            onPress={() => navigation.navigate('IncidentHistory')}
            style={styles.sectionHeaderRow}
          >
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <Text style={styles.seeAll}>See all →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.emptyState}
            onPress={() => navigation.navigate('IncidentHistory')}
          >
            <Text style={styles.emptyIcon}>✅</Text>
            <Text style={styles.emptyText}>No recent emergencies</Text>
            <Text style={styles.emptySubtext}>You're safe. That's good.</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Quick Actions by Role ────────────────────────────────────────────────────

function getQuickActions(role: string) {
  const common = [
    { icon: '📞', label: 'Contacts', screen: 'Contacts' },
    { icon: '🗺️', label: 'Safety Map', screen: 'SafetyMap' },
  ];

  const roleActions: Record<string, typeof common> = {
    child: [
      ...common,
      { icon: '📋', label: 'History', screen: 'IncidentHistory' },
    ],
    senior: [
      ...common,
      { icon: '📋', label: 'History', screen: 'IncidentHistory' },
    ],
    veteran: [
      ...common,
      { icon: '🎖️', label: 'Veteran Support', screen: 'VeteranSupport' },
    ],
    caregiver: [
      ...common,
      { icon: '👨‍👩‍👧', label: 'Family', screen: 'FamilyDashboard' },
    ],
    volunteer: [
      ...common,
      { icon: '🚨', label: 'Respond', screen: 'ResponderDashboard' },
    ],
    admin: [
      { icon: '📊', label: 'Dashboard', screen: 'AdminDashboard' },
      { icon: '🗺️', label: 'Safety Map', screen: 'SafetyMap' },
      { icon: '📋', label: 'Incidents', screen: 'IncidentHistory' },
    ],
  };

  return roleActions[role] || roleActions.senior;
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xl,
    paddingTop: Spacing.sm,
  },
  greeting: {
    fontSize: FontSizes.lg,
    color: Colors.textSecondary,
  },
  userName: {
    fontSize: FontSizes['2xl'],
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
  },
  headerRight: {
    alignItems: 'flex-end',
    gap: Spacing.xs,
  },
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dangerLight,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    borderWidth: 2,
    borderColor: Colors.emergency,
  },
  activeBannerIcon: {
    fontSize: 32,
    marginRight: Spacing.md,
  },
  activeBannerContent: {
    flex: 1,
  },
  activeBannerTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.emergency,
  },
  activeBannerSub: {
    fontSize: FontSizes.sm,
    color: Colors.emergencyDark,
    marginTop: 2,
  },
  activeBannerArrow: {
    fontSize: FontSizes.xl,
    color: Colors.emergency,
  },
  emergencySection: {
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
  },
  emergencyLabel: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.bold,
    color: Colors.emergency,
    letterSpacing: 3,
    marginBottom: Spacing.md,
  },
  emergencyHint: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing['2xl'],
  },
  quickActions: {
    marginBottom: Spacing['2xl'],
  },
  sectionTitle: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  seeAll: {
    fontSize: FontSizes.base,
    color: Colors.textLink,
    fontWeight: FontWeights.medium,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  actionCard: {
    flex: 1,
    minWidth: (Layout.screenWidth - Spacing.lg * 2 - Spacing.md * 2) / 3,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    ...Shadows.sm,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  actionLabel: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  recentSection: {
    marginBottom: Spacing.xl,
  },
  emptyState: {
    backgroundColor: Colors.gray50,
    borderRadius: BorderRadius.xl,
    padding: Spacing['3xl'],
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: Spacing.md,
  },
  emptyText: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: Colors.textPrimary,
  },
  emptySubtext: {
    fontSize: FontSizes.base,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
});
