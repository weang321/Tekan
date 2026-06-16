// VolunteerResponderScreen — Responder dashboard: alerts, accept/decline, status
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { StatusBadge } from '../components/StatusBadge';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { formatDistance, formatTimeAgo } from '../utils/helpers';
import { ResponderAlert, ResponderStatus } from '../types';

// Mock data — in production: use emergencyService.getPendingResponderAlerts()
const MOCK_ALERTS: (ResponderAlert & { userName: string; location: string })[] = [
  {
    id: 'alert_1', incidentId: 'inc_101', responderId: 'vol_1',
    distance: 0.8, status: 'pending', alertedAt: new Date(Date.now() - 30000).toISOString(),
    userName: 'Rose Chen', location: 'KLCC Park, 200m north',
  },
  {
    id: 'alert_2', incidentId: 'inc_102', responderId: 'vol_1',
    distance: 2.3, status: 'accepted', alertedAt: new Date(Date.now() - 300000).toISOString(),
    respondedAt: new Date(Date.now() - 120000).toISOString(),
    userName: 'James Wilson', location: 'Bukit Bintang area',
  },
];

export function VolunteerResponderScreen({ navigation }: any) {
  const [responderStatus, setResponderStatus] = useState<ResponderStatus>('available');
  const [alerts, setAlerts] = useState(MOCK_ALERTS);

  const pendingAlerts = alerts.filter((a) => a.status === 'pending');
  const activeAlerts = alerts.filter((a) => a.status !== 'pending' && a.status !== 'declined');

  const handleAccept = (alertId: string) => {
    setAlerts(alerts.map((a) =>
      a.id === alertId ? { ...a, status: 'responding' as const, respondedAt: new Date().toISOString() } : a
    ));
    setResponderStatus('responding');
    Alert.alert('Accepted', 'You are responding to this emergency. Navigate to the location.');
  };

  const handleDecline = (alertId: string) => {
    setAlerts(alerts.map((a) => a.id === alertId ? { ...a, status: 'declined' as const } : a));
  };

  const handleMarkOnScene = (alertId: string) => {
    setAlerts(alerts.map((a) =>
      a.id === alertId ? { ...a, status: 'on_scene' as const, arrivedAt: new Date().toISOString() } : a
    ));
  };

  const toggleStatus = () => {
    const next = responderStatus === 'available' ? 'offline' : 'available';
    setResponderStatus(next);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {/* Status Toggle */}
        <View style={styles.statusSection}>
          <View style={styles.statusInfo}>
            <Text style={styles.statusLabel}>Responder Status</Text>
            <StatusBadge status={responderStatus} size="lg" />
          </View>
          <TouchableOpacity
            style={[
              styles.statusToggle,
              responderStatus === 'available' ? styles.statusOn : styles.statusOff,
            ]}
            onPress={toggleStatus}
          >
            <Text style={styles.statusToggleText}>
              {responderStatus === 'available' ? 'GO OFFLINE' : 'GO ONLINE'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{pendingAlerts.length}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{activeAlerts.length}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: Colors.success }]}>47</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>

        {/* Pending Alerts */}
        {pendingAlerts.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>🚨 Pending Alerts</Text>
            {pendingAlerts.map((alert) => (
              <View key={alert.id} style={styles.alertCard}>
                <View style={styles.alertHeader}>
                  <Text style={styles.alertName}>{alert.userName}</Text>
                  <Text style={styles.alertDistance}>{formatDistance(alert.distance)}</Text>
                </View>
                <Text style={styles.alertLocation}>📍 {alert.location}</Text>
                <Text style={styles.alertTime}>Alerted {formatTimeAgo(alert.alertedAt)}</Text>
                <View style={styles.alertActions}>
                  <TouchableOpacity
                    style={styles.acceptButton}
                    onPress={() => handleAccept(alert.id)}
                  >
                    <Text style={styles.acceptText}>✓ ACCEPT</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.declineButton}
                    onPress={() => handleDecline(alert.id)}
                  >
                    <Text style={styles.declineText}>✕ DECLINE</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </>
        )}

        {/* Active Responses */}
        {activeAlerts.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Active Responses</Text>
            {activeAlerts.map((alert) => (
              <View key={alert.id} style={styles.activeCard}>
                <View style={styles.activeHeader}>
                  <Text style={styles.activeName}>{alert.userName}</Text>
                  <StatusBadge status={alert.status as any} size="sm" />
                </View>
                <Text style={styles.alertLocation}>📍 {alert.location}</Text>
                {alert.status === 'responding' && (
                  <TouchableOpacity
                    style={styles.onSceneButton}
                    onPress={() => handleMarkOnScene(alert.id)}
                  >
                    <Text style={styles.onSceneText}>MARK ON SCENE</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </>
        )}

        {/* Empty state */}
        {pendingAlerts.length === 0 && activeAlerts.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>💚</Text>
            <Text style={styles.emptyText}>No alerts right now</Text>
            <Text style={styles.emptySub}>You'll be notified when someone nearby needs help.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  statusSection: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.card, borderRadius: BorderRadius.xl, padding: Spacing.xl,
    marginBottom: Spacing.xl, ...Shadows.sm,
  },
  statusInfo: {},
  statusLabel: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginBottom: Spacing.xs },
  statusToggle: {
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: BorderRadius.lg,
  },
  statusOn: { backgroundColor: Colors.gray200 },
  statusOff: { backgroundColor: Colors.success },
  statusToggleText: { fontSize: FontSizes.base, fontWeight: FontWeights.bold, color: Colors.white },
  statsRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xl },
  statCard: {
    flex: 1, backgroundColor: Colors.card, borderRadius: BorderRadius.xl,
    padding: Spacing.lg, alignItems: 'center', ...Shadows.sm,
  },
  statNumber: { fontSize: FontSizes['3xl'], fontWeight: FontWeights.extrabold, color: Colors.primary },
  statLabel: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: Spacing.xs },
  sectionTitle: { fontSize: FontSizes.xl, fontWeight: FontWeights.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  alertCard: {
    backgroundColor: Colors.dangerLight, borderRadius: BorderRadius.xl, padding: Spacing.lg,
    marginBottom: Spacing.md, borderWidth: 2, borderColor: Colors.emergency,
  },
  alertHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  alertName: { fontSize: FontSizes.lg, fontWeight: FontWeights.bold, color: Colors.textPrimary },
  alertDistance: { fontSize: FontSizes.base, fontWeight: FontWeights.semibold, color: Colors.emergency },
  alertLocation: { fontSize: FontSizes.base, color: Colors.textPrimary, marginTop: Spacing.sm },
  alertTime: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: Spacing.xs },
  alertActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg },
  acceptButton: {
    flex: 1, backgroundColor: Colors.success, borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md, alignItems: 'center',
  },
  acceptText: { color: Colors.white, fontSize: FontSizes.base, fontWeight: FontWeights.bold },
  declineButton: {
    flex: 1, backgroundColor: Colors.gray200, borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md, alignItems: 'center',
  },
  declineText: { color: Colors.textSecondary, fontSize: FontSizes.base, fontWeight: FontWeights.bold },
  activeCard: {
    backgroundColor: Colors.card, borderRadius: BorderRadius.xl, padding: Spacing.lg,
    marginBottom: Spacing.md, ...Shadows.sm,
  },
  activeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  activeName: { fontSize: FontSizes.lg, fontWeight: FontWeights.bold, color: Colors.textPrimary },
  onSceneButton: {
    backgroundColor: Colors.info, borderRadius: BorderRadius.lg, paddingVertical: Spacing.md,
    alignItems: 'center', marginTop: Spacing.md,
  },
  onSceneText: { color: Colors.white, fontSize: FontSizes.base, fontWeight: FontWeights.bold },
  emptyState: { alignItems: 'center', padding: Spacing['4xl'] },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.lg },
  emptyText: { fontSize: FontSizes.xl, fontWeight: FontWeights.bold, color: Colors.textPrimary },
  emptySub: { fontSize: FontSizes.base, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm },
});
