// ContactCard — Displays an emergency contact with call/message/action buttons
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { EmergencyContact } from '../types';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { formatPhone } from '../utils/helpers';

interface ContactCardProps {
  contact: EmergencyContact;
  onPress?: () => void;
  onCall?: () => void;
  onEdit?: () => void;
  onRemove?: () => void;
  onSetPrimary?: () => void;
}

export function ContactCard({
  contact,
  onPress,
  onCall,
  onEdit,
  onRemove,
  onSetPrimary,
}: ContactCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.card, contact.isPrimary && styles.cardPrimary]}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${contact.name}, ${contact.relationship}${contact.isPrimary ? ', Primary contact' : ''}`}
    >
      {/* Avatar */}
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {contact.name.charAt(0).toUpperCase()}
        </Text>
      </View>

      {/* Contact info */}
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {contact.name}
          </Text>
          {contact.isPrimary && (
            <View style={styles.primaryBadge}>
              <Text style={styles.primaryBadgeText}>PRIMARY</Text>
            </View>
          )}
        </View>
        <Text style={styles.relationship}>{contact.relationship}</Text>
        <Text style={styles.phone}>{formatPhone(contact.phone)}</Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        {onCall && (
          <TouchableOpacity
            onPress={onCall}
            style={styles.actionButton}
            accessibilityLabel={`Call ${contact.name}`}
          >
            <Text style={styles.actionIcon}>📞</Text>
          </TouchableOpacity>
        )}
        {onEdit && (
          <TouchableOpacity
            onPress={onEdit}
            style={styles.actionButton}
            accessibilityLabel={`Edit ${contact.name}`}
          >
            <Text style={styles.actionIcon}>✏️</Text>
          </TouchableOpacity>
        )}
        {!contact.isPrimary && onSetPrimary && (
          <TouchableOpacity
            onPress={onSetPrimary}
            style={styles.actionButton}
            accessibilityLabel={`Set ${contact.name} as primary`}
          >
            <Text style={styles.actionIcon}>⭐</Text>
          </TouchableOpacity>
        )}
        {onRemove && (
          <TouchableOpacity
            onPress={onRemove}
            style={[styles.actionButton, styles.removeButton]}
            accessibilityLabel={`Remove ${contact.name}`}
          >
            <Text style={styles.removeIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  cardPrimary: {
    borderWidth: 2,
    borderColor: Colors.emergency,
    backgroundColor: Colors.emergencyLight,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    color: Colors.white,
    fontSize: FontSizes['2xl'],
    fontWeight: FontWeights.bold,
  },
  info: {
    flex: 1,
    marginRight: Spacing.md,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  name: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    flexShrink: 1,
  },
  primaryBadge: {
    backgroundColor: Colors.emergency,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    marginLeft: Spacing.sm,
  },
  primaryBadgeText: {
    color: Colors.white,
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.bold,
    letterSpacing: 0.5,
  },
  relationship: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  phone: {
    fontSize: FontSizes.base,
    color: Colors.textPrimary,
    fontWeight: FontWeights.medium,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    fontSize: 18,
  },
  removeButton: {
    backgroundColor: Colors.dangerLight,
  },
  removeIcon: {
    fontSize: 16,
    color: Colors.danger,
    fontWeight: FontWeights.bold,
  },
});
