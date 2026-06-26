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

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
      </View>
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.contentCard}>
          <Text style={styles.lastUpdated}>Last Updated: January 1, 2024</Text>
          
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>1. Information We Collect</Text>
            <Text style={styles.sectionText}>
              We collect information you provide directly to us, such as when you create an account, 
              post a listing, or contact us. This includes:
            </Text>
            <View style={styles.listContainer}>
              <Text style={styles.listItem}>• Account information (name, email, phone number)</Text>
              <Text style={styles.listItem}>• Profile information and photos</Text>
              <Text style={styles.listItem}>• Listing details and descriptions</Text>
              <Text style={styles.listItem}>• Location data for nearby listings</Text>
              <Text style={styles.listItem}>• Communication with other users</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>2. How We Use Your Information</Text>
            <Text style={styles.sectionText}>
              We use the information we collect to:
            </Text>
            <View style={styles.listContainer}>
              <Text style={styles.listItem}>• Provide, maintain, and improve our services</Text>
              <Text style={styles.listItem}>• Process transactions and send related information</Text>
              <Text style={styles.listItem}>• Send technical notices and support messages</Text>
              <Text style={styles.listItem}>• Respond to comments and questions</Text>
              <Text style={styles.listItem}>• Monitor usage of our services</Text>
              <Text style={styles.listItem}>• Detect, prevent, and address technical issues</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>3. Information Sharing</Text>
            <Text style={styles.sectionText}>
              We do not sell, trade, or otherwise transfer your personal information to third parties 
              without your consent, except as described in this policy:
            </Text>
            <View style={styles.listContainer}>
              <Text style={styles.listItem}>• With other users for transaction completion</Text>
              <Text style={styles.listItem}>• With service providers for operational support</Text>
              <Text style={styles.listItem}>• For legal compliance and protection</Text>
              <Text style={styles.listItem}>• During business transfers (mergers, acquisitions)</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>4. Data Security</Text>
            <Text style={styles.sectionText}>
              We implement appropriate security measures to protect your personal information against 
              unauthorized access, alteration, disclosure, or destruction. These include:
            </Text>
            <View style={styles.listContainer}>
              <Text style={styles.listItem}>• SSL encryption for data transmission</Text>
              <Text style={styles.listItem}>• Secure server infrastructure</Text>
              <Text style={styles.listItem}>• Regular security audits</Text>
              <Text style={styles.listItem}>• Employee access restrictions</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>5. Your Rights</Text>
            <Text style={styles.sectionText}>
              You have the right to:
            </Text>
            <View style={styles.listContainer}>
              <Text style={styles.listItem}>• Access and update your personal information</Text>
              <Text style={styles.listItem}>• Delete your account and associated data</Text>
              <Text style={styles.listItem}>• Opt out of marketing communications</Text>
              <Text style={styles.listItem}>• Request a copy of your data</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>6. Cookies and Tracking</Text>
            <Text style={styles.sectionText}>
              We use cookies and similar tracking technologies to track activity on our service 
              and hold certain information. You can instruct your browser to refuse all cookies or 
              to indicate when a cookie is being sent.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>7. Children's Privacy</Text>
            <Text style={styles.sectionText}>
              Our service is not intended for use by children under the age of 13. We do not 
              knowingly collect personal information from children under 13.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>8. Changes to This Policy</Text>
            <Text style={styles.sectionText}>
              We may update our Privacy Policy from time to time. We will notify you of any 
              changes by posting the new Privacy Policy on this page and updating the "Last Updated" 
              date at the top.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>9. Contact Us</Text>
            <Text style={styles.sectionText}>
              If you have any questions about this Privacy Policy, please contact us at:
            </Text>
            <View style={styles.contactInfo}>
              <Text style={styles.contactText}>Email: privacy@suwidha-olx.com</Text>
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
