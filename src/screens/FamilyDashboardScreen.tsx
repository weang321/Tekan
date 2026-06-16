// FamilyDashboardScreen — Caregiver view to monitor dependents
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { formatTimeAgo, getRoleDisplayName } from '../utils/helpers';
import { User, UserRole } from '../types';

// Mock dependents data — in production: fetch from Firestore
const MOCK_DEPENDENTS = [
  {
    id: 'dep_1',
    name: 'Sarah Johnson',
    role: 'child' as UserRole,
    age: 10,
    status: 'safe' as const,
    lastLocation: 'Home',
    lastSeen: new Date().toISOString(),
    emergencyContacts: 3,
  },
  {
    id: 'dep_2',
    name: 'Grandma Rose',
    role: 'senior' as UserRole,
    age: 78,
    status: 'safe' as const,
    lastLocation: 'Sunrise Care Facility',
    lastSeen: new Date(Date.now() - 1800000).toISOString(),
    emergencyContacts: 4,
  },
];

export function FamilyDashboardScreen({ navigation }: any) {
  const { user } = useAuth();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Family Dashboard</Text>
          <Text style={styles.subtitle}>
            Monitor your dependents' safety status
          </Text>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{MOCK_DEPENDENTS.length}</Text>
            <Text style={styles.summaryLabel}>Dependents</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryNumber, { color: Colors.success }]}>
              {MOCK_DEPENDENTS.filter((d) => d.status === 'safe').length}
            </Text>
            <Text style={styles.summaryLabel}>Safe</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryNumber, { color: Colors.emergency }]}>
              {MOCK_DEPENDENTS.filter((d) => d.status === 'emergency').length}
            </Text>
            <Text style={styles.summaryLabel}>Emergency</Text>
          </View>
        </View>

        {/* Dependents List */}
        <Text style={styles.sectionTitle}>Dependents</Text>
        {MOCK_DEPENDENTS.map((dep) => (
          <TouchableOpacity
            key={dep.id}
            style={styles.depCard}
            activeOpacity={0.7}
            onPress={() =>
              navigation.navigate('LiveMap', { incidentId: dep.id })
            }
          >
            <View style={styles.depAvatar}>
              <Text style={styles.depAvatarText}>
                {dep.name.charAt(0)}
              </Text>
            </View>
            <View style={styles.depInfo}>
              <View style={styles.depNameRow}>
                <Text style={styles.depName}>{dep.name}</Text>
                <StatusBadge
                  status={dep.status === 'safe' ? 'resolved' : 'active'}
                  label={dep.status === 'safe' ? 'SAFE' : 'EMERGENCY'}
                  size="sm"
                />
              </View>
              <Text style={styles.depDetail}>
                {getRoleDisplayName(dep.role)} • Age {dep.age}
              </Text>
              <Text style={styles.depDetail}>
                📍 {dep.lastLocation} • Last seen {formatTimeAgo(dep.lastSeen)}
              </Text>
              <Text style={styles.depDetail}>
                📞 {dep.emergencyContacts} emergency contacts
              </Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Contacts')}
          >
            <Text style={styles.actionIcon}>📞</Text>
            <Text style={styles.actionLabel}>Manage Contacts</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('SafetyMap')}
          >
            <Text style={styles.actionIcon}>🗺️</Text>
            <Text style={styles.actionLabel}>Safety Map</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  scrollContent: { padding: Spacing.lg, paddingBottom: 100 },
  header: { marginBottom: Spacing.xl },
  title: { fontSize: FontSizes['2xl'], fontWeight: FontWeights.bold, color: Colors.textPrimary },
  subtitle: { fontSize: FontSizes.base, color: Colors.textSecondary, marginTop: Spacing.xs },
  summaryRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xl },
  summaryCard: {
    flex: 1, backgroundColor: Colors.card, borderRadius: BorderRadius.xl,
    padding: Spacing.lg, alignItems: 'center', ...Shadows.sm,
  },
  summaryNumber: { fontSize: FontSizes['3xl'], fontWeight: FontWeights.extrabold, color: Colors.primary },
  summaryLabel: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: Spacing.xs },
  sectionTitle: { fontSize: FontSizes.xl, fontWeight: FontWeights.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  depCard: {
    flexDirection: 'row', backgroundColor: Colors.card, borderRadius: BorderRadius.xl,
    padding: Spacing.lg, marginBottom: Spacing.md, ...Shadows.sm,
  },
  depAvatar: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
  },
  depAvatarText: { color: Colors.white, fontSize: FontSizes['2xl'], fontWeight: FontWeights.bold },
  depInfo: { flex: 1 },
  depNameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  depName: { fontSize: FontSizes.lg, fontWeight: FontWeights.bold, color: Colors.textPrimary },
  depDetail: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: 2 },
  actionsRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xl },
  actionCard: {
    flex: 1, backgroundColor: Colors.card, borderRadius: BorderRadius.xl,
    padding: Spacing.xl, alignItems: 'center', ...Shadows.sm,
  },
  actionIcon: { fontSize: 32, marginBottom: Spacing.sm },
  actionLabel: { fontSize: FontSizes.sm, fontWeight: FontWeights.semibold, color: Colors.textPrimary },
});
