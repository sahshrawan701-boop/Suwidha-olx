import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import Colors from '@/constants/colors';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: object;
}

function SkeletonComponent({ width = '100%', height = 16, borderRadius = 8, style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        { width: width as number, height, borderRadius, opacity },
        style,
      ]}
    />
  );
}

export const Skeleton = React.memo(SkeletonComponent);

export function ListingCardSkeleton() {
  return (
    <View style={styles.cardSkeleton}>
      <Skeleton height={130} borderRadius={0} />
      <View style={styles.cardSkeletonInfo}>
        <Skeleton width={80} height={18} />
        <Skeleton height={14} style={{ marginTop: 6 }} />
        <Skeleton width={120} height={12} style={{ marginTop: 6 }} />
      </View>
    </View>
  );
}

export function HomeScreenSkeleton() {
  return (
    <View style={styles.homeSkeleton}>
      <Skeleton height={40} borderRadius={20} style={{ marginHorizontal: 16, marginTop: 12 }} />
      <View style={styles.categoryRow}>
        {[1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={styles.categorySkeleton}>
            <Skeleton width={52} height={52} borderRadius={26} />
            <Skeleton width={48} height={10} style={{ marginTop: 6 }} />
          </View>
        ))}
      </View>
      <View style={styles.gridRow}>
        <ListingCardSkeleton />
        <ListingCardSkeleton />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: Colors.skeleton,
  },
  cardSkeleton: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    overflow: 'hidden',
    margin: 4,
  },
  cardSkeletonInfo: {
    padding: 10,
  },
  homeSkeleton: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  categoryRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 16,
  },
  categorySkeleton: {
    alignItems: 'center',
  },
  gridRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
  },
});
