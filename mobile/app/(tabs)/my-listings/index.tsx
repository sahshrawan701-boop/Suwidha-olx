import React, { useState, useCallback, useMemo, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';
import { listings } from '@/mocks/data';
import { EmptyState } from '@/components/EmptyState';
import type { Listing } from '@/types';

// ─── Module-level constants ───────────────────────────────────────────────────

// Dedup logic runs once at module load — never on re-render
const myListings = (() => {
  const ids = new Set<string>();
  const result: Listing[] = [];
  const candidates = [
    listings[11],
    ...listings.filter(l => l.seller.id === 's1'),
    listings[13],
  ];
  for (const item of candidates) {
    if (item && !ids.has(item.id)) {
      ids.add(item.id);
      result.push(item);
    }
  }
  return result;
})();

// keyExtractor outside component — stable reference, zero allocation per render
const keyExtractor = (item: Listing) => item.id;

// FlatList perf config — extracted as constant so it's never re-created
const FLATLIST_CONFIG = {
  removeClippedSubviews: true,
  maxToRenderPerBatch: 8,
  windowSize: 5,
  initialNumToRender: 6,
  updateCellsBatchingPeriod: 30,
} as const;

// Pure functions at module scope — no closure, never re-created
function formatPrice(price: number, currency: string): string {
  if (price >= 100000) {
    return `${currency}${(price / 100000).toFixed(price % 100000 === 0 ? 0 : 1)}L`;
  }
  return `${currency}${price.toLocaleString('en-IN')}`;
}

function getDaysRemaining(expiresAt: string): number {
  const now = new Date();
  const expiry = new Date(expiresAt);
  return Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

// ─── Memoised sub-components ─────────────────────────────────────────────────

interface ListingCardProps {
  item: Listing;
  onPress: (id: string) => void;
  onRelist: (id: string) => void;
  onDelete: (id: string) => void;
  onBoost: () => void;
  onEdit: (id: string) => void;
}

const ListingCard = React.memo(({
  item, onPress, onRelist, onDelete, onBoost, onEdit,
}: ListingCardProps) => {
  const daysLeft = getDaysRemaining(item.expiresAt);
  const isExpiring = daysLeft > 0 && daysLeft <= 5;

  return (
    <TouchableOpacity
      style={styles.listingRow}
      onPress={() => onPress(item.id)}
      activeOpacity={0.7}
    >
      <Image
        source={item.images[0] ? { uri: item.images[0] } : null}
        style={styles.listingImage}
        contentFit="cover"
        recyclingKey={item.id}
        transition={150}
      />
      {item.isExpired && (
        <View style={styles.expiredOverlay}>
          <Text style={styles.expiredLabel}>EXPIRED</Text>
        </View>
      )}
      <View style={styles.listingInfo}>
        <Text style={styles.listingPrice}>{formatPrice(item.price, item.currency)}</Text>
        <Text style={styles.listingTitle} numberOfLines={1}>{item.title}</Text>
        <View style={styles.listingMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="eye" size={12} color={Colors.textTertiary} />
            <Text style={styles.metaText}>{item.viewCount}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="location" size={12} color={Colors.textTertiary} />
            <Text style={styles.metaText}>{item.city}</Text>
          </View>
          {!item.isExpired && (
            <View style={styles.metaItem}>
              <Ionicons name="time" size={12} color={isExpiring ? Colors.warning : Colors.textTertiary} />
              <Text style={[styles.metaText, isExpiring && styles.expiringText]}>
                {daysLeft > 0 ? `${daysLeft}d left` : 'Expiring today'}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.actionRow}>
          {item.isExpired ? (
            <TouchableOpacity style={styles.relistButton} onPress={() => onRelist(item.id)}>
              <Ionicons name="refresh" size={13} color={Colors.primary} />
              <Text style={styles.relistText}>Relist</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.boostBtn} onPress={onBoost}>
              <Ionicons name="flash" size={13} color={Colors.featured} />
              <Text style={styles.boostBtnText}>Boost</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.editAction} onPress={() => onEdit(item.id)}>
            <Ionicons name="create-outline" size={14} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconAction} onPress={() => onDelete(item.id)}>
            <Ionicons name="trash" size={15} color={Colors.danger} />
          </TouchableOpacity>
        </View>
      </View>
      {item.isFeatured && (
        <View style={styles.featuredTag}>
          <Ionicons name="flash" size={10} color={Colors.white} />
        </View>
      )}
    </TouchableOpacity>
  );
});
ListingCard.displayName = 'ListingCard';

// ─── Empty state components — stable references via module-level constants ────
const EMPTY_ACTIVE = (
  <EmptyState title="No active listings" subtitle="Post your first ad to start selling" />
);
const EMPTY_EXPIRED = (
  <EmptyState title="No expired listings" subtitle="Expired listings will appear here" />
);

// ─── Screen ──────────────────────────────────────────────────────────────────

export default function MyListingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<Listing[]>(myListings);
  const [activeTab, setActiveTab] = useState<'active' | 'expired'>('active');

  // Derived lists — only recomputed when items change
  const { activeListings, expiredListings } = useMemo(() => ({
    activeListings: items.filter(l => !l.isExpired),
    expiredListings: items.filter(l => l.isExpired),
  }), [items]);

  const displayList = activeTab === 'active' ? activeListings : expiredListings;

  // ── Navigation handlers — stable, no per-item closures in renderItem ───────

  const handlePress = useCallback((id: string) => {
    router.push(`/listing/${id}` as any);
  }, [router]);

  const handleEdit = useCallback((id: string) => {
    router.push(`/edit-listing?id=${id}` as any);
  }, [router]);

  const handleBoost = useCallback(() => {
    router.push('/boost' as any);
  }, [router]);

  // ── Relist & Delete use refs to avoid stale closures ─────────────────────

  const itemsRef = useRef(items);
  itemsRef.current = items;

  const handleRelist = useCallback((id: string) => {
    Alert.alert('Relist', 'Your listing will be relisted for 30 days.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Relist',
        onPress: () => setItems(prev => prev.map(l => l.id === id ? { ...l, isExpired: false } : l)),
      },
    ]);
  }, []); // no deps — setItems is stable, id comes from arg

  const handleDelete = useCallback((id: string) => {
    Alert.alert('Delete Listing', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setItems(prev => prev.filter(l => l.id !== id)),
      },
    ]);
  }, []); // no deps — setItems is stable, id comes from arg

  // ── renderItem — passes stable callbacks, React.memo does the rest ─────────

  const renderItem = useCallback(({ item }: { item: Listing }) => (
    <ListingCard
      item={item}
      onPress={handlePress}
      onRelist={handleRelist}
      onDelete={handleDelete}
      onBoost={handleBoost}
      onEdit={handleEdit}
    />
  ), [handlePress, handleRelist, handleDelete, handleBoost, handleEdit]);

  // ── Tab switch handler — stable ────────────────────────────────────────────

  const switchToActive = useCallback(() => setActiveTab('active'), []);
  const switchToExpired = useCallback(() => setActiveTab('expired'), []);

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Ads</Text>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'active' && styles.tabActive]}
          onPress={switchToActive}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}>
            Active ({activeListings.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'expired' && styles.tabActive]}
          onPress={switchToExpired}
        >
          <Text style={[styles.tabText, activeTab === 'expired' && styles.tabTextActive]}>
            Expired ({expiredListings.length})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={displayList}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={activeTab === 'active' ? EMPTY_ACTIVE : EMPTY_EXPIRED}
        {...FLATLIST_CONFIG}
      />
    </View>
  );
}

// Styles unchanged from original
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primaryDark,
  },
  header: {
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: Colors.primary,
    shadowColor: "#1E40AF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 4,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600' as const,
    color: Colors.background,
    letterSpacing: -0.5,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#f9faf9',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.textTertiary,
  },
  tabTextActive: {
    color: Colors.primary,
    fontWeight: '700' as const,
  },
  listContent: {
    padding: 12,
    paddingBottom: 40,
    flexGrow: 1,
    backgroundColor: Colors.white,
  },
  listingRow: {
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
  listingImage: {
    height: 'auto' as any,
    minHeight: 120,
    aspectRatio: 1,
    backgroundColor: Colors.skeleton,
  },
  expiredOverlay: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 110,
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  expiredLabel: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 1,
  },
  listingInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  listingPrice: {
    fontSize: 17,
    fontWeight: '800' as const,
    color: Colors.text,
  },
  listingTitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
    marginBottom: 6,
  },
  listingMeta: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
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
  expiringText: {
    color: Colors.warning,
    fontWeight: '600' as const,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  relistButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  relistText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  boostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.featuredBg,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  boostBtnText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: Colors.featured,
  },
  editAction: {
    padding: 6,
  },
  iconAction: {
    padding: 6,
  },
  featuredTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: Colors.featured,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
});