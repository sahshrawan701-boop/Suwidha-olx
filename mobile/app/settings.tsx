import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';

interface SettingToggle {
  id: string;
  label: string;
  description: string;
  iconName: keyof typeof Ionicons.glyphMap;
  color: string;
  value: boolean;
}

interface MenuItem {
  iconName: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  color: string;
  onPress?: () => void;
}

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [toggles, setToggles] = useState<SettingToggle[]>([
    {
      id: 'push',
      label: 'Push Notifications',
      description: 'New messages, price alerts, and listing updates',
      iconName: 'notifications',
      color: Colors.primary,
      value: true,
    },
    {
      id: 'chat_notif',
      label: 'Chat Notifications',
      description: 'Get notified for new messages',
      iconName: 'notifications',
      color: Colors.verified,
      value: true,
    },
    {
      id: 'show_online',
      label: 'Show Online Status',
      description: 'Let others see when you are active',
      iconName: 'eye',
      color: Colors.active,
      value: true,
    },
    {
      id: 'price_alerts',
      label: 'Price Drop Alerts',
      description: 'Get notified when saved items drop in price',
      iconName: 'star',
      color: Colors.featured,
      value: true,
    },
  ]);

  const handleToggle = useCallback((id: string) => {
    setToggles(prev =>
      prev.map(t => t.id === id ? { ...t, value: !t.value } : t)
    );
  }, []);

  const menuItems: MenuItem[] = [
    { iconName: 'globe', label: 'Language', value: 'English', color: Colors.verified },
    { iconName: 'lock-closed', label: 'Privacy Policy', color: Colors.textSecondary, onPress: () => router.push('/settings/privacy-policy' as any) },
    { iconName: 'document-text', label: 'Terms of Service', color: Colors.textSecondary, onPress: () => router.push('/settings/terms-of-service' as any) },
    { iconName: 'shield', label: 'Security', color: Colors.primary, onPress: () => router.push('/settings/security' as any) },
    { iconName: 'mail', label: 'Contact Support', color: Colors.featured, onPress: () => router.push('/settings/contact-support' as any) },
    { iconName: 'help-circle', label: 'FAQ & Help', color: Colors.active, onPress: () => router.push('/settings/faq-help' as any) },
    { iconName: 'phone-portrait', label: 'App Version', value: '2.1.0', color: Colors.textTertiary },
  ];

  const handleClearCache = useCallback(() => {
    Alert.alert('Clear Cache', 'This will remove cached images and data.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => {
        Alert.alert('Done', 'Cache cleared successfully.');
      }},
    ]);
  }, []);

  const handleDeleteAccount = useCallback(() => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive' },
      ]
    );
  }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.sectionLabel}>PREFERENCES</Text>
        <View style={styles.card}>
          {toggles.map((toggle, index) => (
            <View
              key={toggle.id}
              style={[styles.toggleRow, index < toggles.length - 1 && styles.rowBorder]}
            >
              <View style={[styles.iconBox, { backgroundColor: toggle.color + '18' }]}>
                <Ionicons name={toggle.iconName} size={18} color={toggle.color} />
              </View>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>{toggle.label}</Text>
                <Text style={styles.toggleDesc}>{toggle.description}</Text>
              </View>
              <Switch
                value={toggle.value}
                onValueChange={() => handleToggle(toggle.id)}
                trackColor={{ false: Colors.borderLight, true: Colors.primaryLight }}
                thumbColor={toggle.value ? Colors.primary : Colors.textTertiary}
              />
            </View>
          ))}
        </View>

        <Text style={styles.sectionLabel}>GENERAL</Text>
        <View style={styles.card}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.menuRow, index < menuItems.length - 1 && styles.rowBorder]}
              onPress={item.onPress}
              disabled={!item.onPress}
              activeOpacity={0.7}
            >
              <View style={[styles.iconBox, { backgroundColor: item.color + '18' }]}>
                <Ionicons name={item.iconName} size={18} color={item.color} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <View style={styles.menuRight}>
                {item.value && <Text style={styles.menuValue}>{item.value}</Text>}
                {item.onPress && <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionLabel}>DATA</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.menuRow}
            onPress={handleClearCache}
            activeOpacity={0.7}
          >
            <View style={[styles.iconBox, { backgroundColor: Colors.warningBg }]}>
              <Ionicons name="trash" size={18} color={Colors.warning} />
            </View>
            <Text style={styles.menuLabel}>Clear Cache</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.deleteAccountBtn}
          onPress={handleDeleteAccount}
          activeOpacity={0.7}
        >
          <Text style={styles.deleteAccountText}>Delete Account</Text>
        </TouchableOpacity>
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
    padding: 10,
    backgroundColor: Colors.white,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textTertiary,
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleInfo: {
    flex: 1,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  toggleDesc: {
    fontSize: 11,
    color: Colors.textTertiary,
    marginTop: 1,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  menuLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.text,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  menuValue: {
    fontSize: 13,
    color: Colors.textTertiary,
  },
  deleteAccountBtn: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 8,
    backgroundColor: Colors.danger,
    borderRadius: 12,
  },
  deleteAccountText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.white,
  },
});
