// EmergencyButton — The large, always-visible red emergency activation button
// Designed for maximum visibility, accessibility, and ease of use during panic
import React, { useEffect, useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  Animated,
  AccessibilityProps,
  ViewStyle,
} from 'react-native';
import { Colors, FontSizes, FontWeights, Spacing, Shadows, Layout } from '../constants/theme';

interface EmergencyButtonProps {
  onPress: () => void;
  isActive?: boolean;
  disabled?: boolean;
  size?: number;
  style?: ViewStyle;
  label?: string;
}

export function EmergencyButton({
  onPress,
  isActive = false,
  disabled = false,
  size,
  style,
  label = 'HELP',
}: EmergencyButtonProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  const buttonSize = size || Layout.emergencyButtonSize;

  // Pulsing animation for active state
  useEffect(() => {
    if (isActive) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.08,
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

      const glow = Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );

      pulse.start();
      glow.start();

      return () => {
        pulse.stop();
        glow.stop();
      };
    } else {
      pulseAnim.setValue(1);
      glowAnim.setValue(0);
    }
  }, [isActive]);

  return (
    <View style={[styles.container, style]}>
      {/* Outer glow ring */}
      <Animated.View
        style={[
          styles.glowRing,
          {
            width: buttonSize + 40,
            height: buttonSize + 40,
            borderRadius: (buttonSize + 40) / 2,
            opacity: isActive ? glowAnim : 0,
          },
        ]}
      />

      {/* Main button */}
      <Animated.View
        style={[
          {
            width: buttonSize,
            height: buttonSize,
            borderRadius: buttonSize / 2,
            transform: [{ scale: pulseAnim }],
          },
        ]}
      >
        <TouchableOpacity
          onPress={onPress}
          disabled={disabled}
          activeOpacity={0.8}
          style={[
            styles.button,
            {
              width: buttonSize,
              height: buttonSize,
              borderRadius: buttonSize / 2,
            },
            isActive && styles.buttonActive,
            disabled && styles.buttonDisabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            isActive
              ? 'Emergency active. Tap to cancel.'
              : 'Emergency button. Double tap to activate emergency.'
          }
          accessibilityHint="Activates emergency assistance and alerts your contacts"
          accessibilityState={{ disabled, busy: isActive }}
        >
          {/* Inner ring */}
          <View
            style={[
              styles.innerRing,
              {
                width: buttonSize * 0.85,
                height: buttonSize * 0.85,
                borderRadius: (buttonSize * 0.85) / 2,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                { fontSize: buttonSize * 0.22 },
                isActive && styles.labelActive,
              ]}
              allowFontScaling
              maxFontSizeMultiplier={2}
            >
              {isActive ? 'ACTIVE' : label}
            </Text>

            {isActive && (
              <Text style={styles.sublabel} maxFontSizeMultiplier={1.5}>
                TAP TO CANCEL
              </Text>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>

      {/* Instruction text */}
      {!isActive && !disabled && (
        <Text style={styles.instruction} maxFontSizeMultiplier={1.5}>
          Press and hold for emergency
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
  },
  glowRing: {
    position: 'absolute',
    backgroundColor: Colors.emergencyLight,
    zIndex: 0,
  },
  button: {
    backgroundColor: Colors.emergency,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.emergency,
    zIndex: 1,
  },
  buttonActive: {
    backgroundColor: Colors.emergencyDark,
  },
  buttonDisabled: {
    backgroundColor: Colors.gray400,
    shadowOpacity: 0,
    elevation: 0,
  },
  innerRing: {
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    color: Colors.white,
    fontWeight: FontWeights.extrabold,
    letterSpacing: 4,
    textAlign: 'center',
  },
  labelActive: {
    color: Colors.emergencyLight,
  },
  sublabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.bold,
    letterSpacing: 2,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  instruction: {
    color: Colors.textSecondary,
    fontSize: FontSizes.sm,
    marginTop: Spacing.lg,
    textAlign: 'center',
    fontWeight: FontWeights.medium,
  },
});
