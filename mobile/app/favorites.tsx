import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';
import { EmptyState } from '@/components/EmptyState';
import { useAuth } from '@/store/auth';
import type { FavoriteItem, Listing } from '@/types';

// ─── Module-level constants (never re-created) ───────────────────────────────

// keyExtractor defined outside component — stable reference, zero allocation per render
const keyExtractor = (item: FavoriteItem) => item.id;

// FlatList perf tuning constants
const FLATLIST_CONFIG = {
  removeClippedSubviews: true,   // unmount off-screen items
  maxToRenderPerBatch: 8,        // fewer items per JS frame → smoother scroll
  windowSize: 5,                 // render 2.5 screens above & below viewport
  initialNumToRender: 6,         // only what fits first screen
  updateCellsBatchingPeriod: 30, // ms between batch renders
} as const;

// formatPrice is pure — define once at module scope
function formatPrice(price: number, currency: string): string {
  if (price >= 100000) {
    return `${currency}${(price / 100000).toFixed(price % 100000 === 0 ? 0 : 1)}L`;
  }
  return `${currency}${price.toLocaleString('en-IN')}`;
}

// ─── Memoised sub-component ──────────────────────────────────────────────────
// Extracting FavoriteCard prevents the parent's render from re-rendering every card

interface FavoriteCardProps {
  item: FavoriteItem;
  listing: Listing;
  onPress: (id: string) => void;
  onRemove: (listingId: string) => void;
}

const FavoriteCard = React.memo(({ item, listing, onPress, onRemove }: FavoriteCardProps) => (
  <TouchableOpacity
    style={styles.card}
    onPress={() => onPress(listing.id)}
    activeOpacity={0.7}
  >
    <Image
      source={listing.images[0] ? { uri: listing.images[0] } : null}
      style={styles.cardImage}
      contentFit="cover"
      recyclingKey={listing.id}   // reuse image views while scrolling
      transition={150}            // fast fade instead of pop-in
    />
    <View style={styles.cardInfo}>
      <Text style={styles.cardPrice}>{formatPrice(listing.price, listing.currency)}</Text>
      <Text style={styles.cardTitle} numberOfLines={2}>{listing.title}</Text>
      <View style={styles.cardMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="location" size={11} color={Colors.textTertiary} />
          <Text style={styles.metaText}>{listing.city}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="eye" size={11} color={Colors.textTertiary} />
          <Text style={styles.metaText}>{listing.viewCount}</Text>
        </View>
      </View>
      <Text style={styles.savedAt}>Saved {item.savedAt}</Text>
    </View>
    <TouchableOpacity
      style={styles.removeBtn}
      onPress={() => onRemove(item.listingId)}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Ionicons name="heart" size={18} color={Colors.danger} />
    </TouchableOpacity>
  </TouchableOpacity>
));
FavoriteCard.displayName = 'FavoriteCard';

// ─── Listings cache — load mock module exactly once ──────────────────────────
let _listingsCache: Listing[] | null = null;

function getListings(): Listing[] {
  if (_listingsCache) return _listingsCache;
  const cached = (globalThis as any).__MOBILE_MOCKS__?.listings;
  if (cached) { _listingsCache = cached as Listing[]; return _listingsCache; }
  try {
    _listingsCache = (require('@/mocks/data').listings as Listing[]);
  } catch {
    _listingsCache = [];
  }
  return _listingsCache!;
}

// ─── Screen ──────────────────────────────────────────────────────────────────

export default function FavoritesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { savedItems, toggleSaved } = useAuth();

  // Optimistic UI — mirrors savedItems but updates instantly on user action
  const [optimisticSavedItems, setOptimisticSavedItems] = useState(savedItems);

  // Keep a ref so callbacks always see the latest savedItems without being
  // recreated (avoids stale-closure bugs in deleteAllFavorites)
  const savedItemsRef = useRef(savedItems);
  useEffect(() => {
    savedItemsRef.current = savedItems;
    setOptimisticSavedItems(savedItems);
  }, [savedItems]);

  // Pre-build a Map so lookup is O(1) instead of O(n) per card
  const listingMap = useMemo<Map<string, Listing>>(() => {
    const listings = getListings();
    return new Map(listings.map(l => [l.id, l]));
  }, []); // empty deps — mock data never changes at runtime

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleNavigate = useCallback((id: string) => {
    router.push(`/listing/${id}` as any);
  }, [router]);

  const removeFavorite = useCallback((listingId: string) => {
    setOptimisticSavedItems(prev => prev.filter(item => item.listingId !== listingId));
    // Defer store write off the JS frame so the UI updates without blocking
    setTimeout(() => toggleSaved(listingId), 0);
  }, [toggleSaved]);

  const deleteAllFavorites = useCallback(() => {
    Alert.alert(
      'Delete All Favorites',
      'Are you sure you want to delete all saved items? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: () => {
            setOptimisticSavedItems([]);
            // Use ref so this closure never captures a stale savedItems array
            const items = savedItemsRef.current;
            setTimeout(() => items.forEach(item => toggleSaved(item.listingId)), 0);
          },
        },
      ],
    );
  }, [toggleSaved]); // no dependency on savedItems — uses ref instead

  // ── renderItem ────────────────────────────────────────────────────────────

  const renderItem = useCallback(({ item }: { item: FavoriteItem }) => {
    const listing = listingMap.get(item.listingId);
    if (!listing) return null;
    return (
      <FavoriteCard
        item={item}
        listing={listing}
        onPress={handleNavigate}
        onRemove={removeFavorite}
      />
    );
  }, [listingMap, handleNavigate, removeFavorite]);

  // ── ListEmptyComponent — stable reference ─────────────────────────────────
  const emptyComponent = useMemo(() => (
    <EmptyState
      title="No saved items"
      subtitle="Tap the heart icon on listings to save them here"
    />
  ), []);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Saved Items</Text>
        <TouchableOpacity
          style={[
            styles.deleteAllButton,
            optimisticSavedItems.length === 0 && styles.deleteAllButtonDisabled
          ]}
          onPress={optimisticSavedItems.length > 0 ? deleteAllFavorites : undefined}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          disabled={optimisticSavedItems.length === 0}
        >
          <Ionicons 
            name="trash-outline" 
            size={22} 
            color={optimisticSavedItems.length === 0 ? `${Colors.background}40` : Colors.background} 
          />
        </TouchableOpacity>
      </View>

      <FlatList
        data={optimisticSavedItems}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={emptyComponent}
        {...FLATLIST_CONFIG}
      />
    </View>
  );
}

// Styles are unchanged from the original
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
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600' as const,
    color: Colors.background,
    letterSpacing: -0.5,
    flex: 1,
    textAlign: 'center',
  },
  deleteAllButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  deleteAllButtonDisabled: {
    opacity: 0,
  },
  listContent: {
    padding: 12,
    paddingBottom: 40,
    flexGrow: 1,
    backgroundColor: Colors.white,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  cardImage: {
    width: 110,
    minHeight: 110,
    backgroundColor: Colors.skeleton,
  },
  cardInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  cardPrice: {
    fontSize: 17,
    fontWeight: '800' as const,
    color: Colors.text,
  },
  cardTitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
    marginBottom: 6,
  },
  cardMeta: {
    flexDirection: 'row',
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontSize: 11,
    color: Colors.textTertiary,
  },
  savedAt: {
    fontSize: 10,
    color: Colors.textTertiary,
    marginTop: 6,
  },
  removeBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 4,
  },
});