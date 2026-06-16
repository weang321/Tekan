// VeteranSupportScreen — Wellness checks, veteran contacts, community resources
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  Linking,
} from 'react-native';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { VeteranSupportContact, CommunityResource, WellnessCheck } from '../types';

const VETERAN_CONTACTS: VeteranSupportContact[] = [
  { id: 'vc_1', name: 'VA Crisis Line', organization: 'Veterans Affairs', phone: '988 (Press 1)', type: 'crisis_line' },
  { id: 'vc_2', name: 'Veterans Helpline', organization: 'National Veterans Foundation', phone: '1-877-927-8387', type: 'va_hotline' },
  { id: 'vc_3', name: 'Peer Support', organization: 'Veterans Peer Network', phone: '1-888-777-4443', type: 'peer_support' },
];

const COMMUNITY_RESOURCES: CommunityResource[] = [
  { id: 'cr_1', name: 'Veterans Affairs Clinic', description: 'Healthcare services for veterans', category: 'Healthcare', phone: '+1-800-555-0100', address: '123 Veteran Blvd' },
  { id: 'cr_2', name: 'Veteran Housing Program', description: 'Transitional housing assistance', category: 'Housing', phone: '+1-800-555-0200' },
  { id: 'cr_3', name: 'Veteran Employment Center', description: 'Job placement and career counseling', category: 'Employment', website: 'https://www.example.com' },
  { id: 'cr_4', name: 'Mental Health Support', description: 'Counseling and therapy for PTSD', category: 'Mental Health', phone: '+1-800-555-0300' },
];

export function VeteranSupportScreen({ navigation }: any) {
  const [wellnessRequested, setWellnessRequested] = useState(false);

  const handleWellnessCheck = () => {
    Alert.alert(
      'Request Wellness Check',
      'A volunteer or caregiver will be notified to check on you. Is this an emergency?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, Emergency',
          style: 'destructive',
          onPress: () => navigation.navigate('Countdown', { incidentId: '' }),
        },
        {
          text: 'No, Just a Check',
          onPress: () => {
            setWellnessRequested(true);
            Alert.alert('Wellness Check Requested', 'Someone will check on you within 30 minutes.');
          },
        },
      ]
    );
  };

  const handleCall = (phone: string) => {
    const cleaned = phone.replace(/[^0-9+]/g, '');
    Linking.openURL(`tel:${cleaned}`).catch(() => {
      Alert.alert('Cannot Call', 'Unable to open phone dialer.');
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerIcon}>🎖️</Text>
          <Text style={styles.headerTitle}>Veteran Support</Text>
          <Text style={styles.headerSubtitle}>Resources, contacts, and wellness services</Text>
        </View>

        {/* Wellness Check Button */}
        <TouchableOpacity
          style={[styles.wellnessButton, wellnessRequested && styles.wellnessButtonDone]}
          onPress={handleWellnessCheck}
          disabled={wellnessRequested}
          activeOpacity={0.8}
        >
          <Text style={styles.wellnessIcon}>{wellnessRequested ? '✅' : '💚'}</Text>
          <View style={styles.wellnessText}>
            <Text style={styles.wellnessTitle}>
              {wellnessRequested ? 'Check Requested' : 'Request Wellness Check'}
            </Text>
            <Text style={styles.wellnessSubtitle}>
              {wellnessRequested
                ? 'Someone will check on you soon'
                : 'A volunteer or caregiver will verify you are safe'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Veteran Support Contacts */}
        <Text style={styles.sectionTitle}>Support Contacts</Text>
        {VETERAN_CONTACTS.map((contact) => (
          <TouchableOpacity
            key={contact.id}
            style={styles.contactCard}
            onPress={() => handleCall(contact.phone)}
            activeOpacity={0.7}
          >
            <View style={styles.contactIcon}>
              <Text style={styles.contactIconText}>
                {contact.type === 'crisis_line' ? '🆘' : contact.type === 'va_hotline' ? '📞' : '🤝'}
              </Text>
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactName}>{contact.name}</Text>
              <Text style={styles.contactOrg}>{contact.organization}</Text>
              <Text style={styles.contactPhone}>{contact.phone}</Text>
            </View>
            <Text style={styles.callArrow}>📞</Text>
          </TouchableOpacity>
        ))}

        {/* Community Resources */}
        <Text style={styles.sectionTitle}>Community Resources</Text>
        {COMMUNITY_RESOURCES.map((resource) => (
          <View key={resource.id} style={styles.resourceCard}>
            <View style={styles.resourceHeader}>
              <Text style={styles.resourceName}>{resource.name}</Text>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{resource.category}</Text>
              </View>
            </View>
            <Text style={styles.resourceDesc}>{resource.description}</Text>
            <View style={styles.resourceActions}>
              {resource.phone && (
                <TouchableOpacity
                  style={styles.resourceBtn}
                  onPress={() => handleCall(resource.phone!)}
                >
                  <Text style={styles.resourceBtnText}>📞 Call</Text>
                </TouchableOpacity>
              )}
              {resource.address && (
                <Text style={styles.resourceAddr}>📍 {resource.address}</Text>
              )}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  header: { alignItems: 'center', marginBottom: Spacing['2xl'] },
  headerIcon: { fontSize: 48, marginBottom: Spacing.md },
  headerTitle: { fontSize: FontSizes['2xl'], fontWeight: FontWeights.bold, color: Colors.primary },
  headerSubtitle: { fontSize: FontSizes.base, color: Colors.textSecondary, marginTop: Spacing.xs },
  wellnessButton: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.xl, padding: Spacing.xl, marginBottom: Spacing['2xl'],
    borderWidth: 2, borderColor: Colors.success,
  },
  wellnessButtonDone: { opacity: 0.7 },
  wellnessIcon: { fontSize: 36, marginRight: Spacing.lg },
  wellnessText: { flex: 1 },
  wellnessTitle: { fontSize: FontSizes.lg, fontWeight: FontWeights.bold, color: Colors.success },
  wellnessSubtitle: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: 2 },
  sectionTitle: { fontSize: FontSizes.xl, fontWeight: FontWeights.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  contactCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl, padding: Spacing.lg, marginBottom: Spacing.md, ...Shadows.sm,
  },
  contactIcon: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.primary + '20',
    alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
  },
  contactIconText: { fontSize: 22 },
  contactInfo: { flex: 1 },
  contactName: { fontSize: FontSizes.base, fontWeight: FontWeights.bold, color: Colors.textPrimary },
  contactOrg: { fontSize: FontSizes.sm, color: Colors.textSecondary },
  contactPhone: { fontSize: FontSizes.base, color: Colors.primary, fontWeight: FontWeights.medium, marginTop: 2 },
  callArrow: { fontSize: 24 },
  resourceCard: {
    backgroundColor: Colors.card, borderRadius: BorderRadius.xl, padding: Spacing.lg,
    marginBottom: Spacing.md, ...Shadows.sm,
  },
  resourceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  resourceName: { fontSize: FontSizes.base, fontWeight: FontWeights.bold, color: Colors.textPrimary, flex: 1 },
  categoryBadge: { backgroundColor: Colors.infoLight, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.sm },
  categoryText: { fontSize: FontSizes.xs, color: Colors.info, fontWeight: FontWeights.bold },
  resourceDesc: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: Spacing.xs },
  resourceActions: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.sm, gap: Spacing.md },
  resourceBtn: { backgroundColor: Colors.primary + '15', paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.md },
  resourceBtnText: { fontSize: FontSizes.sm, color: Colors.primary, fontWeight: FontWeights.semibold },
  resourceAddr: { fontSize: FontSizes.sm, color: Colors.textSecondary },
});
