import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, Modal } from 'react-native';
import { useRouter, Stack, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';

const BOOST_PLANS: {
  id: string;
  label: string;
  price: number;
  priceLabel: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  popular: boolean;
}[] = [
  {
    id: '3day',
    label: '3 Days',
    price: 99,
    priceLabel: '₹99',
    description: '3x more views',
    icon: 'flash',
    popular: false,
  },
  {
    id: '7day',
    label: '7 Days',
    price: 199,
    priceLabel: '₹199',
    description: '5x more views',
    icon: 'star',
    popular: true,
  },
  {
    id: '14day',
    label: '14 Days',
    price: 349,
    priceLabel: '₹349',
    description: '8x more views + Featured badge',
    icon: 'ribbon',
    popular: false,
  },
];

const PAYMENT_METHODS: {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  description: string;
}[] = [
  { id: 'esewa', name: 'eSewa', icon: 'phone-portrait', color: '#60BB46', description: 'Pay with eSewa wallet' },
  { id: 'mobile_banking', name: 'Mobile Banking', icon: 'business', color: '#3498DB', description: 'Pay via bank app' },
  { id: 'card', name: 'Card Payment', icon: 'card', color: '#9B59B6', description: 'Debit / Credit card' },
];

type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed';

export default function BoostScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  // Get listing ID from query params
  const { listingId } = useLocalSearchParams<{ listingId?: string }>();
  const [selectedPlan, setSelectedPlan] = useState('7day');
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('idle');
  const [showReceipt, setShowReceipt] = useState(false);

  const currentPlan = BOOST_PLANS.find(p => p.id === selectedPlan);

  const handleBoost = useCallback(() => {
    if (!selectedPayment) {
      Alert.alert('Select Payment', 'Please choose a payment method to continue.');
      return;
    }
    setPaymentStatus('processing');
    setTimeout(() => {
      const success = Math.random() > 0.2;
      if (success) {
        setPaymentStatus('success');
        setShowReceipt(true);
        
        // If we have a listingId, update the listing's boost status
        if (listingId) {
          // In a real app, you would make an API call to update the listing
          console.log(`[Boost] Successfully boosted listing ${listingId}`);
          
          // Navigate back to my-listings after successful boost
          setTimeout(() => {
            router.back();
          }, 1500);
        }
      } else {
        setPaymentStatus('failed');
      }
    }, 2000);
  }, [selectedPayment, listingId, router]);

  const handleRetry = useCallback(() => {
    setPaymentStatus('idle');
  }, []);

  if (paymentStatus === 'processing') {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <Stack.Screen options={{ title: 'Processing Payment' }} />
        <View style={styles.statusContainer}>
          <View style={styles.processingCircle}>
            <Ionicons name="flash" size={32} color={Colors.featured} />
          </View>
          <Text style={styles.statusTitle}>Processing Payment...</Text>
          <Text style={styles.statusSubtitle}>
            Please wait while we confirm your payment via {PAYMENT_METHODS.find(p => p.id === selectedPayment)?.name}
          </Text>
          <View style={styles.processingDots}>
            {[0, 1, 2].map(i => (
              <View key={i} style={[styles.dot, { opacity: 0.3 + i * 0.3 }]} />
            ))}
          </View>
        </View>
      </View>
    );
  }

  if (paymentStatus === 'failed') {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <Stack.Screen options={{ title: 'Payment Failed' }} />
        <View style={styles.statusContainer}>
          <View style={styles.failedCircle}>
            <Ionicons name="close-circle" size={40} color={Colors.danger} />
          </View>
          <Text style={styles.statusTitle}>Payment Failed</Text>
          <Text style={styles.statusSubtitle}>
            Something went wrong with your payment. Please try again or choose a different method.
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRetry} activeOpacity={0.8}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Boost Listing</Text>
      </View>
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.boostIcon}>
            <Ionicons name="flash" size={28} color={Colors.featured} />
          </View>
          <Text style={styles.title}>Boost Your Listing</Text>
          <Text style={styles.subtitle}>Get more visibility and sell faster</Text>
        </View>

        <Text style={styles.sectionLabel}>SELECT PLAN</Text>
        <View style={styles.plans}>
          {BOOST_PLANS.map(plan => {
            const isSelected = selectedPlan === plan.id;
            return (
              <TouchableOpacity
                key={plan.id}
                style={[styles.planCard, isSelected && styles.planCardSelected, plan.popular && styles.planCardPopular]}
                onPress={() => setSelectedPlan(plan.id)}
                activeOpacity={0.7}
              >
                {plan.popular && (
                  <View style={styles.popularBadge}>
                    <Text style={styles.popularText}>BEST VALUE</Text>
                  </View>
                )}
                <View style={styles.planRow}>
                  <View style={styles.planLeft}>
                    <View style={styles.planHeader}>
                      <Ionicons name={plan.icon} size={18} color={isSelected ? Colors.featured : Colors.textSecondary} />
                      <Text style={[styles.planLabel, isSelected && styles.planLabelSelected]}>{plan.label}</Text>
                    </View>
                    <Text style={styles.planDescription}>{plan.description}</Text>
                  </View>
                  <View style={styles.planRight}>
                    <Text style={[styles.planPrice, isSelected && styles.planPriceSelected]}>{plan.priceLabel}</Text>
                    {isSelected && (
                      <View style={styles.selectedCheck}>
                        <Ionicons name="checkmark" size={12} color={Colors.white} />
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionLabel}>PAYMENT METHOD</Text>
        <View style={styles.paymentMethods}>
          {PAYMENT_METHODS.map(method => {
            const isSelected = selectedPayment === method.id;
            return (
              <TouchableOpacity
                key={method.id}
                style={[styles.paymentCard, isSelected && styles.paymentCardSelected]}
                onPress={() => setSelectedPayment(method.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.paymentIconCircle, { backgroundColor: method.color + '15' }]}>
                  <Ionicons name={method.icon} size={20} color={method.color} />
                </View>
                <View style={styles.paymentInfo}>
                  <Text style={styles.paymentName}>{method.name}</Text>
                  <Text style={styles.paymentDesc}>{method.description}</Text>
                </View>
                <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
                  {isSelected && <View style={styles.radioInner} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Plan</Text>
            <Text style={styles.summaryValue}>{currentPlan?.label} Boost</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Benefit</Text>
            <Text style={styles.summaryValue}>{currentPlan?.description}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryTotalLabel}>Total</Text>
            <Text style={styles.summaryTotal}>{currentPlan?.priceLabel}</Text>
          </View>
        </View>

        <View style={styles.benefits}>
          <View style={styles.benefitRow}>
            <Ionicons name="checkmark" size={16} color={Colors.primary} />
            <Text style={styles.benefitText}>Appear at the top of search results</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="checkmark" size={16} color={Colors.primary} />
            <Text style={styles.benefitText}>Featured badge on your listing</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="checkmark" size={16} color={Colors.primary} />
            <Text style={styles.benefitText}>More views from potential buyers</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.boostButton} onPress={handleBoost} activeOpacity={0.8}>
          <Ionicons name="flash" size={18} color={Colors.white} />
          <Text style={styles.boostButtonText}>
            Pay {currentPlan?.priceLabel} · Boost Now
          </Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showReceipt} transparent animationType="fade">
        <View style={styles.receiptOverlay}>
          <View style={styles.receiptCard}>
            <View style={styles.successCircle}>
              <Ionicons name="checkmark-circle" size={48} color={Colors.primary} />
            </View>
            <Text style={styles.receiptTitle}>Boost Activated!</Text>
            <Text style={styles.receiptSubtitle}>Your listing is now boosted and will appear at the top of search results.</Text>

            <View style={styles.receiptDetails}>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Plan</Text>
                <Text style={styles.receiptValue}>{currentPlan?.label}</Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Amount Paid</Text>
                <Text style={styles.receiptValue}>{currentPlan?.priceLabel}</Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Payment Method</Text>
                <Text style={styles.receiptValue}>{PAYMENT_METHODS.find(p => p.id === selectedPayment)?.name}</Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Transaction ID</Text>
                <Text style={styles.receiptValue}>TXN{Date.now().toString().slice(-8)}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.doneButton}
              onPress={() => {
                setShowReceipt(false);
                router.back();
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    flex: 1,
    backgroundColor: Colors.white,
  },
  hero: {
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  boostIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.featuredBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textTertiary,
    letterSpacing: 0.8,
    paddingHorizontal: 20,
    marginBottom: 10,
    marginTop: 4,
  },
  plans: {
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 24,
  },
  planCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    position: 'relative',
    overflow: 'hidden',
  },
  planCardSelected: {
    borderColor: Colors.featured,
    backgroundColor: Colors.featuredBg,
  },
  planCardPopular: {},
  popularBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.featured,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderBottomLeftRadius: 8,
  },
  popularText: {
    fontSize: 9,
    fontWeight: '700' as const,
    color: Colors.white,
    letterSpacing: 0.5,
  },
  planRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planLeft: {
    flex: 1,
  },
  planRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  planLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  planLabelSelected: {
    color: Colors.featured,
  },
  planPrice: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: Colors.text,
  },
  planPriceSelected: {
    color: Colors.featured,
  },
  planDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  selectedCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.featured,
    justifyContent: 'center',
    alignItems: 'center',
  },
  paymentMethods: {
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 24,
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: 12,
  },
  paymentCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  paymentIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  paymentInfo: {
    flex: 1,
  },
  paymentName: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  paymentDesc: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 1,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleSelected: {
    borderColor: Colors.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
  },
  summaryCard: {
    marginHorizontal: 20,
    backgroundColor: Colors.background,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  summaryLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: '500' as const,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 8,
  },
  summaryTotalLabel: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  summaryTotal: {
    fontSize: 18,
    fontWeight: '800' as const,
    color: Colors.featured,
  },
  benefits: {
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 24,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  benefitText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    backgroundColor: Colors.white,
  },
  boostButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.featured,
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: Colors.featured,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  boostButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  statusContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  processingCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.featuredBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  failedCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.dangerBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  statusTitle: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: Colors.text,
    marginBottom: 8,
  },
  statusSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  processingDots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 24,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.featured,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 14,
    marginTop: 24,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  cancelButton: {
    paddingVertical: 12,
    marginTop: 10,
  },
  cancelButtonText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  receiptOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  receiptCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 28,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
  },
  successCircle: {
    marginBottom: 16,
  },
  receiptTitle: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: Colors.text,
    marginBottom: 6,
  },
  receiptSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  receiptDetails: {
    width: '100%',
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 14,
    gap: 10,
    marginBottom: 20,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptLabel: {
    fontSize: 13,
    color: Colors.textTertiary,
  },
  receiptValue: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  doneButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 60,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.white,
  },
});
