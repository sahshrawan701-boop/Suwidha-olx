import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';

type ReportReason = {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
};

const REPORT_REASONS: ReportReason[] = [
  { id: 'scam', label: 'Scam or fraud', icon: 'shield-checkmark', description: 'This listing appears to be a scam' },
  { id: 'duplicate', label: 'Duplicate listing', icon: 'copy', description: 'This listing has been posted multiple times' },
  { id: 'inappropriate', label: 'Inappropriate content', icon: 'ban', description: 'Contains offensive or prohibited content' },
  { id: 'wrong_category', label: 'Wrong category', icon: 'warning', description: 'Listed in the wrong category' },
];

export default function ReportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!selectedReason) return;
    setSubmitted(true);
    setTimeout(() => {
      router.back();
    }, 2000);
  };

  if (submitted) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.headerWithBack}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Report Listing</Text>
        </View>
        <View style={styles.successContainer}>
          <View style={styles.successCircle}>
            <Ionicons name="checkmark" size={32} color={Colors.white} />
          </View>
          <Text style={styles.successTitle}>Report Submitted</Text>
          <Text style={styles.successSubtitle}>
            Thank you. Our team will review this listing within 24 hours.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Report Listing</Text>
      </View>
      <View style={[styles.content, { paddingBottom: insets.bottom }]}>
        <Text style={styles.heading}>Why are you reporting this listing?</Text>
        <Text style={styles.subheading}>Select the reason that best describes the issue</Text>

        {REPORT_REASONS.map(reason => (
          <TouchableOpacity
            key={reason.id}
            style={[styles.reasonCard, selectedReason === reason.id && styles.reasonCardSelected]}
            onPress={() => setSelectedReason(reason.id)}
            activeOpacity={0.7}
          >
            <View style={[styles.reasonIcon, selectedReason === reason.id && styles.reasonIconSelected]}>
              <Ionicons name={reason.icon} size={20} color={selectedReason === reason.id ? Colors.white : Colors.danger} />
            </View>
            <View style={styles.reasonInfo}>
              <Text style={styles.reasonLabel}>{reason.label}</Text>
              <Text style={styles.reasonDescription}>{reason.description}</Text>
            </View>
            {selectedReason === reason.id && (
              <View style={styles.checkCircle}>
                <Ionicons name="checkmark" size={14} color={Colors.white} />
              </View>
            )}
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.submitButton, !selectedReason && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={!selectedReason}
          activeOpacity={0.8}
        >
          <Text style={styles.submitText}>Submit Report</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  headerWithBack: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#f9faf9',
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600' as const,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  content: {
    flex: 1,
    padding: 20,
    backgroundColor: Colors.white,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  subheading: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  reasonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginBottom: 10,
    gap: 12,
  },
  reasonCardSelected: {
    borderColor: Colors.danger,
    backgroundColor: Colors.dangerBg,
  },
  reasonIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dangerBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reasonIconSelected: {
    backgroundColor: Colors.danger,
  },
  reasonInfo: {
    flex: 1,
  },
  reasonLabel: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  reasonDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButton: {
    backgroundColor: Colors.danger,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  successContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  successCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 6,
  },
  successSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
