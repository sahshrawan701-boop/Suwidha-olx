import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';

export default function FAQHelpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const faqCategories = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      icon: 'rocket' as keyof typeof Ionicons.glyphMap,
      color: Colors.primary,
      faqs: [
        {
          id: 'gs1',
          question: 'How do I create an account?',
          answer: 'Creating an account is easy! Tap on the "Create Account" button on the login screen, enter your email address, create a password, and verify your email. You can also sign up using your Google or Facebook account for faster registration.',
        },
        {
          id: 'gs2',
          question: 'How do I post my first listing?',
          answer: 'To post a listing, tap the "+" button on the home screen, select the category, add photos, write a description, set your price, and choose your location. Make sure to include clear photos and accurate descriptions to attract more buyers.',
        },
        {
          id: 'gs3',
          question: 'Is Suwidha-OLX free to use?',
          answer: 'Yes! Basic features like browsing listings, posting ads, and communicating with buyers/sellers are completely free. We also offer premium features like featured listings and priority support for a small fee.',
        },
      ],
    },
    {
      id: 'account',
      title: 'Account Management',
      icon: 'person' as keyof typeof Ionicons.glyphMap,
      color: Colors.verified,
      faqs: [
        {
          id: 'ac1',
          question: 'How do I reset my password?',
          answer: 'Tap "Forgot Password" on the login screen, enter your email address, and we\'ll send you a password reset link. Check your spam folder if you don\'t receive the email within a few minutes.',
        },
        {
          id: 'ac2',
          question: 'How do I verify my account?',
          answer: 'Account verification helps build trust with other users. Go to your profile, tap "Get Verified," and follow the steps to verify your identity. You\'ll need to provide a government ID and a photo of yourself.',
        },
        {
          id: 'ac3',
          question: 'Can I change my username?',
          answer: 'Yes, you can change your username once every 30 days. Go to Settings > Profile > Edit Profile to update your username. Note that your old username will become available for others to use.',
        },
        {
          id: 'ac4',
          question: 'How do I delete my account?',
          answer: 'To delete your account, go to Settings > Account > Delete Account. Please note this action is permanent and cannot be undone. All your listings, messages, and data will be removed.',
        },
      ],
    },
    {
      id: 'buying',
      title: 'Buying & Selling',
      icon: 'cart' as keyof typeof Ionicons.glyphMap,
      color: Colors.featured,
      faqs: [
        {
          id: 'bs1',
          question: 'How do I buy an item?',
          answer: 'Find an item you\'re interested in, tap "Chat" to contact the seller, discuss the item details, negotiate price if needed, and arrange a meeting or payment method. Always meet in safe public places and inspect items before payment.',
        },
        {
          id: 'bs2',
          question: 'How do I sell an item?',
          answer: 'Post a detailed listing with good photos, respond promptly to buyer inquiries, be honest about your item\'s condition, and arrange safe payment and delivery methods. Clear communication leads to successful sales.',
        },
        {
          id: 'bs3',
          question: 'What payment methods are accepted?',
          answer: 'Suwidha-OLX doesn\'t handle payments directly. Users can arrange cash payments, bank transfers, digital wallets, or other mutually agreed methods. Always be cautious and use secure payment methods.',
        },
        {
          id: 'bs4',
          question: 'How do I report a suspicious listing?',
          answer: 'Tap the "Report" button on any listing, select the reason (fraud, prohibited item, etc.), and provide details. Our team will review the report within 24 hours and take appropriate action.',
        },
      ],
    },
    {
      id: 'safety',
      title: 'Safety & Security',
      icon: 'shield' as keyof typeof Ionicons.glyphMap,
      color: Colors.warning,
      faqs: [
        {
          id: 'sf1',
          question: 'How can I avoid scams?',
          answer: 'Never pay in advance without seeing the item, meet in public places, bring a friend for high-value items, verify the item\'s condition, and trust your instincts. If a deal seems too good to be true, it probably is.',
        },
        {
          id: 'sf2',
          question: 'What should I do if I\'m scammed?',
          answer: 'Report the user immediately, block them, and contact local authorities if money was involved. Keep all communication records and transaction details. Contact our support team for assistance.',
        },
        {
          id: 'sf3',
          question: 'Is my personal information safe?',
          answer: 'We use industry-standard encryption and security measures to protect your data. Your personal information is only shared with other users when necessary for transactions and never sold to third parties.',
        },
        {
          id: 'sf4',
          question: 'How do I block a user?',
          answer: 'Go to the user\'s profile, tap the three dots menu, and select "Block User." Blocked users cannot contact you or see your listings. You can unblock them anytime from your blocked users list.',
        },
      ],
    },
    {
      id: 'technical',
      title: 'Technical Issues',
      icon: 'bug' as keyof typeof Ionicons.glyphMap,
      color: Colors.danger,
      faqs: [
        {
          id: 'tc1',
          question: 'The app keeps crashing, what should I do?',
          answer: 'Try restarting the app, clearing cache (Settings > Clear Cache), updating to the latest version, or reinstalling the app. If issues persist, contact our technical support team.',
        },
        {
          id: 'tc2',
          question: 'Why can\'t I upload photos?',
          answer: 'Check your internet connection, ensure photos meet size requirements (under 10MB), try using a different photo, or restart the app. Make sure you\'ve granted camera and photo permissions.',
        },
        {
          id: 'tc3',
          question: 'Messages aren\'t sending, what\'s wrong?',
          answer: 'Check your internet connection, ensure both you and the recipient have the app updated, try restarting the conversation, or contact support if the issue continues.',
        },
        {
          id: 'tc4',
          question: 'How do I report a technical bug?',
          answer: 'Go to Settings > Contact Support, select "Technical Issues," describe the bug, include screenshots if possible, and our team will investigate and fix it as soon as possible.',
        },
      ],
    },
  ];

  const quickHelpTopics = [
    {
      id: 'featured',
      title: 'Featured Listings',
      icon: 'star' as keyof typeof Ionicons.glyphMap,
      color: Colors.featured,
      description: 'Learn how to promote your listings',
    },
    {
      id: 'verification',
      title: 'Account Verification',
      icon: 'checkmark-circle' as keyof typeof Ionicons.glyphMap,
      color: Colors.verified,
      description: 'Build trust with verified status',
    },
    {
      id: 'pricing',
      title: 'Pricing Guide',
      icon: 'pricetag' as keyof typeof Ionicons.glyphMap,
      color: Colors.primary,
      description: 'Set the right price for your items',
    },
    {
      id: 'safety',
      title: 'Safety Tips',
      icon: 'shield-checkmark' as keyof typeof Ionicons.glyphMap,
      color: Colors.warning,
      description: 'Stay safe while buying and selling',
    },
  ];

  const toggleCategory = (categoryId: string) => {
    setExpandedCategory(expandedCategory === categoryId ? null : categoryId);
    setExpandedFAQ(null); // Reset expanded FAQ when changing categories
  };

  const toggleFAQ = (faqId: string) => {
    setExpandedFAQ(expandedFAQ === faqId ? null : faqId);
  };

  const filteredFAQs = faqCategories.map(category => ({
    ...category,
    faqs: category.faqs.filter(faq => 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter(category => category.faqs.length > 0);

  const handleQuickHelp = (topicId: string) => {
    Alert.alert('Quick Help', `Detailed guide for ${topicId} coming soon!`);
  };

  const handleContactSupport = () => {
    router.push('/settings/contact-support' as any);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>FAQ & Help</Text>
      </View>
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.searchCard}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color={Colors.textTertiary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search for help..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={Colors.textTertiary}
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Quick Help</Text>
          <View style={styles.quickHelpGrid}>
            {quickHelpTopics.map((topic) => (
              <TouchableOpacity
                key={topic.id}
                style={styles.quickHelpCard}
                onPress={() => handleQuickHelp(topic.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.quickHelpIcon, { backgroundColor: topic.color + '18' }]}>
                  <Ionicons name={topic.icon} size={24} color={topic.color} />
                </View>
                <Text style={styles.quickHelpTitle}>{topic.title}</Text>
                <Text style={styles.quickHelpDescription}>{topic.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          {(searchQuery ? filteredFAQs : faqCategories).map((category) => (
            <View key={category.id} style={styles.categorySection}>
              <TouchableOpacity
                style={styles.categoryHeader}
                onPress={() => toggleCategory(category.id)}
                activeOpacity={0.7}
              >
                <View style={styles.categoryTitleRow}>
                  <View style={[styles.categoryIcon, { backgroundColor: category.color + '18' }]}>
                    <Ionicons name={category.icon} size={20} color={category.color} />
                  </View>
                  <Text style={styles.categoryTitle}>{category.title}</Text>
                </View>
                <Ionicons
                  name={expandedCategory === category.id ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={Colors.textTertiary}
                />
              </TouchableOpacity>

              {expandedCategory === category.id && (
                <View style={styles.faqsContainer}>
                  {category.faqs.map((faq) => (
                    <View key={faq.id} style={styles.faqItem}>
                      <TouchableOpacity
                        style={styles.faqQuestion}
                        onPress={() => toggleFAQ(faq.id)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.faqQuestionText}>{faq.question}</Text>
                        <Ionicons
                          name={expandedFAQ === faq.id ? 'chevron-up' : 'chevron-down'}
                          size={16}
                          color={Colors.textTertiary}
                        />
                      </TouchableOpacity>
                      {expandedFAQ === faq.id && (
                        <View style={styles.faqAnswer}>
                          <Text style={styles.faqAnswerText}>{faq.answer}</Text>
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Still Need Help?</Text>
          <View style={styles.helpContainer}>
            <View style={styles.helpIcon}>
              <Ionicons name="headset" size={48} color={Colors.primary} />
            </View>
            <Text style={styles.helpTitle}>Can't find what you're looking for?</Text>
            <Text style={styles.helpDescription}>
              Our support team is here to help you with any questions or issues you may have.
            </Text>
            <TouchableOpacity
              style={styles.contactButton}
              onPress={handleContactSupport}
              activeOpacity={0.8}
            >
              <Ionicons name="mail" size={18} color={Colors.white} />
              <Text style={styles.contactButtonText}>Contact Support</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Popular Topics</Text>
          <View style={styles.popularTopics}>
            {[
              'How to boost my listings',
              'Account verification process',
              'Safe payment methods',
              'Meeting buyers safely',
              'Writing effective descriptions',
              'Taking great photos',
            ].map((topic, index) => (
              <TouchableOpacity
                key={index}
                style={styles.popularTopic}
                onPress={() => setSearchQuery(topic)}
                activeOpacity={0.7}
              >
                <Ionicons name="trending-up" size={16} color={Colors.primary} />
                <Text style={styles.popularTopicText}>{topic}</Text>
              </TouchableOpacity>
            ))}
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
  searchCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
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
  quickHelpGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickHelpCard: {
    width: '48%',
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  quickHelpIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickHelpTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 4,
    textAlign: 'center',
  },
  quickHelpDescription: {
    fontSize: 11,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: 14,
  },
  categorySection: {
    marginBottom: 16,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  categoryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  faqsContainer: {
    paddingLeft: 48,
    paddingTop: 8,
  },
  faqItem: {
    marginBottom: 12,
  },
  faqQuestion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  faqQuestionText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.text,
    flex: 1,
    marginRight: 12,
  },
  faqAnswer: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  faqAnswerText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  helpContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: Colors.primaryLight + '10',
    borderRadius: 12,
  },
  helpIcon: {
    marginBottom: 16,
  },
  helpTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  helpDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  contactButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.white,
  },
  popularTopics: {
    gap: 8,
  },
  popularTopic: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  popularTopicText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
