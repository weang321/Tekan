// ProfileSettingsScreen — User profile, privacy settings, 2FA, consent management
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  SafeAreaView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { getRoleDisplayName } from '../utils/helpers';

export function ProfileSettingsScreen({ navigation }: any) {
  const { user, logout, updateProfile } = useAuth();
  const [locationConsent, setLocationConsent] = useState(user?.locationSharingConsent || false);
  const [audioConsent, setAudioConsent] = useState(user?.audioRecordingConsent || false);
  const [twoFactor, setTwoFactor] = useState(user?.twoFactorEnabled || false);

  const handleToggleLocation = async (value: boolean) => {
    setLocationConsent(value);
    await updateProfile({ locationSharingConsent: value });
  };

  const handleToggleAudio = async (value: boolean) => {
    if (value) {
      Alert.alert(
        'Audio Recording Consent',
        'When enabled, Tekan will automatically record audio during emergencies and save it securely. This evidence can be accessed by you and authorized caregivers.',
        [
          { text: 'Cancel', style: 'cancel', onPress: () => setAudioConsent(false) },
          { text: 'I Consent', onPress: () => { setAudioConsent(true); updateProfile({ audioRecordingConsent: true }); } },
        ]
      );
    } else {
      setAudioConsent(false);
      await updateProfile({ audioRecordingConsent: false });
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  const settingsSections = [
    {
      title: 'Profile',
      items: [
        { icon: '👤', label: 'Name', value: user?.displayName || '—', action: () => {} },
        { icon: '📧', label: 'Email', value: user?.email || '—', action: () => {} },
        { icon: '📱', label: 'Phone', value: user?.phone || '—', action: () => {} },
        { icon: '🏷️', label: 'Role', value: getRoleDisplayName(user?.role || 'senior'), action: () => navigation.navigate('RoleSelection') },
      ],
    },
    {
      title: 'Privacy & Security',
      items: [],
      toggles: [
        { icon: '📍', label: 'Location Sharing', description: 'Share GPS during emergencies', value: locationConsent, onToggle: handleToggleLocation },
        { icon: '🎙️', label: 'Audio Recording', description: 'Record audio during emergencies', value: audioConsent, onToggle: handleToggleAudio },
        { icon: '🔐', label: 'Two-Factor Auth', description: 'Extra security for your account', value: twoFactor, onToggle: (v: boolean) => setTwoFactor(v) },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.displayName?.charAt(0) || '?'}</Text>
          </View>
          <Text style={styles.profileName}>{user?.displayName || 'User'}</Text>
          <Text style={styles.profileRole}>{getRoleDisplayName(user?.role || 'senior')}</Text>
        </View>

        {/* Settings Sections */}
        {settingsSections.map((section, si) => (
          <View key={si} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionCard}>
              {section.items?.map((item, ii) => (
                <TouchableOpacity
                  key={ii}
                  style={[styles.settingRow, ii > 0 && styles.settingRowBorder]}
                  onPress={item.action}
                >
                  <Text style={styles.settingIcon}>{item.icon}</Text>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingLabel}>{item.label}</Text>
                    <Text style={styles.settingValue}>{item.value}</Text>
                  </View>
                  <Text style={styles.settingArrow}>›</Text>
                </TouchableOpacity>
              ))}
              {section.toggles?.map((toggle, ti) => (
                <View key={ti} style={[styles.settingRow, ti > 0 && styles.settingRowBorder]}>
                  <Text style={styles.settingIcon}>{toggle.icon}</Text>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingLabel}>{toggle.label}</Text>
                    <Text style={styles.settingDescription}>{toggle.description}</Text>
                  </View>
                  <Switch
                    value={toggle.value}
                    onValueChange={toggle.onToggle}
                    trackColor={{ false: Colors.gray300, true: Colors.primary }}
                    thumbColor={Colors.white}
                  />
                </View>
              ))}
            </View>
          </View>
        ))}

        {/* Quick Links */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>More</Text>
          <View style={styles.sectionCard}>
            <TouchableOpacity style={styles.settingRow} onPress={() => navigation.navigate('IncidentHistory')}>
              <Text style={styles.settingIcon}>📋</Text>
              <Text style={styles.settingLabelFlex}>Incident History</Text>
              <Text style={styles.settingArrow}>›</Text>
            </TouchableOpacity>
            {user?.role === 'veteran' && (
              <TouchableOpacity style={[styles.settingRow, styles.settingRowBorder]} onPress={() => navigation.navigate('VeteranSupport')}>
                <Text style={styles.settingIcon}>🎖️</Text>
                <Text style={styles.settingLabelFlex}>Veteran Support</Text>
                <Text style={styles.settingArrow}>›</Text>
              </TouchableOpacity>
            )}
            {user?.role === 'admin' && (
              <TouchableOpacity style={[styles.settingRow, styles.settingRowBorder]} onPress={() => navigation.navigate('AdminDashboard')}>
                <Text style={styles.settingIcon}>🛡️</Text>
                <Text style={styles.settingLabelFlex}>Admin Dashboard</Text>
                <Text style={styles.settingArrow}>›</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Sign Out */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Tekan v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  profileHeader: { alignItems: 'center', marginBottom: Spacing['2xl'], paddingTop: Spacing.md },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md,
  },
  avatarText: { color: Colors.white, fontSize: FontSizes['3xl'], fontWeight: FontWeights.bold },
  profileName: { fontSize: FontSizes['2xl'], fontWeight: FontWeights.bold, color: Colors.textPrimary },
  profileRole: { fontSize: FontSizes.base, color: Colors.textSecondary, marginTop: Spacing.xs },
  section: { marginBottom: Spacing.xl },
  sectionTitle: { fontSize: FontSizes.lg, fontWeight: FontWeights.bold, color: Colors.textPrimary, marginBottom: Spacing.md, marginLeft: Spacing.xs },
  sectionCard: { backgroundColor: Colors.card, borderRadius: BorderRadius.xl, ...Shadows.sm, overflow: 'hidden' },
  settingRow: {
    flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, minHeight: 56,
  },
  settingRowBorder: { borderTopWidth: 1, borderTopColor: Colors.gray100 },
  settingIcon: { fontSize: 22, marginRight: Spacing.md },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: FontSizes.base, fontWeight: FontWeights.medium, color: Colors.textPrimary },
  settingValue: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: 2 },
  settingDescription: { fontSize: FontSizes.xs, color: Colors.textMuted, marginTop: 2 },
  settingLabelFlex: { flex: 1, fontSize: FontSizes.base, fontWeight: FontWeights.medium, color: Colors.textPrimary },
  settingArrow: { fontSize: FontSizes['2xl'], color: Colors.textMuted, marginLeft: Spacing.sm },
  logoutButton: {
    backgroundColor: Colors.dangerLight, borderRadius: BorderRadius.lg, paddingVertical: Spacing.lg,
    alignItems: 'center', marginTop: Spacing.md,
  },
  logoutText: { color: Colors.danger, fontSize: FontSizes.lg, fontWeight: FontWeights.bold },
  version: { textAlign: 'center', color: Colors.textMuted, fontSize: FontSizes.sm, marginTop: Spacing.xl },
});
