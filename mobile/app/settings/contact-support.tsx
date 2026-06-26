import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Linking,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';

export default function ContactSupportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const supportCategories = [
    {
      id: 'technical',
      title: 'Technical Issues',
      description: 'App crashes, bugs, or performance problems',
      icon: 'bug' as keyof typeof Ionicons.glyphMap,
      color: Colors.danger,
    },
    {
      id: 'account',
      title: 'Account Issues',
      description: 'Login problems, profile updates, verification',
      icon: 'person' as keyof typeof Ionicons.glyphMap,
      color: Colors.primary,
    },
    {
      id: 'listing',
      title: 'Listing Problems',
      description: 'Posting issues, listing management, reporting',
      icon: 'list' as keyof typeof Ionicons.glyphMap,
      color: Colors.featured,
    },
    {
      id: 'payment',
      title: 'Payment & Transactions',
      description: 'Payment processing, refunds, transaction disputes',
      icon: 'card' as keyof typeof Ionicons.glyphMap,
      color: Colors.verified,
    },
    {
      id: 'safety',
      title: 'Safety & Security',
      description: 'Fraud reports, suspicious activity, account security',
      icon: 'shield' as keyof typeof Ionicons.glyphMap,
      color: Colors.warning,
    },
    {
      id: 'general',
      title: 'General Inquiry',
      description: 'Other questions, feedback, suggestions',
      icon: 'chatbubble' as keyof typeof Ionicons.glyphMap,
      color: Colors.active,
    },
  ];

  const contactMethods = [
    {
      id: 'email',
      title: 'Email Support',
      description: 'Get help via email within 24 hours',
      icon: 'mail' as keyof typeof Ionicons.glyphMap,
      color: Colors.primary,
      action: () => Linking.openURL('mailto:support@suwidha-olx.com'),
      value: 'support@suwidha-olx.com',
    },
    {
      id: 'phone',
      title: 'Phone Support',
      description: 'Call us for immediate assistance',
      icon: 'call' as keyof typeof Ionicons.glyphMap,
      color: Colors.verified,
      action: () => Linking.openURL('tel:+919876543210'),
      value: '+91-98765-43210',
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp Support',
      description: 'Chat with us on WhatsApp',
      icon: 'logo-whatsapp' as keyof typeof Ionicons.glyphMap,
      color: '#25D366',
      action: () => Linking.openURL('https://wa.me/919876543210'),
      value: 'Chat Now',
    },
    {
      id: 'chat',
      title: 'Live Chat',
      description: 'Chat with our support team',
      icon: 'chatbubble-ellipses' as keyof typeof Ionicons.glyphMap,
      color: Colors.active,
      action: () => Alert.alert('Live Chat', 'Live chat feature coming soon!'),
      value: 'Available 9 AM - 6 PM',
    },
  ];

  const handleSubmit = () => {
    if (!selectedCategory) {
      Alert.alert('Error', 'Please select a support category');
      return;
    }

    if (!subject.trim()) {
      Alert.alert('Error', 'Please enter a subject');
      return;
    }

    if (!message.trim()) {
      Alert.alert('Error', 'Please enter your message');
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      Alert.alert(
        'Support Request Submitted',
        'We\'ll get back to you within 24 hours. Your ticket ID is #SUP' + Math.floor(Math.random() * 100000),
        [
          {
            text: 'OK',
            onPress: () => {
              setSelectedCategory('');
              setSubject('');
              setMessage('');
            },
          },
        ]
      );
    }, 2000);
  };

  const handleEmergencyContact = () => {
    Alert.alert(
      'Emergency Support',
      'For urgent issues involving safety, fraud, or illegal activities, please contact our emergency hotline immediately.',
      [
        {
          text: 'Call Emergency',
          onPress: () => Linking.openURL('tel:+918888888888'),
          style: 'destructive',
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Contact Support</Text>
      </View>
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>How can we help you?</Text>
          <View style={styles.categoriesGrid}>
            {supportCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryCard,
                  selectedCategory === category.id && styles.categoryCardSelected,
                ]}
                onPress={() => setSelectedCategory(category.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.categoryIcon, { backgroundColor: category.color + '18' }]}>
                  <Ionicons name={category.icon} size={24} color={category.color} />
                </View>
                <Text style={styles.categoryTitle}>{category.title}</Text>
                <Text style={styles.categoryDescription}>{category.description}</Text>
                {selectedCategory === category.id && (
                  <View style={styles.selectedIndicator}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.verified} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Send us a message</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Subject</Text>
            <TextInput
              style={styles.textInput}
              value={subject}
              onChangeText={setSubject}
              placeholder="Brief description of your issue"
              placeholderTextColor={Colors.textTertiary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Message</Text>
            <TextInput
              style={[styles.textInput, styles.messageInput]}
              value={message}
              onChangeText={setMessage}
              placeholder="Please provide detailed information about your issue..."
              placeholderTextColor={Colors.textTertiary}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? 'Submitting...' : 'Send Message'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Contact Methods</Text>
          {contactMethods.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[styles.contactRow, styles.rowBorder]}
              onPress={method.action}
              activeOpacity={0.7}
            >
              <View style={[styles.contactIcon, { backgroundColor: method.color + '18' }]}>
                <Ionicons name={method.icon} size={20} color={method.color} />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactTitle}>{method.title}</Text>
                <Text style={styles.contactDescription}>{method.description}</Text>
              </View>
              <View style={styles.contactRight}>
                <Text style={styles.contactValue}>{method.value}</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Emergency Support</Text>
          <View style={styles.emergencyContainer}>
            <View style={styles.emergencyIcon}>
              <Ionicons name="warning" size={32} color={Colors.danger} />
            </View>
            <Text style={styles.emergencyTitle}>Need Immediate Help?</Text>
            <Text style={styles.emergencyDescription}>
              For urgent safety concerns, fraud reports, or illegal activities, contact our 
              emergency support team 24/7.
            </Text>
            <TouchableOpacity
              style={styles.emergencyButton}
              onPress={handleEmergencyContact}
              activeOpacity={0.8}
            >
              <Ionicons name="call" size={18} color={Colors.white} />
              <Text style={styles.emergencyButtonText}>Emergency Hotline</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Support Hours</Text>
          <View style={styles.hoursContainer}>
            <View style={styles.hoursRow}>
              <Text style={styles.hoursDay}>Monday - Friday</Text>
              <Text style={styles.hoursTime}>9:00 AM - 6:00 PM</Text>
            </View>
            <View style={styles.hoursRow}>
              <Text style={styles.hoursDay}>Saturday</Text>
              <Text style={styles.hoursTime}>10:00 AM - 4:00 PM</Text>
            </View>
            <View style={styles.hoursRow}>
              <Text style={styles.hoursDay}>Sunday</Text>
              <Text style={styles.hoursTime}>Closed</Text>
            </View>
            <View style={[styles.hoursRow, styles.emergencyHours]}>
              <Text style={styles.hoursDay}>Emergency Support</Text>
              <Text style={styles.hoursTime}>24/7 Available</Text>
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
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: '48%',
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  categoryCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight + '10',
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 11,
    color: Colors.textTertiary,
    lineHeight: 14,
  },
  selectedIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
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
  messageInput: {
    height: 120,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: Colors.borderLight,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.white,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 2,
  },
  contactDescription: {
    fontSize: 13,
    color: Colors.textTertiary,
    lineHeight: 18,
  },
  contactRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  contactValue: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '500' as const,
  },
  emergencyContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: Colors.danger + '10',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.danger + '30',
  },
  emergencyIcon: {
    marginBottom: 12,
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.danger,
    marginBottom: 8,
    textAlign: 'center',
  },
  emergencyDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.danger,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  emergencyButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.white,
  },
  hoursContainer: {
    gap: 8,
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  emergencyHours: {
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: 12,
    marginTop: 4,
  },
  hoursDay: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  hoursTime: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
  },
});
