// IncidentHistoryScreen — View past and active emergencies
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { StatusBadge } from '../components/StatusBadge';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { formatDateTime, formatDuration } from '../utils/helpers';
import { EmergencyIncident, IncidentStatus } from '../types';

// Mock data — in production: fetch via emergencyService.getUserIncidents()
const MOCK_INCIDENTS: EmergencyIncident[] = [
  {
    id: 'inc_001', userId: 'user_1', userRole: 'senior', status: 'resolved',
    severity: 'high',
    location: { latitude: 3.139, longitude: 101.687, timestamp: '', address: 'KLCC Park, Kuala Lumpur' },
    startedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    resolvedAt: new Date(Date.now() - 86400000 * 2 + 480000).toISOString(),
    responderIds: ['vol_1', 'vol_2'], contactNotified: ['c1', 'c2'], gpsUpdates: [],
  },
  {
    id: 'inc_002', userId: 'user_1', userRole: 'senior', status: 'cancelled',
    severity: 'medium',
    location: { latitude: 3.141, longitude: 101.690, timestamp: '', address: 'Suria KLCC' },
    startedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    cancelledAt: new Date(Date.now() - 86400000 * 7 + 60000).toISOString(),
    responderIds: [], contactNotified: ['c1'], gpsUpdates: [],
  },
  {
    id: 'inc_003', userId: 'user_1', userRole: 'senior', status: 'resolved',
    severity: 'low',
    location: { latitude: 3.137, longitude: 101.685, timestamp: '', address: 'Bukit Bintang' },
    startedAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    resolvedAt: new Date(Date.now() - 86400000 * 14 + 120000).toISOString(),
    responderIds: ['vol_3'], contactNotified: ['c1', 'c2', 'c3'], gpsUpdates: [],
  },
];

export function IncidentHistoryScreen({ navigation }: any) {
  const [filter, setFilter] = useState<'all' | IncidentStatus>('all');

  const filtered = filter === 'all'
    ? MOCK_INCIDENTS
    : MOCK_INCIDENTS.filter((i) => i.status === filter);

  const getStatusBadge = (status: IncidentStatus) => {
    const map: Record<IncidentStatus, 'resolved' | 'cancelled' | 'active' | 'responding'> = {
      resolved: 'resolved', cancelled: 'cancelled', active: 'active',
      responding: 'responding', false_alarm: 'cancelled',
    };
    return map[status] || 'cancelled';
  };

  const getDuration = (inc: EmergencyIncident) => {
    const end = inc.resolvedAt || inc.cancelledAt;
    if (!end) return '—';
    const ms = new Date(end).getTime() - new Date(inc.startedAt).getTime();
    return formatDuration(Math.floor(ms / 1000));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Filter tabs */}
        <View style={styles.filterRow}>
          {(['all', 'active', 'resolved', 'cancelled'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterTab, filter === f && styles.filterTabActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Incident list */}
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item: inc }) => (
            <TouchableOpacity
              style={styles.incidentCard}
              activeOpacity={0.7}
              onPress={() => navigation.navigate('ActiveEmergency', { incidentId: inc.id })}
            >
              <View style={styles.incidentHeader}>
                <StatusBadge status={getStatusBadge(inc.status)} size="sm" />
                <Text style={styles.incidentDate}>{formatDateTime(inc.startedAt)}</Text>
              </View>
              <Text style={styles.incidentLocation}>📍 {inc.location.address}</Text>
              <View style={styles.incidentMeta}>
                <Text style={styles.metaText}>⏱ {getDuration(inc)}</Text>
                <Text style={styles.metaText}>🤝 {inc.responderIds.length} responders</Text>
                <Text style={styles.metaText}>📞 {inc.contactNotified.length} notified</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📋</Text>
              <Text style={styles.emptyText}>No incidents found</Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  filterRow: {
    flexDirection: 'row', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  filterTab: {
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full, backgroundColor: Colors.gray100,
  },
  filterTabActive: { backgroundColor: Colors.primary },
  filterTabText: { fontSize: FontSizes.sm, fontWeight: FontWeights.semibold, color: Colors.textSecondary },
  filterTabTextActive: { color: Colors.white },
  listContent: { padding: Spacing.lg },
  incidentCard: {
    backgroundColor: Colors.card, borderRadius: BorderRadius.xl, padding: Spacing.lg,
    marginBottom: Spacing.md, ...Shadows.sm,
  },
  incidentHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  incidentDate: { fontSize: FontSizes.sm, color: Colors.textSecondary },
  incidentLocation: { fontSize: FontSizes.base, color: Colors.textPrimary, marginBottom: Spacing.sm },
  incidentMeta: { flexDirection: 'row', gap: Spacing.md },
  metaText: { fontSize: FontSizes.sm, color: Colors.textSecondary },
  emptyState: { alignItems: 'center', padding: Spacing['4xl'] },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.lg },
  emptyText: { fontSize: FontSizes.lg, color: Colors.textSecondary },
});
