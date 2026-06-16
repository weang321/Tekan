// SafetyMapScreen — Interactive map showing safe locations, responders, and user position
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { MapViewComponent } from '../components/MapViewComponent';
import { useAuth } from '../context/AuthContext';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { GeoLocation, SafeLocation, SafeLocationType } from '../types';

// Mock safe locations — in production: fetch from Firestore/Places API
const MOCK_SAFE_LOCATIONS: SafeLocation[] = [
  {
    id: 'loc_1', name: 'City General Hospital', type: 'hospital',
    location: { latitude: 3.1412, longitude: 101.6890, timestamp: '' },
    address: 'Jalan Pahang, 50586 KL', phone: '+603-26987888', isOpen24h: true,
  },
  {
    id: 'loc_2', name: 'Central Police Station', type: 'police_station',
    location: { latitude: 3.1380, longitude: 101.6920, timestamp: '' },
    address: 'Jalan Tun Perak, 50050 KL', phone: '+603-20719999', isOpen24h: true,
  },
  {
    id: 'loc_3', name: 'Klinik Kesihatan Chow Kit', type: 'clinic',
    location: { latitude: 3.1450, longitude: 101.6960, timestamp: '' },
    address: 'Jalan Tun Razak, 50400 KL', phone: '+603-26125555', isOpen24h: false,
  },
  {
    id: 'loc_4', name: 'Fire & Rescue Station', type: 'fire_station',
    location: { latitude: 3.1350, longitude: 101.6850, timestamp: '' },
    address: 'Jalan Kuching, 50588 KL', isOpen24h: true,
  },
];

const FILTER_OPTIONS: { type: SafeLocationType | 'all'; label: string; icon: string }[] = [
  { type: 'all', label: 'All', icon: '📍' },
  { type: 'hospital', label: 'Hospital', icon: '🏥' },
  { type: 'police_station', label: 'Police', icon: '🚔' },
  { type: 'clinic', label: 'Clinic', icon: '🏨' },
  { type: 'fire_station', label: 'Fire', icon: '🚒' },
  { type: 'shelter', label: 'Shelter', icon: '🏠' },
];

export function SafetyMapScreen({ navigation }: any) {
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState<SafeLocationType | 'all'>('all');
  const [userLocation, setUserLocation] = useState<GeoLocation | undefined>({
    latitude: 3.1390,
    longitude: 101.6868,
    timestamp: new Date().toISOString(),
    address: 'Kuala Lumpur City Centre',
  });

  const filteredLocations =
    activeFilter === 'all'
      ? MOCK_SAFE_LOCATIONS
      : MOCK_SAFE_LOCATIONS.filter((l) => l.type === activeFilter);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Map */}
        <MapViewComponent
          userLocation={userLocation}
          safeLocations={filteredLocations}
          showUserRadius={true}
          radiusKm={3}
          height={undefined}
          style={styles.map}
        />

        {/* Filter chips */}
        <View style={styles.filterContainer}>
          <FlatList
            horizontal
            data={FILTER_OPTIONS}
            keyExtractor={(item) => item.type}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.filterChip,
                  activeFilter === item.type && styles.filterChipActive,
                ]}
                onPress={() => setActiveFilter(item.type)}
              >
                <Text style={styles.filterChipIcon}>{item.icon}</Text>
                <Text
                  style={[
                    styles.filterChipLabel,
                    activeFilter === item.type && styles.filterChipLabelActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Nearby list */}
        <View style={styles.nearbyPanel}>
          <Text style={styles.nearbyTitle}>Nearby Safe Places</Text>
          <FlatList
            horizontal
            data={filteredLocations}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.nearbyList}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.nearbyCard} activeOpacity={0.7}>
                <Text style={styles.nearbyIcon}>
                  {FILTER_OPTIONS.find((f) => f.type === item.type)?.icon || '📍'}
                </Text>
                <Text style={styles.nearbyName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.nearbyAddr} numberOfLines={1}>{item.address}</Text>
                {item.isOpen24h && (
                  <Text style={styles.open24h}>Open 24h</Text>
                )}
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  map: { flex: 1, borderRadius: 0 },
  filterContainer: {
    position: 'absolute', top: Spacing.lg, left: 0, right: 0,
  },
  filterList: { paddingHorizontal: Spacing.lg, gap: Spacing.sm },
  filterChip: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full,
    ...Shadows.sm,
  },
  filterChipActive: { backgroundColor: Colors.primary },
  filterChipIcon: { fontSize: 16, marginRight: Spacing.xs },
  filterChipLabel: { fontSize: FontSizes.sm, fontWeight: FontWeights.semibold, color: Colors.textPrimary },
  filterChipLabelActive: { color: Colors.white },
  nearbyPanel: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: Colors.white, borderTopLeftRadius: BorderRadius['2xl'],
    borderTopRightRadius: BorderRadius['2xl'], padding: Spacing.lg,
    ...Shadows.lg,
  },
  nearbyTitle: {
    fontSize: FontSizes.lg, fontWeight: FontWeights.bold, color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  nearbyList: { gap: Spacing.md },
  nearbyCard: {
    width: 180, backgroundColor: Colors.gray50, borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  nearbyIcon: { fontSize: 24, marginBottom: Spacing.xs },
  nearbyName: { fontSize: FontSizes.base, fontWeight: FontWeights.bold, color: Colors.textPrimary },
  nearbyAddr: { fontSize: FontSizes.xs, color: Colors.textSecondary, marginTop: 2 },
  open24h: { fontSize: FontSizes.xs, color: Colors.success, fontWeight: FontWeights.medium, marginTop: 4 },
});
