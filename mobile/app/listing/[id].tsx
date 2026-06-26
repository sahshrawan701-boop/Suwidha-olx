import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Share,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';
import { listings } from '@/mocks/data';
import { useUserListings } from '@/store/userListings';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/GlobalToastProvider';
import { SellerBadge } from '@/components/SellerBadge';
import { TrustScoreBar } from '@/components/TrustScoreBar';
import { ImageCarousel } from '@/components/ImageCarousel';
import SellerRatingDisplay from '@/components/SellerRatingDisplay';
import SellerRating from '@/components/SellerRating';
import { getSellerReviews, getSellerRatingStats } from '@/mocks/data';
import type { Review } from '@/types';

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { getListingById } = useUserListings();
  const { isSaved, toggleSaved, user } = useAuth();
  const { showToast } = useToast();
  const [showPriceHistory, setShowPriceHistory] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  
  // Check both mock listings and user listings
  const listing = listings.find(l => l.id === id) || getListingById(id);
  const saved = listing ? isSaved(listing.id) : false;
  const [optimisticSaved, setOptimisticSaved] = useState(saved);

  // Get seller reviews and stats
  const sellerReviews = listing ? getSellerReviews(listing.seller.id) : [];
  const ratingStats = listing ? getSellerRatingStats(listing.seller.id) : { averageRating: 0, totalReviews: 0, ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };
  const userHasReviewed = sellerReviews.some(r => r.reviewerId === user?.id);

  // Update optimistic state when actual saved state changes
  useEffect(() => {
    if (listing) {
      setOptimisticSaved(isSaved(listing.id));
    }
  }, [listing, isSaved]);

  const toggleSave = useCallback(() => {
    if (listing) {
      // Immediate visual feedback
      const newState = !optimisticSaved;
      setOptimisticSaved(newState);
      
      // Show toast
      showToast(newState);
      
      // Toggle in background without blocking
      setTimeout(() => {
        toggleSaved(listing.id);
      }, 100);
    }
  }, [listing, optimisticSaved, toggleSaved, showToast]);

  const handleReviewSubmit = async (review: Omit<Review, 'id' | 'createdAt'>) => {
    try {
      // In a real app, this would call an API
      const newReview: Review = {
        ...review,
        id: `r${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      
      console.log('Review submitted:', newReview);
      setShowRatingModal(false);
    } catch (err) {
      console.error('Failed to submit review:', err);
    }
  };

  const handleShare = useCallback(async () => {
    if (!listing) return;
    try {
      await Share.share({ message: `Check out: ${listing.title} - ${listing.currency}${listing.price.toLocaleString('en-IN')}` });
    } catch {}
  }, [listing]);

  if (!listing) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <Text style={styles.notFound}>Listing not found</Text>
      </View>
    );
  }

  const formatPrice = (price: number) => `${listing.currency}${price.toLocaleString('en-IN')}`;
  const priceChanged = listing.priceHistory?.length > 1;
  const priceDrop = listing.priceHistory && listing.priceHistory.length >= 2 
    ? (listing.priceHistory[0]?.price ?? 0) - (listing.priceHistory[listing.priceHistory.length - 1]?.price ?? 0) 
    : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ headerShown: false }} />      
      <ImageCarousel images={listing.images} height={300} />

      <View style={[styles.topBar, { top: insets.top + 4 }]}>
        <TouchableOpacity style={styles.topButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.topRight}>
          <TouchableOpacity style={styles.topButton} onPress={handleShare}>
            <Ionicons name="share-outline" size={20} color={Colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.topButton} onPress={toggleSave}>
            <Ionicons name={optimisticSaved ? "heart" : "heart-outline"} size={20} color={optimisticSaved ? Colors.danger : Colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {listing.spamWarning && (
          <View style={styles.spamBanner}>
            <Ionicons name="warning" size={16} color={Colors.warning} />
            <Text style={styles.spamText}>{listing.spamWarning}</Text>
          </View>
        )}

        <View style={styles.mainInfo}>
          <Text style={styles.price}>{formatPrice(listing.price)}</Text>
          {priceChanged && priceDrop > 0 && (
            <TouchableOpacity
              style={styles.priceDropBadge}
              onPress={() => setShowPriceHistory(!showPriceHistory)}
            >
              <Ionicons name="trending-down" size={12} color={Colors.active} />
              <Text style={styles.priceDropText}>
                {formatPrice(priceDrop)} drop
              </Text>
            </TouchableOpacity>
          )}
          <Text style={styles.listingTitle}>{listing.title}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="location" size={14} color={Colors.textTertiary} />
              <Text style={styles.metaText}>{listing.city}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="eye" size={14} color={Colors.textTertiary} />
              <Text style={styles.metaText}>{listing.viewCount} views</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time" size={14} color={Colors.textTertiary} />
              <Text style={styles.metaText}>{listing.lastActive}</Text>
            </View>
          </View>
        </View>

        {showPriceHistory && (
          <View style={styles.priceHistoryCard}>
            <Text style={styles.cardTitle}>Price History</Text>
            {listing.priceHistory?.map((point, index) => (
              <View key={index} style={styles.priceHistoryRow}>
                <Text style={styles.priceHistoryDate}>{point.date}</Text>
                <View style={styles.priceHistoryLine} />
                <Text style={[
                  styles.priceHistoryPrice,
                  index === listing.priceHistory?.length - 1 && styles.priceHistoryCurrent,
                ]}>
                  {formatPrice(point.price)}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.descriptionCard}>
          <Text style={styles.cardTitle}>Description</Text>
          <Text style={styles.descriptionText}>{listing.description}</Text>
        </View>

        <View style={styles.sellerCard}>
          <Text style={styles.cardTitle}>Seller</Text>
          <SellerBadge
            seller={listing.seller}
            showResponseRate
            showChevron={listing.seller.isDealer}
            size="large"
          />
          
          {/* Simple Rating Display */}
          <TouchableOpacity 
            style={styles.ratingDisplay}
            onPress={() => setShowRatingModal(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="star" size={16} color={Colors.warning} />
            <Text style={styles.ratingText}>
              {ratingStats.averageRating.toFixed(1)} ({ratingStats.totalReviews} reviews)
            </Text>
          </TouchableOpacity>
          
          <View style={styles.trustSection}>
            <TrustScoreBar score={listing.seller.trustScore} compact />
          </View>
          
          {/* Action Buttons */}
          <View style={styles.sellerActions}>
            {!userHasReviewed && user?.id !== listing.seller.id && (
              <TouchableOpacity
                style={styles.rateButton}
                onPress={() => setShowRatingModal(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="star-outline" size={16} color={Colors.primary} />
                <Text style={styles.rateButtonText}>Rate Seller</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {listing.seller.isDealer && (
            <TouchableOpacity
              style={styles.viewSellerProfileButton}
              onPress={() => router.push(`/seller/${listing.seller.id}` as any)}
              activeOpacity={0.8}
            >
              <Ionicons name="storefront" size={16} color={Colors.primary} />
              <Text style={styles.viewSellerProfileText}>View Seller Profile</Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
            </TouchableOpacity>
          )}
        </View>

        {listing.isOwn && (
          <TouchableOpacity
            style={styles.boostButton}
            onPress={() => router.push('/boost' as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="flash" size={18} color={Colors.white} />
            <Text style={styles.boostButtonText}>Boost This Listing</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.reportRow}
          onPress={() => router.push('/report' as any)}
          activeOpacity={0.7}
        >
          <Ionicons name="flag" size={16} color={Colors.danger} />
          <Text style={styles.reportText}>Report this listing</Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <TouchableOpacity style={styles.callButton} activeOpacity={0.8}>
          <Ionicons name="call" size={18} color={Colors.primary} />
          <Text style={styles.callButtonText}>Call</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.whatsappButton} activeOpacity={0.8}>
          <Ionicons name="logo-whatsapp" size={18} color="#25D366" />
          <Text style={styles.whatsappButtonText}>WhatsApp</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.chatButton}
          activeOpacity={0.8}
          onPress={() => router.push('/chat/c1' as any)}
        >
          <Ionicons name="chatbubble" size={18} color={Colors.white} />
          <Text style={styles.chatButtonText}>Chat</Text>
        </TouchableOpacity>
      </View>

      {/* Rating Modal */}
      <SellerRating
        seller={listing.seller}
        visible={showRatingModal}
        onClose={() => setShowRatingModal(false)}
        onSubmitReview={handleReviewSubmit}
        existingReviews={sellerReviews}
        userHasReviewed={userHasReviewed}
        listingId={listing.id}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  notFound: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 60,
  },
  topBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  topRight: {
    flexDirection: 'row',
    gap: 8,
  },
  topButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 70,
    backgroundColor: Colors.background,
  },
  spamBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.warningBg,
    padding: 12,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FDEAB6',
  },
  spamText: {
    fontSize: 13,
    color: '#92400E',
    fontWeight: '500' as const,
    flex: 1,
  },
  mainInfo: {
    backgroundColor: Colors.white,
    padding: 16,
    marginTop: 0,
  },
  price: {
    fontSize: 26,
    fontWeight: '800' as const,
    color: Colors.text,
  },
  priceDropBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  priceDropText: {
    fontSize: 12,
    color: Colors.active,
    fontWeight: '600' as const,
  },
  listingTitle: {
    fontSize: 17,
    fontWeight: '500' as const,
    color: Colors.text,
    marginTop: 6,
    lineHeight: 24,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
  priceHistoryCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 14,
    padding: 16,
  },
  priceHistoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  priceHistoryDate: {
    fontSize: 13,
    color: Colors.textSecondary,
    width: 70,
  },
  priceHistoryLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.borderLight,
    marginHorizontal: 10,
  },
  priceHistoryPrice: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  priceHistoryCurrent: {
    color: Colors.primary,
    fontWeight: '700' as const,
  },
  descriptionCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 14,
    padding: 16,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 10,
  },
  descriptionText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  sellerCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 14,
    padding: 16,
  },
  trustSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  boostButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.featured,
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 12,
  },
  boostButtonText: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  reportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 16,
    marginTop: 8,
  },
  reportText: {
    fontSize: 13,
    color: Colors.danger,
    fontWeight: '500' as const,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  callButtonText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: Colors.primary,
  },
  whatsappButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#25D366',
  },
  whatsappButtonText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#25D366',
  },
  chatButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.primary,
  },
  chatButtonText: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  viewSellerProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primaryLight,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  viewSellerProfileText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  sellerActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  ratingDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  ratingText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  rateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: 'transparent',
  },
  rateButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
});
