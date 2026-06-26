import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Seller } from '@/types';

interface SellerRatingDisplayProps {
  seller: Seller;
  onPress?: () => void;
  showFullDetails?: boolean;
}

export default function SellerRatingDisplay({
  seller,
  onPress,
  showFullDetails = false,
}: SellerRatingDisplayProps) {
  const renderStars = (rating: number, size: number = 12) => {
    return (
      <View style={styles.starContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons
            key={star}
            name={star <= rating ? 'star' : 'star-outline'}
            size={size}
            color={star <= rating ? '#FFB800' : '#D1D5DB'}
          />
        ))}
      </View>
    );
  };

  const hasRatings = seller.averageRating && seller.totalReviews && seller.totalReviews > 0;

  return (
    <TouchableOpacity
      style={[styles.container, showFullDetails && styles.fullDetailsContainer]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.sellerInfo}>
        <View style={styles.sellerHeader}>
          <View style={styles.sellerNameSection}>
            {/* Seller name and badges removed */}
          </View>
          
          {hasRatings && (
            <View style={styles.ratingSection}>
              <View style={styles.ratingStars}>
                {renderStars(Math.round(seller.averageRating!))}
              </View>
              <Text style={styles.ratingText}>
                {seller.averageRating!.toFixed(1)} ({seller.totalReviews})
              </Text>
            </View>
          )}
        </View>

        {showFullDetails && (
          <View style={styles.sellerDetails}>
            {/* Additional details can be added here if needed */}
          </View>
        )}

        {!hasRatings && (
          <View style={styles.noRatings}>
            <Text style={styles.noRatingsText}>No ratings yet</Text>
          </View>
        )}
      </View>

      {onPress && (
        <View style={styles.arrowContainer}>
          <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  fullDetailsContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sellerInfo: {
    flex: 1,
  },
  sellerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  sellerNameSection: {
    flex: 1,
  },
  sellerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginRight: 6,
  },
  verifiedText: {
    fontSize: 10,
    color: '#10B981',
    marginLeft: 2,
    fontWeight: '500',
  },
  dealerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  dealerText: {
    fontSize: 10,
    color: '#3B82F6',
    marginLeft: 2,
    fontWeight: '500',
  },
  ratingSection: {
    alignItems: 'flex-end',
  },
  ratingStars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  sellerDetails: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '500',
    color: '#1F2937',
  },
  noRatings: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  noRatingsText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  arrowContainer: {
    marginLeft: 12,
  },
  starContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
