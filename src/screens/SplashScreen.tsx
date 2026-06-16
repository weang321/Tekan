// SplashScreen — Tekan branding splash with animated logo
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { Colors, FontSizes, FontWeights, Spacing, Layout } from '../constants/theme';

export function SplashScreen() {
  const navigation = useNavigation<any>();
  const { isAuthenticated } = useAuth();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Animate in
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulse loop
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    // Navigate after delay
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        navigation.replace('MainTabs');
      } else {
        navigation.replace('Login');
      }
    }, 2500);

    return () => {
      clearTimeout(timer);
      pulse.stop();
    };
  }, [isAuthenticated]);

  return (
    <View style={styles.container}>
      {/* Background */}
      <View style={styles.bgAccent} />

      {/* Logo */}
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Animated.View style={[styles.logoCircle, { transform: [{ scale: pulseAnim }] }]}>
          <Text style={styles.logoIcon}>🛡️</Text>
        </Animated.View>

        <Text style={styles.appName}>TEKAN</Text>
        <Text style={styles.tagline}>Emergency Assistance</Text>
        <Text style={styles.subtagline}>
          One tap. Instant help. Always safe.
        </Text>
      </Animated.View>

      {/* Loading indicator */}
      <Animated.View style={[styles.loader, { opacity: fadeAnim }]}>
        <View style={styles.dot} />
        <View style={[styles.dot, styles.dotDelay1]} />
        <View style={[styles.dot, styles.dotDelay2]} />
      </Animated.View>

      {/* Version */}
      <Text style={styles.version}>v1.0.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgAccent: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.primaryDark,
    borderBottomLeftRadius: 200,
    borderBottomRightRadius: 200,
    height: '60%',
  },
  logoContainer: {
    alignItems: 'center',
    zIndex: 1,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  logoIcon: {
    fontSize: 56,
  },
  appName: {
    fontSize: FontSizes['5xl'],
    fontWeight: FontWeights.extrabold,
    color: Colors.white,
    letterSpacing: 8,
    marginBottom: Spacing.sm,
  },
  tagline: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.medium,
    color: 'rgba(255, 255, 255, 0.9)',
    letterSpacing: 2,
    marginBottom: Spacing.sm,
  },
  subtagline: {
    fontSize: FontSizes.base,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    paddingHorizontal: Spacing['3xl'],
  },
  loader: {
    flexDirection: 'row',
    marginTop: Spacing['5xl'],
    gap: Spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  dotDelay1: {
    opacity: 0.7,
  },
  dotDelay2: {
    opacity: 0.4,
  },
  version: {
    position: 'absolute',
    bottom: Spacing['2xl'],
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: FontSizes.sm,
  },
});
