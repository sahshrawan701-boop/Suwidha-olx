import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';

export default function TermsOfServiceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms of Service</Text>
      </View>
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.contentCard}>
          <Text style={styles.lastUpdated}>Last Updated: January 1, 2024</Text>
          
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
            <Text style={styles.sectionText}>
              By accessing and using Suwidha-OLX, you accept and agree to be bound by the terms 
              and provision of this agreement. These Terms of Service apply to all users of the 
              service, including without limitation users who are browsers, vendors, customers, 
              merchants, and/or contributors of content.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>2. Description of Service</Text>
            <Text style={styles.sectionText}>
              Suwidha-OLX is an online marketplace platform that allows users to buy, sell, and 
              trade goods and services. The service includes:
            </Text>
            <View style={styles.listContainer}>
              <Text style={styles.listItem}>• Posting and browsing listings</Text>
              <Text style={styles.listItem}>• Communication between buyers and sellers</Text>
              <Text style={styles.listItem}>• Transaction facilitation</Text>
              <Text style={styles.listItem}>• User profiles and verification</Text>
              <Text style={styles.listItem}>• Search and discovery features</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>3. User Registration</Text>
            <Text style={styles.sectionText}>
              To access certain features of the service, you must register for an account. 
              When you register, you agree to:
            </Text>
            <View style={styles.listContainer}>
              <Text style={styles.listItem}>• Provide accurate, current, and complete information</Text>
              <Text style={styles.listItem}>• Maintain and update your account information</Text>
              <Text style={styles.listItem}>• Keep your password secure and confidential</Text>
              <Text style={styles.listItem}>• Accept responsibility for all activities under your account</Text>
              <Text style={styles.listItem}>• Notify us immediately of any unauthorized use</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>4. Prohibited Activities</Text>
            <Text style={styles.sectionText}>
              You may not use the service for any illegal or unauthorized purpose. You agree not to:
            </Text>
            <View style={styles.listContainer}>
              <Text style={styles.listItem}>• Post false, misleading, or fraudulent listings</Text>
              <Text style={styles.listItem}>• Sell prohibited items (weapons, drugs, stolen goods)</Text>
              <Text style={styles.listItem}>• Engage in spam or unsolicited communications</Text>
              <Text style={styles.listItem}>• Violate intellectual property rights</Text>
              <Text style={styles.listItem}>• Attempt to gain unauthorized access to our systems</Text>
              <Text style={styles.listItem}>• Interfere with or disrupt the service</Text>
              <Text style={styles.listItem}>• Use the service for fraudulent or deceptive purposes</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>5. Listing Guidelines</Text>
            <Text style={styles.sectionText}>
              All listings must comply with our community guidelines:
            </Text>
            <View style={styles.listContainer}>
              <Text style={styles.listItem}>• Accurate descriptions and images</Text>
              <Text style={styles.listItem}>• Fair and reasonable pricing</Text>
              <Text style={styles.listItem}>• Appropriate categorization</Text>
              <Text style={styles.listItem}>• No duplicate listings</Text>
              <Text style={styles.listItem}>• Compliance with all applicable laws</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>6. Transactions and Payments</Text>
            <Text style={styles.sectionText}>
              Suwidha-OLX facilitates connections between buyers and sellers but does not 
              directly handle payments. You acknowledge that:
            </Text>
            <View style={styles.listContainer}>
              <Text style={styles.listItem}>• Transactions are between users directly</Text>
              <Text style={styles.listItem}>• We are not responsible for payment disputes</Text>
              <Text style={styles.listItem}>• Use secure payment methods for transactions</Text>
              <Text style={styles.listItem}>• Verify items before completing purchases</Text>
              <Text style={styles.listItem}>• Report suspicious activity immediately</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>7. Intellectual Property</Text>
            <Text style={styles.sectionText}>
              The service and its original content, features, and functionality are owned by 
              Suwidha-OLX and are protected by international copyright, trademark, patent, 
              trade secret, and other intellectual property laws.
            </Text>
            <Text style={styles.sectionText}>
              You retain ownership of content you post but grant us a license to use, modify, 
              and display it for the purpose of operating and improving the service.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>8. Privacy</Text>
            <Text style={styles.sectionText}>
              Your privacy is important to us. Please review our Privacy Policy, which also 
              governs your use of the service, to understand our practices.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>9. Termination</Text>
            <Text style={styles.sectionText}>
              We may terminate or suspend your account immediately, without prior notice or 
              liability, for any reason whatsoever, including without limitation if you breach 
              the Terms.
            </Text>
            <Text style={styles.sectionText}>
              Upon termination, your right to use the service will cease immediately. All provisions 
              of the Terms which by their nature should survive termination shall survive.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>10. Limitation of Liability</Text>
            <Text style={styles.sectionText}>
              In no event shall Suwidha-OLX, nor its directors, employees, partners, agents, 
              suppliers, or affiliates, be liable for any indirect, incidental, special, 
              consequential, or punitive damages, including without limitation, loss of profits, 
              data, use, goodwill, or other intangible losses.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>11. Dispute Resolution</Text>
            <Text style={styles.sectionText}>
              Any disputes arising from these terms or your use of the service shall be 
              governed by and construed in accordance with the laws of India, without regard 
              to its conflict of law provisions.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>12. Changes to Terms</Text>
            <Text style={styles.sectionText}>
              We reserve the right, at our sole discretion, to modify or replace these Terms 
              at any time. If a revision is material, we will provide at least 30 days notice 
              prior to any new terms taking effect.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>13. Contact Information</Text>
            <Text style={styles.sectionText}>
              If you have any questions about these Terms of Service, please contact us at:
            </Text>
            <View style={styles.contactInfo}>
              <Text style={styles.contactText}>Email: legal@suwidha-olx.com</Text>
              <Text style={styles.contactText}>Phone: +91-XXXXXXXXXX</Text>
              <Text style={styles.contactText}>Address: 123 Market Street, Delhi, India 110001</Text>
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
  contentCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
  },
  lastUpdated: {
    fontSize: 12,
    color: Colors.textTertiary,
    fontStyle: 'italic',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  sectionText: {
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: 12,
  },
  listContainer: {
    marginLeft: 8,
  },
  listItem: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 4,
    paddingLeft: 8,
  },
  contactInfo: {
    backgroundColor: Colors.background,
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  contactText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
});
