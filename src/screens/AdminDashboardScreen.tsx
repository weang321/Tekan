// AdminDashboardScreen — Incident management, analytics, user management
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { StatusBadge } from '../components/StatusBadge';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { formatDateTime, formatDuration } from '../utils/helpers';

// Mock admin data — in production: fetch from Firestore
const ADMIN_STATS = {
  totalIncidents: 234,
  activeIncidents: 3,
  resolvedToday: 12,
  avgResponseTime: 127, // seconds
  totalUsers: 1456,
  activeVolunteers: 89,
};

const RECENT_INCIDENTS = [
  { id: 'inc_201', userName: 'Maria Santos', role: 'senior', status: 'active', severity: 'high', time: '2 min ago', responders: 1, location: 'Cheras' },
  { id: 'inc_202', userName: 'Tom Lee', role: 'veteran', status: 'responding', severity: 'medium', time: '8 min ago', responders: 2, location: 'Ampang' },
  { id: 'inc_203', userName: 'Lisa Wong', role: 'child', status: 'resolved', severity: 'low', time: '23 min ago', responders: 3, location: 'Subang' },
  { id: 'inc_204', userName: 'Ahmad Razak', role: 'senior', status: 'resolved', severity: 'high', time: '1h ago', responders: 2, location: 'Petaling Jaya' },
  { id: 'inc_205', userName: 'Sarah Kim', role: 'senior', status: 'cancelled', severity: 'medium', time: '2h ago', responders: 0, location: 'KLCC' },
];

const TABS = ['Overview', 'Incidents', 'Users', 'Analytics'] as const;

export function AdminDashboardScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState<typeof TABS[number]>('Overview');

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {/* Tab bar */}
        <View style={styles.tabBar}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Overview Tab */}
        {activeTab === 'Overview' && (
          <>
            {/* Stats grid */}
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={[styles.statNumber, { color: Colors.emergency }]}>{ADMIN_STATS.activeIncidents}</Text>
                <Text style={styles.statLabel}>Active</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={[styles.statNumber, { color: Colors.success }]}>{ADMIN_STATS.resolvedToday}</Text>
                <Text style={styles.statLabel}>Resolved Today</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={[styles.statNumber, { color: Colors.warning }]}>{formatDuration(ADMIN_STATS.avgResponseTime)}</Text>
                <Text style={styles.statLabel}>Avg Response</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{ADMIN_STATS.totalIncidents}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
            </View>

            {/* User stats */}
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, styles.statCardWide]}>
                <Text style={styles.statNumber}>{ADMIN_STATS.totalUsers.toLocaleString()}</Text>
                <Text style={styles.statLabel}>Total Users</Text>
              </View>
              <View style={[styles.statCard, styles.statCardWide]}>
                <Text style={[styles.statNumber, { color: Colors.success }]}>{ADMIN_STATS.activeVolunteers}</Text>
                <Text style={styles.statLabel}>Active Volunteers</Text>
              </View>
            </View>

            {/* Recent incidents */}
            <Text style={styles.sectionTitle}>Recent Incidents</Text>
            {RECENT_INCIDENTS.map((inc) => (
              <TouchableOpacity
                key={inc.id}
                style={styles.incidentRow}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('LiveMap', { incidentId: inc.id })}
              >
                <View style={styles.incidentLeft}>
                  <StatusBadge
                    status={inc.status as any}
                    size="sm"
                  />
                  <View style={styles.incidentInfo}>
                    <Text style={styles.incidentUser}>{inc.userName}</Text>
                    <Text style={styles.incidentDetail}>
                      {inc.role} • {inc.location} • {inc.time}
                    </Text>
                  </View>
                </View>
                <View style={styles.incidentRight}>
                  <Text style={styles.incidentResponders}>🤝 {inc.responders}</Text>
                </View>
              </TouchableOpacity>
            ))}

            {/* Quick actions */}
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.actionsGrid}>
              <TouchableOpacity style={styles.actionCard}>
                <Text style={styles.actionIcon}>📊</Text>
                <Text style={styles.actionLabel}>Generate Report</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionCard}>
                <Text style={styles.actionIcon}>👥</Text>
                <Text style={styles.actionLabel}>Manage Users</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionCard}>
                <Text style={styles.actionIcon}>📋</Text>
                <Text style={styles.actionLabel}>Audit Logs</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionCard}>
                <Text style={styles.actionIcon}>⚙️</Text>
                <Text style={styles.actionLabel}>Settings</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Incidents Tab */}
        {activeTab === 'Incidents' && (
          <>
            <Text style={styles.sectionTitle}>All Incidents</Text>
            {RECENT_INCIDENTS.map((inc) => (
              <View key={inc.id} style={styles.incidentRow}>
                <View style={styles.incidentLeft}>
                  <StatusBadge status={inc.status as any} size="sm" />
                  <View style={styles.incidentInfo}>
                    <Text style={styles.incidentUser}>{inc.userName}</Text>
                    <Text style={styles.incidentDetail}>
                      {inc.id} • {inc.severity.toUpperCase()} • {inc.time}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </>
        )}

        {/* Users Tab */}
        {activeTab === 'Users' && (
          <>
            <Text style={styles.sectionTitle}>User Management</Text>
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>👥</Text>
              <Text style={styles.emptyText}>User management panel</Text>
              <Text style={styles.emptySub}>View, edit, and manage all platform users</Text>
            </View>
          </>
        )}

        {/* Analytics Tab */}
        {activeTab === 'Analytics' && (
          <>
            <Text style={styles.sectionTitle}>Response Analytics</Text>
            <View style={styles.analyticsCard}>
              <Text style={styles.analyticsTitle}>Response Time Distribution</Text>
              <View style={styles.barChart}>
                <View style={[styles.bar, { height: 30, backgroundColor: Colors.success }]}><Text style={styles.barLabel}>&lt;1m</Text></View>
                <View style={[styles.bar, { height: 60, backgroundColor: Colors.success }]}><Text style={styles.barLabel}>1-3m</Text></View>
                <View style={[styles.bar, { height: 80, backgroundColor: Colors.warning }]}><Text style={styles.barLabel}>3-5m</Text></View>
                <View style={[styles.bar, { height: 40, backgroundColor: Colors.warning }]}><Text style={styles.barLabel}>5-10m</Text></View>
                <View style={[styles.bar, { height: 20, backgroundColor: Colors.emergency }]}><Text style={styles.barLabel}>&gt;10m</Text></View>
              </View>
            </View>

            <View style={styles.analyticsCard}>
              <Text style={styles.analyticsTitle}>Incidents by Role</Text>
              <View style={styles.roleBreakdown}>
                <View style={styles.roleRow}><Text style={styles.roleName}>Seniors</Text><View style={[styles.roleBar, { width: '60%' }]} /><Text style={styles.roleCount}>60%</Text></View>
                <View style={styles.roleRow}><Text style={styles.roleName}>Children</Text><View style={[styles.roleBar, { width: '20%', backgroundColor: Colors.roleChild }]} /><Text style={styles.roleCount}>20%</Text></View>
                <View style={styles.roleRow}><Text style={styles.roleName}>Veterans</Text><View style={[styles.roleBar, { width: '15%', backgroundColor: Colors.roleVeteran }]} /><Text style={styles.roleCount}>15%</Text></View>
                <View style={styles.roleRow}><Text style={styles.roleName}>Other</Text><View style={[styles.roleBar, { width: '5%', backgroundColor: Colors.gray400 }]} /><Text style={styles.roleCount}>5%</Text></View>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  tabBar: { flexDirection: 'row', gap: Spacing.xs, marginBottom: Spacing.xl },
  tab: { flex: 1, paddingVertical: Spacing.sm, borderRadius: BorderRadius.lg, alignItems: 'center', backgroundColor: Colors.gray100 },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: FontSizes.sm, fontWeight: FontWeights.semibold, color: Colors.textSecondary },
  tabTextActive: { color: Colors.white },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginBottom: Spacing.xl },
  statCard: {
    flex: 1, minWidth: '40%', backgroundColor: Colors.card, borderRadius: BorderRadius.xl,
    padding: Spacing.lg, alignItems: 'center', ...Shadows.sm,
  },
  statCardWide: { minWidth: '45%' },
  statNumber: { fontSize: FontSizes['3xl'], fontWeight: FontWeights.extrabold, color: Colors.primary },
  statLabel: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: Spacing.xs },
  sectionTitle: { fontSize: FontSizes.xl, fontWeight: FontWeights.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  incidentRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.md,
    marginBottom: Spacing.sm, ...Shadows.sm,
  },
  incidentLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  incidentInfo: { marginLeft: Spacing.md, flex: 1 },
  incidentUser: { fontSize: FontSizes.base, fontWeight: FontWeights.bold, color: Colors.textPrimary },
  incidentDetail: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: 2 },
  incidentRight: {},
  incidentResponders: { fontSize: FontSizes.sm, color: Colors.textSecondary },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  actionCard: {
    flex: 1, minWidth: '40%', backgroundColor: Colors.card, borderRadius: BorderRadius.xl,
    padding: Spacing.xl, alignItems: 'center', ...Shadows.sm,
  },
  actionIcon: { fontSize: 32, marginBottom: Spacing.sm },
  actionLabel: { fontSize: FontSizes.sm, fontWeight: FontWeights.semibold, color: Colors.textPrimary },
  analyticsCard: { backgroundColor: Colors.card, borderRadius: BorderRadius.xl, padding: Spacing.xl, marginBottom: Spacing.lg, ...Shadows.sm },
  analyticsTitle: { fontSize: FontSizes.lg, fontWeight: FontWeights.bold, color: Colors.textPrimary, marginBottom: Spacing.lg },
  barChart: { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: Spacing.sm },
  bar: { flex: 1, borderRadius: BorderRadius.sm, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 4 },
  barLabel: { fontSize: FontSizes.xs, color: Colors.white, fontWeight: FontWeights.bold },
  roleBreakdown: { gap: Spacing.md },
  roleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  roleName: { fontSize: FontSizes.sm, color: Colors.textPrimary, width: 60 },
  roleBar: { height: 16, borderRadius: BorderRadius.sm, backgroundColor: Colors.primary },
  roleCount: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontWeight: FontWeights.semibold },
  emptyState: { alignItems: 'center', padding: Spacing['4xl'] },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.lg },
  emptyText: { fontSize: FontSizes.xl, fontWeight: FontWeights.bold, color: Colors.textPrimary },
  emptySub: { fontSize: FontSizes.base, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm },
});
