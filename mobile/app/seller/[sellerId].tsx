import React, { useState, useEffect, useCallback, useMemo, useRef, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/GlobalToastProvider';
import SellerRating from '@/components/SellerRating';
import SellerRatingDisplay from '@/components/SellerRatingDisplay';
import { ListingCard } from '@/components/ListingCard';
import { getSellerReviews, getSellerRatingStats, listings } from '@/mocks/data';
import type { Seller, Review, Listing } from '@/types';
import Colors from '@/constants/colors';

// ─── Module-level constants ───────────────────────────────────────────────────

const { width } = Dimensions.get('window');

// Gradient props are stable objects — defined once to avoid LinearGradient re-renders
const GRADIENT_COLORS: [string, string, string] = ['#FFFFFF', '#EFF6FF', '#DBEAFE'];
const GRADIENT_START = { x: 0, y: 0 };
const GRADIENT_END = { x: 1, y: 1 };

// Star indices array — created once, never re-allocated
const STARS = [1, 2, 3, 4, 5] as const;

// FlatList perf config
const FLATLIST_CONFIG = {
  removeClippedSubviews: true,
  maxToRenderPerBatch: 6,
  windowSize: 5,
  initialNumToRender: 4,
  updateCellsBatchingPeriod: 30,
} as const;

// keyExtractors at module scope — stable references
const listingKeyExtractor = (item: Listing) => item.id;
const reviewKeyExtractor = (item: Review) => item.id;

// ─── Pure helpers at module scope ─────────────────────────────────────────────

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString();
}

// ─── Memoised sub-components ─────────────────────────────────────────────────

const ListingItem = memo(({ item }: { item: Listing }) => (
  <View style={styles.listingItem}>
    <ListingCard listing={item} />
  </View>
));
ListingItem.displayName = 'ListingItem';

interface ReviewItemProps { item: Review }

const ReviewItem = memo(({ item }: ReviewItemProps) => (
  <View style={styles.reviewItem}>
    <View style={styles.reviewHeader}>
      <View style={styles.reviewerInfo}>
        <View style={styles.reviewerAvatar}>
          <Text style={styles.reviewerInitial}>
            {item.reviewerName.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.reviewerDetails}>
          <Text style={styles.reviewerName}>{item.reviewerName}</Text>
          <View style={styles.reviewRating}>
            {STARS.map((star) => (
              <Ionicons
                key={star}
                name={star <= item.rating ? 'star' : 'star-outline'}
                size={14}
                color={star <= item.rating ? '#FFB800' : '#D1D5DB'}
              />
            ))}
            <Text style={styles.reviewDate}>{formatDate(item.createdAt)}</Text>
          </View>
        </View>
      </View>
      {item.isVerifiedPurchase && (
        <View style={styles.verifiedBadge}>
          <Ionicons name="checkmark-circle" size={12} color="#10B981" />
          <Text style={styles.verifiedText}>Verified</Text>
        </View>
      )}
    </View>
    <Text style={styles.reviewComment}>{item.comment}</Text>
    <View style={styles.reviewActions}>
      <TouchableOpacity style={styles.helpfulButton}>
        <Ionicons name="thumbs-up-outline" size={14} color="#6B7280" />
        <Text style={styles.helpfulText}>Helpful ({item.helpful})</Text>
      </TouchableOpacity>
    </View>
  </View>
));
ReviewItem.displayName = 'ReviewItem';

// renderItem wrappers — defined outside component so they're never re-created
const renderListingItem = ({ item }: { item: Listing }) => <ListingItem item={item} />;
const renderReviewItem = ({ item }: { item: Review }) => <ReviewItem item={item} />;



// ─── Screen ──────────────────────────────────────────────────────────────────

export default function SellerProfileScreen() {
  const router = useRouter();
  const { sellerId } = useLocalSearchParams<{ sellerId: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [seller, setSeller] = useState<Seller | null>(null);
  const [sellerListings, setSellerListings] = useState<Listing[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [ratingStats, setRatingStats] = useState(() => getSellerRatingStats(sellerId || ''));
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'listings' | 'reviews'>('listings');

  // Keep a ref so callbacks always see fresh sellerId without re-creating
  const sellerIdRef = useRef(sellerId);
  sellerIdRef.current = sellerId;

  useEffect(() => {
    let cancelled = false;

    const loadSellerData = async () => {
      try {
        setLoading(true);
        const id = sellerIdRef.current || '';

        // All sync reads — no actual async needed, but kept async-compatible
        const listingWithSeller = listings.find(l => l.seller.id === id);
        if (!cancelled && listingWithSeller) {
          setSeller(listingWithSeller.seller);
          setSellerListings(listings.filter(l => l.seller.id === id));
          setReviews(getSellerReviews(id));
          setRatingStats(getSellerRatingStats(id));
        }
      } catch (error) {
        console.error('Failed to load seller data:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadSellerData();
    return () => { cancelled = true; }; // prevent state updates if unmounted
  }, [sellerId]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleReviewSubmit = useCallback(async (review: Omit<Review, 'id' | 'createdAt'>) => {
    try {
      const newReview: Review = {
        ...review,
        id: `r${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setReviews(prev => [newReview, ...prev]);
      setRatingStats(getSellerRatingStats(sellerIdRef.current || ''));
      setShowRatingModal(false);
    } catch (error) {
      console.error('Failed to submit review:', error);
    }
  }, []); // no deps — uses ref + stable setters

  const openRatingModal = useCallback(() => setShowRatingModal(true), []);
  const closeRatingModal = useCallback(() => setShowRatingModal(false), []);
  const switchToListings = useCallback(() => setActiveTab('listings'), []);
  const switchToReviews = useCallback(() => setActiveTab('reviews'), []);
  const goBack = useCallback(() => router.back(), [router]);

  // ── Empty states — useMemo so styles is defined; [] deps = created once ───

  const emptyListings = useMemo(() => (
    <View style={styles.emptyState}>
      <Ionicons name="cube-outline" size={48} color="#D1D5DB" />
      <Text style={styles.emptyStateText}>No listings yet</Text>
      <Text style={styles.emptyStateSubtext}>This seller hasn't posted any listings</Text>
    </View>
  ), []);

  const emptyReviews = useMemo(() => (
    <View style={styles.emptyState}>
      <Ionicons name="star-outline" size={48} color="#D1D5DB" />
      <Text style={styles.emptyStateText}>No reviews yet</Text>
      <Text style={styles.emptyStateSubtext}>Be the first to review this seller!</Text>
    </View>
  ), []);

  // ── Derived values ─────────────────────────────────────────────────────────

  // useMemo so this doesn't recompute on every render
  const userHasReviewed = useMemo(
    () => reviews.some(r => r.reviewerId === user?.id),
    [reviews, user?.id],
  );

  const listingsCount = sellerListings.length;
  const reviewsCount = reviews.length;

  // ── Loading / error states ─────────────────────────────────────────────────

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Loading seller profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!seller) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="person-outline" size={48} color="#9CA3AF" />
          <Text style={styles.errorText}>Seller not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={goBack}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Seller Profile</Text>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="share-outline" size={24} color={Colors.background} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Seller Info */}
        <View style={styles.sellerInfoSection}>
          <LinearGradient
            colors={GRADIENT_COLORS}
            start={GRADIENT_START}
            end={GRADIENT_END}
            style={styles.sellerHeader}
          >
            <View style={styles.sellerAvatarContainer}>
              <Image
                source={{ uri: seller.avatar }}
                style={styles.sellerAvatar}
                contentFit="cover"
                recyclingKey={seller.id}
                transition={150}
              />
              {seller.isVerified && (
                <View style={styles.verifiedOverlay}>
                  <Ionicons name="checkmark-circle" size={20} color="white" />
                </View>
              )}
            </View>
            <Text style={styles.sellerName}>{seller.name}</Text>
            {seller.shopName && (
              <Text style={styles.shopName}>{seller.shopName}</Text>
            )}
            <View style={styles.sellerBadges}>
              {seller.isDealer && (
                <View style={styles.dealerBadge}>
                  <Ionicons name="storefront" size={12} color="white" />
                  <Text style={styles.dealerBadgeText}>Dealer</Text>
                </View>
              )}
              <View style={styles.memberBadge}>
                <Text style={styles.memberBadgeText}>Member {seller.accountAge}</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.sellerStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{seller.totalListings}</Text>
              <Text style={styles.statLabel}>Listings</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{seller.responseRate}%</Text>
              <Text style={styles.statLabel}>Response</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{seller.trustScore}</Text>
              <Text style={styles.statLabel}>Trust Score</Text>
            </View>
          </View>

          <SellerRatingDisplay
            seller={seller}
            onPress={openRatingModal}
            showFullDetails={true}
          />

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.chatButton}>
              <Ionicons name="chatbubble-outline" size={20} color="#3B82F6" />
              <Text style={styles.chatButtonText}>Chat</Text>
            </TouchableOpacity>
            {!userHasReviewed && user?.id !== seller.id && (
              <TouchableOpacity style={styles.reviewButton} onPress={openRatingModal}>
                <Ionicons name="star-outline" size={20} color="white" />
                <Text style={styles.reviewButtonText}>Rate Seller</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'listings' && styles.activeTab]}
            onPress={switchToListings}
          >
            <Text style={[styles.tabText, activeTab === 'listings' && styles.activeTabText]}>
              Listings ({listingsCount})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'reviews' && styles.activeTab]}
            onPress={switchToReviews}
          >
            <Text style={[styles.tabText, activeTab === 'reviews' && styles.activeTabText]}>
              Reviews ({reviewsCount})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        {activeTab === 'listings' && (
          <View style={styles.tabContent}>
            {listingsCount > 0 ? (
              <FlatList
                data={sellerListings}
                renderItem={renderListingItem}
                keyExtractor={listingKeyExtractor}
                scrollEnabled={false}
                numColumns={2}
                columnWrapperStyle={styles.listingsRow}
                contentContainerStyle={styles.listingsContainer}
                {...FLATLIST_CONFIG}
              />
            ) : emptyListings}
          </View>
        )}

        {activeTab === 'reviews' && (
          <View style={styles.tabContent}>
            {reviewsCount > 0 ? (
              <FlatList
                data={reviews}
                renderItem={renderReviewItem}
                keyExtractor={reviewKeyExtractor}
                scrollEnabled={false}
                contentContainerStyle={styles.reviewsContainer}
                {...FLATLIST_CONFIG}
              />
            ) : emptyReviews}
          </View>
        )}
      </ScrollView>

      <SellerRating
        seller={seller}
        visible={showRatingModal}
        onClose={closeRatingModal}
        onSubmitReview={handleReviewSubmit}
        existingReviews={reviews}
        userHasReviewed={userHasReviewed}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.primaryDark },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.primary,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerButton: { padding: 8, borderRadius: 20 },
  headerTitle: { fontSize: 18, fontWeight: '600', color: Colors.background },
  content: { backgroundColor: Colors.background, flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { fontSize: 16, color: '#6B7280', marginTop: 12 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  errorText: { fontSize: 18, fontWeight: '600', color: '#6B7280', marginTop: 16, marginBottom: 24 },
  backButton: { paddingHorizontal: 24, paddingVertical: 12, backgroundColor: '#3B82F6', borderRadius: 8 },
  backButtonText: { color: 'white', fontWeight: '500' },
  sellerInfoSection: { backgroundColor: 'white', marginBottom: 16 },
  sellerHeader: { alignItems: 'center', padding: 24, paddingBottom: 32 },
  sellerAvatarContainer: { position: 'relative', marginBottom: 16 },
  sellerAvatar: { width: 80, height: 80, borderRadius: 40 },
  verifiedOverlay: {
    position: 'absolute', bottom: 0, right: 0,
    backgroundColor: '#10B981', borderRadius: 12, padding: 4,
  },
  sellerName: { fontSize: 20, fontWeight: '600', color: 'black', marginBottom: 4 },
  shopName: { fontSize: 14, color: 'rgba(0, 0, 0, 0.8)', marginBottom: 12 },
  sellerBadges: { flexDirection: 'row', gap: 8 },
  dealerBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.primary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
  },
  dealerBadgeText: { fontSize: 12, color: 'white', marginLeft: 4, fontWeight: '500' },
  memberBadge: {
    backgroundColor: Colors.primary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
  },
  memberBadgeText: { fontSize: 12, color: 'white', fontWeight: '500' },
  sellerStats: { flexDirection: 'row', padding: 16, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '600', color: '#1F2937' },
  statLabel: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: '#E5E7EB', marginHorizontal: 16 },
  actionButtons: { flexDirection: 'row', padding: 16, gap: 12 },
  chatButton: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    padding: 12, borderWidth: 1, borderColor: '#3B82F6', borderRadius: 8,
  },
  chatButtonText: { fontSize: 14, fontWeight: '500', color: '#3B82F6', marginLeft: 8 },
  reviewButton: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    padding: 12, backgroundColor: '#3B82F6', borderRadius: 8,
  },
  reviewButtonText: { fontSize: 14, fontWeight: '500', color: 'white', marginLeft: 8 },
  tabs: { flexDirection: 'row', backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  tab: { flex: 1, paddingVertical: 16, alignItems: 'center' },
  activeTab: { borderBottomWidth: 2, borderBottomColor: '#3B82F6' },
  tabText: { fontSize: 14, fontWeight: '500', color: '#6B7280' },
  activeTabText: { color: '#3B82F6' },
  tabContent: { flex: 1 },
  listingsContainer: { padding: 16 },
  listingsRow: { justifyContent: 'space-between' },
  listingItem: { width: '48%', marginBottom: 16 },
  reviewsContainer: { padding: 16 },
  reviewItem: {
    backgroundColor: 'white', padding: 16, borderRadius: 12, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  reviewerInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  reviewerAvatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#E5E7EB',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  reviewerInitial: { fontSize: 16, fontWeight: '600', color: '#6B7280' },
  reviewerDetails: { flex: 1 },
  reviewerName: { fontSize: 14, fontWeight: '600', color: '#1F2937', marginBottom: 4 },
  reviewRating: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  reviewDate: { fontSize: 12, color: '#9CA3AF' },
  verifiedBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#D1FAE5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
  },
  verifiedText: { fontSize: 10, color: '#10B981', marginLeft: 2, fontWeight: '500' },
  reviewComment: { fontSize: 14, color: '#4B5563', lineHeight: 20, marginBottom: 12 },
  reviewActions: { flexDirection: 'row', justifyContent: 'flex-end' },
  helpfulButton: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#F3F4F6',
  },
  helpfulText: { fontSize: 12, color: '#6B7280', marginLeft: 4 },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyStateText: { fontSize: 16, fontWeight: '500', color: '#6B7280', marginTop: 12 },
  emptyStateSubtext: { fontSize: 14, color: '#9CA3AF', marginTop: 4 },
});