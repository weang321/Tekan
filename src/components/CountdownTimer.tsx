// CountdownTimer — Visual 3-second countdown before emergency activation
// Clear, high-contrast display with cancel option
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Colors, FontSizes, FontWeights, Spacing, Shadows } from '../constants/theme';

const { width } = Dimensions.get('window');

interface CountdownTimerProps {
  seconds: number;
  totalSeconds: number;
  onCancel: () => void;
}

export function CountdownTimer({
  seconds,
  totalSeconds,
  onCancel,
}: CountdownTimerProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  // Pulse animation on each second change
  useEffect(() => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.3,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [seconds]);

  // Urgency animation — background gets more intense as countdown decreases
  const urgency = 1 - seconds / totalSeconds;

  const progressPercent = (seconds / totalSeconds) * 100;

  return (
    <View style={styles.container}>
      {/* Urgency background overlay */}
      <View
        style={[
          styles.urgencyOverlay,
          {
            backgroundColor: `rgba(220, 38, 38, ${urgency * 0.15})`,
          },
        ]}
      />

      {/* Countdown circle */}
      <View style={styles.circleContainer}>
        {/* Progress ring background */}
        <View
          style={[
            styles.progressRing,
            {
              width: width * 0.6,
              height: width * 0.6,
              borderRadius: (width * 0.6) / 2,
            },
          ]}
        >
          {/* Animated number */}
          <Animated.View
            style={[
              styles.numberContainer,
              {
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <Text style={styles.countdownNumber}>{seconds}</Text>
            <Text style={styles.countdownLabel}>SECONDS</Text>
          </Animated.View>
        </View>

        {/* Progress indicator dots */}
        <View style={styles.dotsContainer}>
          {Array.from({ length: totalSeconds }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i < seconds ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      </View>

      {/* Warning text */}
      <Text style={styles.warningText}>
        Emergency activating...
      </Text>
      <Text style={styles.subWarningText}>
        Your contacts will be notified with your location
      </Text>

      {/* Cancel button — large, easy to tap */}
      <TouchableOpacity
        onPress={onCancel}
        style={styles.cancelButton}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Cancel emergency activation"
        accessibilityHint="Stops the countdown and prevents emergency activation"
      >
        <Text style={styles.cancelButtonText}>CANCEL</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  urgencyOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  circleContainer: {
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
  },
  progressRing: {
    backgroundColor: Colors.emergencyLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 6,
    borderColor: Colors.emergency,
  },
  numberContainer: {
    alignItems: 'center',
  },
  countdownNumber: {
    fontSize: 96,
    fontWeight: FontWeights.extrabold,
    color: Colors.emergency,
    lineHeight: 110,
  },
  countdownLabel: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.emergencyDark,
    letterSpacing: 3,
    marginTop: Spacing.xs,
  },
  dotsContainer: {
    flexDirection: 'row',
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  dotActive: {
    backgroundColor: Colors.emergency,
  },
  dotInactive: {
    backgroundColor: Colors.gray300,
  },
  warningText: {
    fontSize: FontSizes['2xl'],
    fontWeight: FontWeights.bold,
    color: Colors.emergency,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subWarningText: {
    fontSize: FontSizes.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing['3xl'],
  },
  cancelButton: {
    backgroundColor: Colors.gray800,
    paddingHorizontal: Spacing['4xl'],
    paddingVertical: Spacing.lg,
    borderRadius: 16,
    minWidth: 240,
    alignItems: 'center',
    ...Shadows.md,
  },
  cancelButtonText: {
    color: Colors.white,
    fontSize: FontSizes['xl'],
    fontWeight: FontWeights.bold,
    letterSpacing: 2,
  },
});
