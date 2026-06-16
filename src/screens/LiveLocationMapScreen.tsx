// LiveLocationMapScreen — Full-screen live map during active emergency
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { MapViewComponent } from '../components/MapViewComponent';
import { StatusBadge } from '../components/StatusBadge';
import { useEmergency } from '../context/EmergencyContext';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius } from '../constants/theme';
import * as emergencyService from '../services/emergencyService';
import { VolunteerResponder } from '../types';

export function LiveLocationMapScreen({ navigation, route }: any) {
  const { incidentId } = route.params;
  const { activeIncident, currentLocation } = useEmergency();
  const [responders, setResponders] = useState<VolunteerResponder[]>([]);

  useEffect(() => {
    if (!incidentId) return;

    // Subscribe to live location updates
    const unsubscribe = emergencyService.subscribeToLiveLocation(
      incidentId,
      (lat, lng) => {
        // Location updates are handled by the EmergencyContext
      }
    );

    return () => unsubscribe();
  }, [incidentId]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <MapViewComponent
          userLocation={currentLocation || undefined}
          incidentLocation={activeIncident?.location}
          responders={responders}
          showUserRadius={true}
          radiusKm={5}
          height={undefined}
          style={styles.map}
        />

        {/* Overlay info */}
        <View style={styles.overlay}>
          <View style={styles.overlayContent}>
            <Text style={styles.overlayTitle}>🚨 Live Emergency</Text>
            {activeIncident && (
              <StatusBadge status={activeIncident.status as any} size="md" />
            )}
          </View>
          <Text style={styles.overlayLocation}>
            {currentLocation?.address || 'Location updating...'}
          </Text>
        </View>

        {/* Back button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
      </View>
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
  map: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: Spacing.xl,
    left: Spacing.lg,
    right: Spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  overlayContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  overlayTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.emergency,
  },
  overlayLocation: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  backButton: {
    position: 'absolute',
    bottom: Spacing['2xl'],
    left: Spacing.lg,
    right: Spacing.lg,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  backText: {
    color: Colors.white,
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
  },
});
