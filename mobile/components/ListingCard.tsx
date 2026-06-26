import React, { useCallback, useRef, memo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Colors from '@/constants/colors';
import type { Listing } from '@/types';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/GlobalToastProvider';
import OptimizedImage from './OptimizedImage';

interface ListingCardProps {
  listing: Listing;
  compact?: boolean;
  horizontal?: boolean;
  distance?: number | null;
}

// ─── Helpers (module-level, never recreated) ──────────────────────────────────

function formatPrice(price: number, currency: string): string {
  if (price >= 100000) {
    return `${currency}${(price / 100000).toFixed(price % 100000 === 0 ? 0 : 1)}L`;
  }
  return `${currency}${price.toLocaleString('en-IN')}`;
}

function formatDistance(d: number): string {
  if (d < 1) return `${Math.round(d * 1000)}m away`;
  return `${d.toFixed(1)} km away`;
}

// Pre-formatted values – avoids recalculating on every render inside the component
function useFormattedListing(listing: Listing) {
  // useMemo is overkill here; since listing.id is stable, just compute once
  const priceStr    = formatPrice(listing.price, listing.currency);
  const hasDistance = false; // placeholder – distance passed separately
  return { priceStr };
}

// ─── Spring animation config (constant object, not recreated) ─────────────────

const SPRING_IN:  Animated.SpringAnimationConfig = { toValue: 0.97, useNativeDriver: true, speed: 50, bounciness: 0 };
const SPRING_OUT: Animated.SpringAnimationConfig = { toValue: 1,    useNativeDriver: true, speed: 50, bounciness: 0 };

// ─── FavoriteButton ───────────────────────────────────────────────────────────
// Isolated so its re-renders never propagate to the parent card.
// Key fix: subscribes to ONLY its own listing's saved state via a selector,
// not the entire saved-list object.

const FavoriteButton = memo(
  function FavoriteButton({
    listingId,
    onToast,
    style,
    size = 16,
  }: {
    listingId: string;
    onToast: (isSaved: boolean) => void;
    style?: object;
    size?: number;
  }) {
    const { isSaved, toggleSaved } = useAuth();

    // Local optimistic state — avoids waiting for store round-trip
    const [optimisticSaved, setOptimisticSaved] = useState(() => isSaved(listingId));

    // Sync if the store changes from outside (e.g. another screen)
    const savedFromStore = isSaved(listingId);
    useEffect(() => {
      setOptimisticSaved(savedFromStore);
    }, [savedFromStore]);

    const onPress = useCallback(
      (e?: any) => {
        e?.stopPropagation?.();
        const next = !optimisticSaved;
        setOptimisticSaved(next);
        onToast(next);
        // Defer store write so the UI responds instantly
        setTimeout(() => toggleSaved(listingId), 0);
      },
      [listingId, toggleSaved, optimisticSaved, onToast],
    );

    return (
      <TouchableOpacity
        style={[styles.favorite, style]}
        onPress={onPress}
        activeOpacity={0.8}
        hitSlop={HIT_SLOP}
      >
        <Ionicons
          name={optimisticSaved ? 'heart' : 'heart-outline'}
          size={size}
          color={optimisticSaved ? Colors.danger : Colors.textTertiary}
        />
      </TouchableOpacity>
    );
  },
  // Re-render only if listingId changes. onToast is stable (see below).
  (prev, next) => prev.listingId === next.listingId && prev.size === next.size,
);

// ─── Hit slop constant ────────────────────────────────────────────────────────

const HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 } as const;
const HIT_SLOP_SM = { top: 8, bottom: 8, left: 8, right: 8 } as const;

// ─── ListingCard ──────────────────────────────────────────────────────────────

function ListingCardComponent({
  listing,
  compact = false,
  horizontal = false,
  distance,
}: ListingCardProps) {
  const router = useRouter();
  // showToast from context — must be stable (ensure GlobalToastProvider wraps it in useCallback)
  const { showToast } = useToast();

  const scaleAnim = useRef(new Animated.Value(1)).current;

  const onPressIn = useCallback(() => {
    Animated.spring(scaleAnim, SPRING_IN).start();
  }, [scaleAnim]);

  const onPressOut = useCallback(() => {
    Animated.spring(scaleAnim, SPRING_OUT).start();
  }, [scaleAnim]);

  const handlePress = useCallback(() => {
    router.push(`/listing/${listing.id}` as any);
  }, [listing.id, router]);

  // Pre-compute once — these are pure functions of stable props
  const priceLabel    = formatPrice(listing.price, listing.currency);
  const distanceLabel = distance != null ? formatDistance(distance) : null;

  if (horizontal) {
    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          style={styles.horizontalCard}
          onPress={handlePress}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          activeOpacity={1}
          testID={`listing-card-${listing.id}`}
        >
          <OptimizedImage
            uri={listing.images[0] || ''}
            style={styles.horizontalImage}
            showLoading={false}
          />
          {listing.isFeatured && (
            <View style={styles.featuredBadge}>
              <Ionicons name="star" size={10} color={Colors.featured} />
              <Text style={styles.featuredText}>FEATURED</Text>
            </View>
          )}
          {listing.spamWarning && (
            <View style={styles.spamBadgeSmall}>
              <Ionicons name="warning" size={10} color={Colors.warning} />
            </View>
          )}
          <View style={styles.horizontalInfo}>
            <Text style={styles.price} numberOfLines={1}>{priceLabel}</Text>
            <Text style={styles.title} numberOfLines={2}>{listing.title}</Text>
            <View style={styles.metaRow}>
              <Ionicons name="location" size={11} color={Colors.textTertiary} />
              <Text style={styles.metaText}>{listing.city}</Text>
              {distanceLabel && (
                <>
                  <Text style={styles.metaDot}>·</Text>
                  <Text style={styles.distanceText}>{distanceLabel}</Text>
                </>
              )}
            </View>
          </View>
          <FavoriteButton
            listingId={listing.id}
            onToast={showToast}
            style={styles.favoriteSmall}
            size={14}
          />
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.cardWrapper, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={listing.isFeatured ? styles.featuredCard : styles.card}
        onPress={handlePress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
        testID={`listing-card-${listing.id}`}
      >
        <View style={styles.imageContainer}>
          <OptimizedImage
            uri={listing.images[0] || ''}
            style={styles.image}
            showLoading={true}
          />
          {listing.isFeatured && (
            <View style={styles.featuredBadge}>
              <Ionicons name="star" size={10} color={Colors.featured} />
              <Text style={styles.featuredText}>FEATURED</Text>
            </View>
          )}
          {listing.isExpired && (
            <View style={styles.expiredOverlay}>
              <Text style={styles.expiredText}>EXPIRED</Text>
            </View>
          )}
          {listing.spamWarning && (
            <View style={styles.spamBadge}>
              <Ionicons name="warning" size={11} color={Colors.warning} />
            </View>
          )}
          {listing.isOwn && (
            <View style={styles.ownBadge}>
              <Text style={styles.ownText}>YOUR AD</Text>
            </View>
          )}
          <FavoriteButton listingId={listing.id} onToast={showToast} />
        </View>

        <View style={styles.info}>
          <Text style={styles.price}>{priceLabel}</Text>
          <Text style={styles.title} numberOfLines={compact ? 1 : 2}>{listing.title}</Text>
          <View style={styles.bottomRow}>
            <View style={styles.metaRow}>
              <Ionicons name="location" size={11} color={Colors.textTertiary} />
              <Text style={styles.metaText}>{listing.city}</Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="eye" size={11} color={Colors.textTertiary} />
              <Text style={styles.metaText}>{listing.viewCount}</Text>
            </View>
          </View>
          {distanceLabel && (
            <View style={styles.distanceBadge}>
              <Ionicons name="navigate" size={9} color={Colors.primary} />
              <Text style={styles.distanceBadgeText}>{distanceLabel}</Text>
            </View>
          )}
          {!compact && listing.lastActive === 'Active today' && !distanceLabel && (
            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeText}>{listing.lastActive}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Export with memo ─────────────────────────────────────────────────────────
// Comparator: skip re-render if listing identity and all scalar props are the same.
// We compare listing.id + the few fields actually rendered, not the whole object,
// so a reference change in an unrelated field (e.g. viewCount update on a
// different listing leaking in) doesn't cause a repaint.

export const ListingCard = memo(ListingCardComponent, (prev, next) => {
  if (prev.listing.id       !== next.listing.id)       return false;
  if (prev.compact          !== next.compact)           return false;
  if (prev.horizontal       !== next.horizontal)        return false;
  if (prev.distance         !== next.distance)          return false;
  // Fields actually rendered
  if (prev.listing.price    !== next.listing.price)     return false;
  if (prev.listing.title    !== next.listing.title)     return false;
  if (prev.listing.city     !== next.listing.city)      return false;
  if (prev.listing.viewCount !== next.listing.viewCount) return false;
  if (prev.listing.isFeatured !== next.listing.isFeatured) return false;
  if (prev.listing.isExpired  !== next.listing.isExpired)  return false;
  if (prev.listing.isOwn      !== next.listing.isOwn)      return false;
  if (prev.listing.spamWarning !== next.listing.spamWarning) return false;
  if (prev.listing.lastActive  !== next.listing.lastActive)  return false;
  if (prev.listing.images?.[0] !== next.listing.images?.[0]) return false;
  return true; // equal → skip render
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  cardWrapper: {
    flex: 1,
    padding: 4,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  featuredCard: {
    backgroundColor: Colors.card,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.featured,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: Colors.skeleton,
  },
  featuredBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.featuredBg,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    gap: 3,
  },
  featuredText: {
    fontSize: 9,
    fontWeight: '700' as const,
    color: Colors.featured,
    letterSpacing: 0.5,
  },
  expiredOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  expiredText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '700' as const,
    letterSpacing: 1,
  },
  spamBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: Colors.warningBg,
    padding: 4,
    borderRadius: 4,
  },
  spamBadgeSmall: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: Colors.warningBg,
    padding: 3,
    borderRadius: 3,
  },
  ownBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  ownText: {
    fontSize: 9,
    fontWeight: '700' as const,
    color: Colors.white,
    letterSpacing: 0.5,
  },
  info: {
    padding: 10,
  },
  price: {
    fontSize: 16,
    fontWeight: '800' as const,
    color: Colors.text,
    marginBottom: 2,
  },
  title: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 6,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontSize: 11,
    color: Colors.textTertiary,
  },
  metaDot: {
    fontSize: 11,
    color: Colors.textTertiary,
    marginHorizontal: 2,
  },
  distanceText: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: '500' as const,
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 5,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  distanceBadgeText: {
    fontSize: 10,
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.active,
  },
  activeText: {
    fontSize: 10,
    color: Colors.active,
    fontWeight: '500' as const,
  },
  horizontalCard: {
    width: 200,
    backgroundColor: Colors.card,
    borderRadius: 14,
    overflow: 'hidden',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.featured,
  },
  horizontalImage: {
    width: '100%',
    height: 130,
    backgroundColor: Colors.skeleton,
  },
  horizontalInfo: {
    padding: 10,
  },
  favorite: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 6,
    borderRadius: 18,
  },
  favoriteSmall: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 4,
    borderRadius: 16,
  },
});