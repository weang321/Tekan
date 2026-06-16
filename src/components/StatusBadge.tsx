// StatusBadge — Displays incident/alert status with appropriate color coding
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius } from '../constants/theme';

type BadgeVariant =
  | 'active'
  | 'responding'
  | 'resolved'
  | 'cancelled'
  | 'pending'
  | 'accepted'
  | 'declined'
  | 'on_scene'
  | 'available'
  | 'offline'
  | 'critical'
  | 'high'
  | 'medium'
  | 'low'
  | 'info';

interface StatusBadgeProps {
  status: BadgeVariant;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showDot?: boolean;
}

const variantConfig: Record<BadgeVariant, { bg: string; text: string; label: string; dot?: boolean }> = {
  active: { bg: Colors.dangerLight, text: Colors.danger, label: 'ACTIVE', dot: true },
  responding: { bg: Colors.warningLight, text: Colors.warning, label: 'RESPONDING', dot: true },
  resolved: { bg: Colors.successLight, text: Colors.success, label: 'RESOLVED' },
  cancelled: { bg: Colors.gray200, text: Colors.gray600, label: 'CANCELLED' },
  pending: { bg: Colors.warningLight, text: Colors.warning, label: 'PENDING', dot: true },
  accepted: { bg: Colors.infoLight, text: Colors.info, label: 'ACCEPTED' },
  declined: { bg: Colors.gray200, text: Colors.gray600, label: 'DECLINED' },
  on_scene: { bg: Colors.successLight, text: Colors.success, label: 'ON SCENE', dot: true },
  available: { bg: Colors.successLight, text: Colors.success, label: 'AVAILABLE', dot: true },
  offline: { bg: Colors.gray200, text: Colors.gray500, label: 'OFFLINE' },
  critical: { bg: '#7C2D12', text: Colors.white, label: 'CRITICAL' },
  high: { bg: Colors.dangerLight, text: Colors.danger, label: 'HIGH' },
  medium: { bg: Colors.warningLight, text: '#92400E', label: 'MEDIUM' },
  low: { bg: Colors.infoLight, text: Colors.info, label: 'LOW' },
  info: { bg: Colors.infoLight, text: Colors.info, label: 'INFO' },
};

const sizeConfig = {
  sm: { px: 6, py: 2, fontSize: 10, dotSize: 6 },
  md: { px: 10, py: 4, fontSize: 12, dotSize: 8 },
  lg: { px: 14, py: 6, fontSize: 14, dotSize: 10 },
};

export function StatusBadge({
  status,
  label,
  size = 'md',
  showDot = true,
}: StatusBadgeProps) {
  const config = variantConfig[status] || variantConfig.info;
  const sizes = sizeConfig[size];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: config.bg,
          paddingHorizontal: sizes.px,
          paddingVertical: sizes.py,
        },
      ]}
    >
      {showDot && config.dot && (
        <View
          style={[
            styles.dot,
            {
              width: sizes.dotSize,
              height: sizes.dotSize,
              borderRadius: sizes.dotSize / 2,
              backgroundColor: config.text,
            },
          ]}
        />
      )}
      <Text
        style={[
          styles.text,
          {
            color: config.text,
            fontSize: sizes.fontSize,
          },
        ]}
      >
        {label || config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  dot: {
    marginRight: Spacing.xs,
  },
  text: {
    fontWeight: FontWeights.bold,
    letterSpacing: 0.5,
  },
});
