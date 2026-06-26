import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Colors from '@/constants/colors';
import type { Seller } from '@/types';

interface SellerBadgeProps {
  seller: Seller;
  showResponseRate?: boolean;
  showChevron?: boolean;
  size?: 'small' | 'medium' | 'large';
}

function SellerBadgeComponent({ seller, showResponseRate = false, showChevron = false, size = 'medium' }: SellerBadgeProps) {
  const router = useRouter();

  const avatarSize = size === 'small' ? 32 : size === 'medium' ? 42 : 56;
  const nameSize = size === 'small' ? 12 : size === 'medium' ? 14 : 16;

  const getResponseColor = (rate: number) => {
    if (rate >= 80) return Colors.responseGreen;
    if (rate >= 50) return Colors.responseYellow;
    return Colors.responseRed;
  };

  const handlePress = () => {
    if (seller.isDealer) {
      router.push(`/seller/${seller.id}` as any);
    }
  };

  const getActiveColor = (lastActive: string) => {
    if (lastActive.includes('min') || lastActive === 'Online' || lastActive.includes('hour')) {
      return Colors.active;
    }
    if (lastActive.includes('today') || lastActive.includes('week')) {
      return Colors.warning;
    }
    return Colors.inactive;
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      disabled={!seller.isDealer && !showChevron}
      activeOpacity={0.7}
    >
      <View style={styles.avatarContainer}>
        <Image
          source={{ uri: seller.avatar }}
          style={[styles.avatar, { width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 }]}
          contentFit="cover"
        />
        <View style={[styles.onlineDot, { backgroundColor: getActiveColor(seller.lastActive) }]} />
      </View>
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, { fontSize: nameSize }]} numberOfLines={1}>{seller.name}</Text>
          {seller.isVerified && <Ionicons name="checkmark-circle" size={14} color={Colors.verified} />}
          {seller.isDealer && <Ionicons name="storefront" size={13} color={Colors.primary} />}
        </View>
        {showResponseRate && (
          <View style={styles.rateRow}>
            <Text style={[styles.rate, { color: getResponseColor(seller.responseRate) }]}>
              {seller.responseRate}% response
            </Text>
            <Text style={styles.dot}>·</Text>
            <Text style={styles.activeText}>{seller.lastActive}</Text>
          </View>
        )}
      </View>
      {showChevron && <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />}
    </TouchableOpacity>
  );
}

export const SellerBadge = React.memo(SellerBadgeComponent);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    backgroundColor: Colors.skeleton,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  info: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  name: {
    fontWeight: '600' as const,
    color: Colors.text,
  },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  rate: {
    fontSize: 12,
    fontWeight: '500' as const,
  },
  dot: {
    color: Colors.textTertiary,
    fontSize: 12,
  },
  activeText: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
});
