// Tekan Design System — Accessible, high-contrast, senior/child friendly
import { Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

// ─── Color Palette ────────────────────────────────────────────────────────────
// High contrast ratios for WCAG AA compliance
export const Colors = {
  // Primary / Emergency
  emergency: '#DC2626',
  emergencyDark: '#991B1B',
  emergencyLight: '#FEE2E2',
  emergencyPulse: '#EF4444',

  // Brand
  primary: '#1E3A5F',      // Deep navy — trust, safety
  primaryDark: '#0F2440',
  primaryLight: '#3B5998',
  primaryMuted: '#94A3B8',

  // Status
  success: '#16A34A',
  successLight: '#DCFCE7',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  danger: '#DC2626',
  dangerLight: '#FEE2E2',
  info: '#2563EB',
  infoLight: '#DBEAFE',

  // Neutrals
  white: '#FFFFFF',
  black: '#000000',
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',

  // Backgrounds
  background: '#FFFFFF',
  backgroundSecondary: '#F3F4F6',
  card: '#FFFFFF',
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayDark: 'rgba(0, 0, 0, 0.75)',

  // Text
  textPrimary: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#9CA3AF',
  textInverse: '#FFFFFF',
  textLink: '#2563EB',

  // Map markers
  mapHospital: '#DC2626',
  mapPolice: '#1E3A5F',
  mapClinic: '#16A34A',
  mapResponder: '#F59E0B',
  mapUser: '#2563EB',
  mapSafeZone: '#16A34A',

  // Role badges
  roleChild: '#8B5CF6',
  roleVeteran: '#1E3A5F',
  roleSenior: '#059669',
  roleCaregiver: '#0284C7',
  roleVolunteer: '#F59E0B',
  roleAdmin: '#374151',
} as const;

// ─── Typography ───────────────────────────────────────────────────────────────
// Large, readable fonts — minimum 16sp for body, 20sp+ for headings
export const FontSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
  emergency: 64, // Emergency button text
} as const;

export const FontWeights = {
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

// ─── Spacing ──────────────────────────────────────────────────────────────────
// Generous spacing for easy touch targets
export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
} as const;

// ─── Border Radius ────────────────────────────────────────────────────────────
export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
} as const;

// ─── Shadows ──────────────────────────────────────────────────────────────────
export const Shadows = {
  sm: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  emergency: {
    shadowColor: Colors.emergency,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
} as const;

// ─── Touch Targets ────────────────────────────────────────────────────────────
// WCAG 2.1 minimum 44x44pt; we use 48x48 for comfort
export const TouchTargets = {
  min: 44,
  comfortable: 48,
  large: 56,
  extraLarge: 64,
  emergency: 180, // Emergency button diameter
} as const;

// ─── Layout ───────────────────────────────────────────────────────────────────
export const Layout = {
  screenWidth: width,
  screenHeight: height,
  isSmallDevice: width < 375,
  isTablet: width > 768,
  paddingHorizontal: Spacing.lg,
  maxContentWidth: 600,
  emergencyButtonSize: Math.min(width * 0.55, 220),
} as const;

// ─── Animation Durations ──────────────────────────────────────────────────────
export const Animations = {
  fast: 150,
  normal: 250,
  slow: 400,
  countdown: 1000,
  pulse: 1500,
} as const;

// ─── Platform Helpers ─────────────────────────────────────────────────────────
export const isIOS = Platform.OS === 'ios';
export const isAndroid = Platform.OS === 'android';
export const statusBarHeight = isIOS ? 44 : 0;
