// ActiveEmergencyScreen — Shows during active emergency
// Real-time status, responder info, cancel/resolve options
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  SafeAreaView,
  Animated,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useEmergency } from '../context/EmergencyContext';
import { StatusBadge } from '../components/StatusBadge';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { formatDuration, formatTimeAgo } from '../utils/helpers';

export function ActiveEmergencyScreen({ navigation }: any) {
  const { user } = useAuth();
  const {
    activeIncident,
    isActive,
    isRecording,
    isTrackingLocation,
    cancelEmergency,
    resolveEmergency,
    currentLocation,
  } = useEmergency();

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  // Timer for elapsed time
  useEffect(() => {
    if (!activeIncident) return;
    const interval = setInterval(() => {
      const started = new Date(activeIncident.startedAt).getTime();
      const elapsed = Math.floor((Date.now() - started) / 1000);
      setElapsedSeconds(elapsed);
    }, 1000);
    return () => clearInterval(interval);
  }, [activeIncident]);

  // Pulse animation for recording indicator
  useEffect(() => {
    if (isRecording) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [isRecording]);

  const handleCancel = () => {
    Alert.alert(
      'Cancel Emergency?',
      'Your contacts and responders will be notified that the emergency is cancelled.',
      [
        { text: 'No, Keep Active', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            await cancelEmergency();
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleResolve = () => {
    Alert.alert(
      'Resolve Emergency?',
      'Mark this emergency as resolved. Audio recording will be saved.',
      [
        { text: 'Not Yet', style: 'cancel' },
        {
          text: 'Resolve',
          style: 'default',
          onPress: async () => {
            await resolveEmergency('Resolved by user');
            navigation.goBack();
          },
        },
      ]
    );
  };

  if (!activeIncident) {
    return (
      <View style={styles.noIncident}>
        <Text style={styles.noIncidentIcon}>✅</Text>
        <Text style={styles.noIncidentText}>No active emergency</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🚨 ACTIVE EMERGENCY</Text>
          <StatusBadge status={activeIncident.status as any} size="lg" />
        </View>

        {/* Elapsed Time */}
        <View style={styles.timerSection}>
          <Text style={styles.timerLabel}>Duration</Text>
          <Text style={styles.timerValue}>{formatDuration(elapsedSeconds)}</Text>
        </View>

        {/* Status Cards */}
        <View style={styles.statusGrid}>
          {/* Location */}
          <View style={styles.statusCard}>
            <Text style={styles.statusIcon}>📍</Text>
            <Text style={styles.statusLabel}>Location</Text>
            <Text style={styles.statusValue} numberOfLines={2}>
              {currentLocation?.address ||
                `${currentLocation?.latitude?.toFixed(4)}, ${currentLocation?.longitude?.toFixed(4)}` ||
                'Acquiring...'}
            </Text>
            {isTrackingLocation && (
              <Text style={styles.statusActive}>GPS tracking active</Text>
            )}
          </View>

          {/* Audio Recording */}
          <View style={styles.statusCard}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <Text style={styles.statusIcon}>{isRecording ? '🔴' : '⚪'}</Text>
            </Animated.View>
            <Text style={styles.statusLabel}>Audio</Text>
            <Text style={styles.statusValue}>
              {isRecording ? 'Recording' : 'Not recording'}
            </Text>
            {isRecording && (
              <Text style={styles.statusActive}>Saving to secure cloud</Text>
            )}
          </View>

          {/* Contacts Notified */}
          <View style={styles.statusCard}>
            <Text style={styles.statusIcon}>📞</Text>
            <Text style={styles.statusLabel}>Contacts</Text>
            <Text style={styles.statusValue}>
              {activeIncident.contactNotified.length} notified
            </Text>
          </View>

          {/* Responders */}
          <View style={styles.statusCard}>
            <Text style={styles.statusIcon}>🤝</Text>
            <Text style={styles.statusLabel}>Responders</Text>
            <Text style={styles.statusValue}>
              {activeIncident.responderIds.length} responding
            </Text>
          </View>
        </View>

        {/* View on Map */}
        <TouchableOpacity
          style={styles.mapButton}
          onPress={() =>
            navigation.navigate('LiveMap', { incidentId: activeIncident.id })
          }
          activeOpacity={0.7}
        >
          <Text style={styles.mapButtonIcon}>🗺️</Text>
          <Text style={styles.mapButtonText}>View Live Map</Text>
        </TouchableOpacity>

        {/* Info */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>What's happening:</Text>
          <Text style={styles.infoText}>
            • Emergency contacts have been notified via push notification and SMS
          </Text>
          <Text style={styles.infoText}>
            • Nearby volunteer responders have been alerted
          </Text>
          <Text style={styles.infoText}>
            • Your GPS location updates every 30 seconds
          </Text>
          <Text style={styles.infoText}>
            • Audio is being recorded and saved securely
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.resolveButton}
            onPress={handleResolve}
            activeOpacity={0.8}
          >
            <Text style={styles.resolveButtonText}>✓ RESOLVE</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancel}
            activeOpacity={0.8}
          >
            <Text style={styles.cancelButtonText}>CANCEL EMERGENCY</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.xl,
    paddingBottom: Spacing['4xl'],
  },
  noIncident: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  noIncidentIcon: {
    fontSize: 56,
    marginBottom: Spacing.lg,
  },
  noIncidentText: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xl,
  },
  backButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  backButtonText: {
    color: Colors.white,
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  headerTitle: {
    fontSize: FontSizes['2xl'],
    fontWeight: FontWeights.extrabold,
    color: Colors.emergency,
  },
  timerSection: {
    backgroundColor: Colors.emergencyLight,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  timerLabel: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.medium,
    color: Colors.emergencyDark,
    marginBottom: Spacing.xs,
  },
  timerValue: {
    fontSize: FontSizes['5xl'],
    fontWeight: FontWeights.extrabold,
    color: Colors.emergency,
    fontVariant: ['tabular-nums'],
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statusCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    ...Shadows.sm,
  },
  statusIcon: {
    fontSize: 28,
    marginBottom: Spacing.sm,
  },
  statusLabel: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  statusValue: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
  },
  statusActive: {
    fontSize: FontSizes.xs,
    color: Colors.success,
    fontWeight: FontWeights.medium,
    marginTop: 4,
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
    ...Shadows.md,
  },
  mapButtonIcon: {
    fontSize: 24,
  },
  mapButtonText: {
    color: Colors.white,
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
  },
  infoSection: {
    backgroundColor: Colors.gray50,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  infoTitle: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  infoText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: 4,
  },
  actions: {
    gap: Spacing.md,
  },
  resolveButton: {
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    ...Shadows.md,
  },
  resolveButtonText: {
    color: Colors.white,
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    letterSpacing: 1,
  },
  cancelButton: {
    backgroundColor: Colors.gray800,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: Colors.white,
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    letterSpacing: 1,
  },
});
