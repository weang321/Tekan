// EmergencyContactsScreen — Manage emergency contacts (add, edit, remove, set primary)
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  SafeAreaView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { ContactCard } from '../components/ContactCard';
import { EmergencyContact } from '../types';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { isValidPhone, formatPhone } from '../utils/helpers';

export function EmergencyContactsScreen({ navigation }: any) {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingContact, setEditingContact] = useState<EmergencyContact | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    relationship: '',
    isPrimary: false,
  });

  // In production: fetch contacts from Firestore
  // useEffect(() => {
  //   loadContacts();
  // }, []);

  const handleAdd = () => {
    setEditingContact(null);
    setFormData({ name: '', phone: '', email: '', relationship: '', isPrimary: contacts.length === 0 });
    setShowForm(true);
  };

  const handleEdit = (contact: EmergencyContact) => {
    setEditingContact(contact);
    setFormData({
      name: contact.name,
      phone: contact.phone,
      email: contact.email || '',
      relationship: contact.relationship,
      isPrimary: contact.isPrimary,
    });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      Alert.alert('Required', 'Please enter a name.');
      return;
    }
    if (!isValidPhone(formData.phone)) {
      Alert.alert('Invalid Phone', 'Please enter a valid phone number.');
      return;
    }
    if (!formData.relationship.trim()) {
      Alert.alert('Required', 'Please enter the relationship (e.g., Parent, Spouse).');
      return;
    }

    const newContact: EmergencyContact = {
      id: editingContact?.id || `contact_${Date.now()}`,
      userId: user?.id || '',
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim() || undefined,
      relationship: formData.relationship.trim(),
      isPrimary: formData.isPrimary,
      isCaregiver: false,
      createdAt: editingContact?.createdAt || new Date().toISOString(),
    };

    if (editingContact) {
      setContacts(contacts.map((c) => (c.id === editingContact.id ? newContact : c)));
    } else {
      // If setting as primary, unset others
      const updated = formData.isPrimary
        ? contacts.map((c) => ({ ...c, isPrimary: false }))
        : contacts;
      setContacts([...updated, newContact]);
    }

    setShowForm(false);
  };

  const handleRemove = (contact: EmergencyContact) => {
    Alert.alert('Remove Contact', `Remove ${contact.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          setContacts(contacts.filter((c) => c.id !== contact.id));
        },
      },
    ]);
  };

  const handleSetPrimary = (contact: EmergencyContact) => {
    setContacts(
      contacts.map((c) => ({
        ...c,
        isPrimary: c.id === contact.id,
      }))
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Emergency Contacts</Text>
          <Text style={styles.subtitle}>
            {contacts.length} contact{contacts.length !== 1 ? 's' : ''} •{' '}
            These people will be alerted during an emergency
          </Text>
        </View>

        {/* Contact list */}
        <FlatList
          data={contacts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ContactCard
              contact={item}
              onCall={() => Alert.alert('Call', `Calling ${item.phone}...`)}
              onEdit={() => handleEdit(item)}
              onRemove={() => handleRemove(item)}
              onSetPrimary={() => handleSetPrimary(item)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📞</Text>
              <Text style={styles.emptyTitle}>No contacts yet</Text>
              <Text style={styles.emptyText}>
                Add emergency contacts who will be notified when you activate Tekan.
              </Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
        />

        {/* Add button */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAdd}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Add emergency contact"
        >
          <Text style={styles.addButtonText}>+ ADD CONTACT</Text>
        </TouchableOpacity>

        {/* Contact Form Modal */}
        <Modal visible={showForm} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                {editingContact ? 'Edit Contact' : 'New Contact'}
              </Text>

              <TextInput
                style={styles.modalInput}
                placeholder="Full Name *"
                placeholderTextColor={Colors.textMuted}
                value={formData.name}
                onChangeText={(v) => setFormData({ ...formData, name: v })}
                fontSize={FontSizes.lg}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Phone Number *"
                placeholderTextColor={Colors.textMuted}
                value={formData.phone}
                onChangeText={(v) => setFormData({ ...formData, phone: v })}
                keyboardType="phone-pad"
                fontSize={FontSizes.lg}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Email (optional)"
                placeholderTextColor={Colors.textMuted}
                value={formData.email}
                onChangeText={(v) => setFormData({ ...formData, email: v })}
                keyboardType="email-address"
                fontSize={FontSizes.lg}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Relationship * (e.g., Parent, Spouse, Friend)"
                placeholderTextColor={Colors.textMuted}
                value={formData.relationship}
                onChangeText={(v) => setFormData({ ...formData, relationship: v })}
                fontSize={FontSizes.lg}
              />

              {/* Primary toggle */}
              <TouchableOpacity
                style={styles.primaryToggle}
                onPress={() =>
                  setFormData({ ...formData, isPrimary: !formData.isPrimary })
                }
              >
                <View
                  style={[
                    styles.checkbox,
                    formData.isPrimary && styles.checkboxChecked,
                  ]}
                >
                  {formData.isPrimary && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.primaryLabel}>Set as primary contact</Text>
              </TouchableOpacity>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancel}
                  onPress={() => setShowForm(false)}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalSave}
                  onPress={handleSave}
                >
                  <Text style={styles.modalSaveText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
    padding: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: FontSizes['2xl'],
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: FontSizes.base,
    color: Colors.textSecondary,
  },
  listContent: {
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: 'center',
    padding: Spacing['4xl'],
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontSize: FontSizes.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  addButton: {
    position: 'absolute',
    bottom: Spacing.xl,
    left: Spacing.lg,
    right: Spacing.lg,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    ...Shadows.md,
  },
  addButtonText: {
    color: Colors.white,
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    letterSpacing: 1,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: BorderRadius['2xl'],
    borderTopRightRadius: BorderRadius['2xl'],
    padding: Spacing.xl,
    paddingBottom: Spacing['3xl'],
  },
  modalTitle: {
    fontSize: FontSizes['2xl'],
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xl,
  },
  modalInput: {
    backgroundColor: Colors.gray100,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: FontSizes.lg,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  primaryToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
    padding: Spacing.md,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.gray300,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkmark: {
    color: Colors.white,
    fontWeight: FontWeights.bold,
    fontSize: 16,
  },
  primaryLabel: {
    fontSize: FontSizes.lg,
    color: Colors.textPrimary,
    fontWeight: FontWeights.medium,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  modalCancel: {
    flex: 1,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    borderColor: Colors.gray300,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textSecondary,
  },
  modalSave: {
    flex: 1,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  modalSaveText: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.white,
  },
});
