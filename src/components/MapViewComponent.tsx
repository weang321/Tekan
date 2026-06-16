// MapViewComponent — Safety map with user, responders, hospitals, police, clinics
// High-contrast markers, accessible design
import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT, Region, Circle } from 'react-native-maps';
import { GeoLocation, SafeLocation, SafeLocationType, VolunteerResponder } from '../types';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { formatDistance } from '../utils/helpers';

const { width } = Dimensions.get('window');

// ─── Marker Icons (emoji-based for cross-platform) ────────────────────────────

const MARKER_ICONS: Record<SafeLocationType, string> = {
  hospital: '🏥',
  police_station: '🚔',
  clinic: '🏨',
  fire_station: '🚒',
  community_center: '🏛️',
  school: '🏫',
  shelter: '🏠',
};

const MARKER_COLORS: Record<string, string> = {
  user: Colors.mapUser,
  responder: Colors.mapResponder,
  hospital: Colors.mapHospital,
  police_station: Colors.mapPolice,
  clinic: Colors.mapClinic,
  fire_station: '#F97316',
  community_center: '#8B5CF6',
  school: '#06B6D4',
  shelter: Colors.mapSafeZone,
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface MapViewComponentProps {
  userLocation?: GeoLocation;
  responders?: VolunteerResponder[];
  safeLocations?: SafeLocation[];
  incidentLocation?: GeoLocation;
  showUserRadius?: boolean;
  radiusKm?: number;
  onMarkerPress?: (id: string, type: string) => void;
  style?: any;
  height?: number;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function MapViewComponent({
  userLocation,
  responders = [],
  safeLocations = [],
  incidentLocation,
  showUserRadius = false,
  radiusKm = 5,
  onMarkerPress,
  style,
  height = 400,
}: MapViewComponentProps) {
  const mapRef = useRef<MapView>(null);

  // Center map on user location when it changes
  useEffect(() => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: radiusKm / 111,
          longitudeDelta:
            radiusKm /
            (111 * Math.cos(userLocation.latitude * (Math.PI / 180))),
        },
        500
      );
    }
  }, [userLocation?.latitude, userLocation?.longitude]);

  const initialRegion: Region = userLocation
    ? {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: radiusKm / 111,
        longitudeDelta:
          radiusKm /
          (111 * Math.cos(userLocation.latitude * (Math.PI / 180))),
      }
    : {
        latitude: 3.139,
        longitude: 101.686,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      };

  return (
    <View style={[styles.container, { height }, style]}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_DEFAULT}
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass={true}
        showsScale={true}
        mapType="standard"
        accessibilityLabel="Safety map showing your location and nearby safe places"
      >
        {/* User location marker */}
        {userLocation && (
          <>
            <Marker
              coordinate={{
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
              }}
              title="You"
              description={userLocation.address || 'Current location'}
              pinColor={MARKER_COLORS.user}
            >
              <View style={styles.userMarker}>
                <Text style={styles.userMarkerIcon}>📍</Text>
              </View>
            </Marker>

            {/* Accuracy radius */}
            {userLocation.accuracy && (
              <Circle
                center={{
                  latitude: userLocation.latitude,
                  longitude: userLocation.longitude,
                }}
                radius={userLocation.accuracy}
                fillColor="rgba(37, 99, 235, 0.1)"
                strokeColor="rgba(37, 99, 235, 0.3)"
                strokeWidth={1}
              />
            )}

            {/* User search radius */}
            {showUserRadius && (
              <Circle
                center={{
                  latitude: userLocation.latitude,
                  longitude: userLocation.longitude,
                }}
                radius={radiusKm * 1000}
                fillColor="rgba(37, 99, 235, 0.05)"
                strokeColor="rgba(37, 99, 235, 0.2)"
                strokeWidth={2}
              />
            )}
          </>
        )}

        {/* Incident location */}
        {incidentLocation && (
          <Marker
            coordinate={{
              latitude: incidentLocation.latitude,
              longitude: incidentLocation.longitude,
            }}
            title="Emergency Location"
            description="Active incident"
            pinColor={Colors.emergency}
          >
            <View style={styles.incidentMarker}>
              <Text style={styles.incidentMarkerIcon}>🚨</Text>
            </View>
          </Marker>
        )}

        {/* Responder markers */}
        {responders.map((responder) =>
          responder.currentLocation ? (
            <Marker
              key={responder.id}
              coordinate={{
                latitude: responder.currentLocation.latitude,
                longitude: responder.currentLocation.longitude,
              }}
              title={`Responder`}
              description={`${responder.totalResponses} responses • ${responder.rating}★`}
              pinColor={MARKER_COLORS.responder}
              onPress={() => onMarkerPress?.(responder.id, 'responder')}
            >
              <View style={styles.responderMarker}>
                <Text style={styles.responderMarkerIcon}>🤝</Text>
              </View>
            </Marker>
          ) : null
        )}

        {/* Safe location markers */}
        {safeLocations.map((location) => (
          <Marker
            key={location.id}
            coordinate={{
              latitude: location.location.latitude,
              longitude: location.location.longitude,
            }}
            title={location.name}
            description={`${location.address}${location.phone ? `\n📞 ${location.phone}` : ''}`}
            pinColor={MARKER_COLORS[location.type] || Colors.gray500}
            onPress={() => onMarkerPress?.(location.id, location.type)}
          >
            <View style={[styles.safeMarker, { backgroundColor: MARKER_COLORS[location.type] }]}>
              <Text style={styles.safeMarkerIcon}>{MARKER_ICONS[location.type]}</Text>
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Map legend */}
      <View style={styles.legend}>
        <LegendItem color={MARKER_COLORS.user} label="You" icon="📍" />
        <LegendItem color={MARKER_COLORS.responder} label="Responder" icon="🤝" />
        <LegendItem color={MARKER_COLORS.hospital} label="Hospital" icon="🏥" />
        <LegendItem color={MARKER_COLORS.police_station} label="Police" icon="🚔" />
      </View>
    </View>
  );
}

// ─── Legend Item ───────────────────────────────────────────────────────────────

function LegendItem({ color, label, icon }: { color: string; label: string; icon: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]}>
        <Text style={styles.legendIcon}>{icon}</Text>
      </View>
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.md,
  },
  map: {
    flex: 1,
  },
  userMarker: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.mapUser,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.white,
    ...Shadows.md,
  },
  userMarkerIcon: {
    fontSize: 20,
  },
  incidentMarker: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.emergency,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.white,
    ...Shadows.emergency,
  },
  incidentMarkerIcon: {
    fontSize: 24,
  },
  responderMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.mapResponder,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.white,
    ...Shadows.md,
  },
  responderMarkerIcon: {
    fontSize: 18,
  },
  safeMarker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
    ...Shadows.sm,
  },
  safeMarkerIcon: {
    fontSize: 16,
  },
  legend: {
    position: 'absolute',
    bottom: Spacing.md,
    left: Spacing.md,
    right: Spacing.md,
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    justifyContent: 'space-around',
    ...Shadows.sm,
  },
  legendItem: {
    alignItems: 'center',
  },
  legendDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  legendIcon: {
    fontSize: 14,
  },
  legendLabel: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeights.medium,
  },
});
