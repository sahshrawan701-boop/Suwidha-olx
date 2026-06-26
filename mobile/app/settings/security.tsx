import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';

export default function SecurityScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const securityOptions = [
    {
      id: 'password',
      title: 'Change Password',
      description: 'Update your account password regularly',
      icon: 'key' as keyof typeof Ionicons.glyphMap,
      color: Colors.primary,
      action: () => setShowPasswordForm(true),
    },
    {
      id: '2fa',
      title: 'Two-Factor Authentication',
      description: 'Add an extra layer of security to your account',
      icon: 'shield-checkmark' as keyof typeof Ionicons.glyphMap,
      color: Colors.verified,
      action: () => Alert.alert('2FA', 'Two-factor authentication setup coming soon!'),
    },
    {
      id: 'biometric',
      title: 'Biometric Login',
      description: 'Use fingerprint or face recognition to sign in',
      icon: 'finger-print' as keyof typeof Ionicons.glyphMap,
      color: Colors.featured,
      action: () => setBiometricEnabled(!biometricEnabled),
    },
    {
      id: 'sessions',
      title: 'Active Sessions',
      description: 'Manage devices logged into your account',
      icon: 'phone-portrait' as keyof typeof Ionicons.glyphMap,
      color: Colors.active,
      action: () => Alert.alert('Sessions', 'Session management coming soon!'),
    },
  ];

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters long');
      return;
    }

    // Simulate password change
    Alert.alert('Success', 'Password changed successfully', [
      {
        text: 'OK',
        onPress: () => {
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
          setShowPasswordForm(false);
        },
      },
    ]);
  };

  const handleSecurityTip = (tip: string) => {
    Alert.alert('Security Tip', tip);
  };

  const securityTips = [
    'Use a unique password for each account',
    'Enable two-factor authentication when available',
    'Never share your password with anyone',
    'Regularly review your active sessions',
    'Keep your app updated to the latest version',
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Security</Text>
      </View>
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {showPasswordForm ? (
          <View style={styles.passwordFormCard}>
            <Text style={styles.formTitle}>Change Password</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Current Password</Text>
              <TextInput
                style={styles.textInput}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Enter current password"
                secureTextEntry
                placeholderTextColor={Colors.textTertiary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>New Password</Text>
              <TextInput
                style={styles.textInput}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Enter new password"
                secureTextEntry
                placeholderTextColor={Colors.textTertiary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Confirm New Password</Text>
              <TextInput
                style={styles.textInput}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm new password"
                secureTextEntry
                placeholderTextColor={Colors.textTertiary}
              />
            </View>

            <View style={styles.passwordRequirements}>
              <Text style={styles.requirementsTitle}>Password Requirements:</Text>
              <Text style={styles.requirementText}>• At least 8 characters long</Text>
              <Text style={styles.requirementText}>• Include uppercase and lowercase letters</Text>
              <Text style={styles.requirementText}>• Include at least one number</Text>
              <Text style={styles.requirementText}>• Include at least one special character</Text>
            </View>

            <View style={styles.formActions}>
              <TouchableOpacity
                style={[styles.formButton, styles.cancelButton]}
                onPress={() => {
                  setShowPasswordForm(false);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.formButton, styles.saveButton]}
                onPress={handleChangePassword}
              >
                <Text style={styles.saveButtonText}>Update Password</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Security Settings</Text>
            {securityOptions.map((option, index) => (
              <TouchableOpacity
                key={option.id}
                style={[styles.optionRow, index < securityOptions.length - 1 && styles.rowBorder]}
                onPress={option.action}
                activeOpacity={0.7}
              >
                <View style={[styles.iconBox, { backgroundColor: option.color + '18' }]}>
                  <Ionicons name={option.icon} size={20} color={option.color} />
                </View>
                <View style={styles.optionInfo}>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionDescription}>{option.description}</Text>
                </View>
                <View style={styles.optionRight}>
                  {option.id === '2fa' && (
                    <View style={[styles.toggle, twoFactorEnabled && styles.toggleActive]}>
                      <Text style={[styles.toggleText, twoFactorEnabled && styles.toggleTextActive]}>
                        {twoFactorEnabled ? 'ON' : 'OFF'}
                      </Text>
                    </View>
                  )}
                  {option.id === 'biometric' && (
                    <View style={[styles.toggle, biometricEnabled && styles.toggleActive]}>
                      <Text style={[styles.toggleText, biometricEnabled && styles.toggleTextActive]}>
                        {biometricEnabled ? 'ON' : 'OFF'}
                      </Text>
                    </View>
                  )}
                  {option.id !== '2fa' && option.id !== 'biometric' && (
                    <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Security Tips</Text>
          <View style={styles.tipsContainer}>
            {securityTips.map((tip, index) => (
              <TouchableOpacity
                key={index}
                style={styles.tipRow}
                onPress={() => handleSecurityTip(tip)}
                activeOpacity={0.7}
              >
                <Ionicons name="information-circle" size={16} color={Colors.primary} />
                <Text style={styles.tipText}>{tip}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Account Status</Text>
          <View style={styles.statusContainer}>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Account Security Level:</Text>
              <View style={[styles.securityLevel, { backgroundColor: Colors.verifiedBg }]}>
                <Text style={[styles.securityLevelText, { color: Colors.verified }]}>
                  Strong
                </Text>
              </View>
            </View>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Last Password Change:</Text>
              <Text style={styles.statusValue}>30 days ago</Text>
            </View>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Failed Login Attempts:</Text>
              <Text style={styles.statusValue}>0 in last 30 days</Text>
            </View>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Active Sessions:</Text>
              <Text style={styles.statusValue}>2 devices</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primaryDark,
  },
  headerWithBack: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.primary,
    shadowColor: "#1E40AF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 4,
    zIndex: 10,
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600' as const,
    color: Colors.background,
  },
  scrollContent: {
    padding: 16,
    backgroundColor: Colors.white,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionInfo: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 2,
  },
  optionDescription: {
    fontSize: 13,
    color: Colors.textTertiary,
    lineHeight: 18,
  },
  optionRight: {
    alignItems: 'flex-end',
  },
  toggle: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: Colors.borderLight,
  },
  toggleActive: {
    backgroundColor: Colors.verified,
  },
  toggleText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: Colors.textTertiary,
  },
  toggleTextActive: {
    color: Colors.white,
  },
  passwordFormCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.background,
  },
  passwordRequirements: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
  },
  formButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  saveButton: {
    backgroundColor: Colors.primary,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.white,
  },
  tipsContainer: {
    gap: 12,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  tipText: {
    fontSize: 14,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  statusContainer: {
    gap: 12,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    flex: 1,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  securityLevel: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  securityLevelText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
});
