import React, { memo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import type { Category } from '@/types';

interface OptimizedCategoryItemProps {
  category: Category;
  onPress: (category: Category) => void;
}

function OptimizedCategoryItemComponent({ category, onPress }: OptimizedCategoryItemProps) {
  const handlePress = useCallback(() => {
    onPress(category);
  }, [category, onPress]);

  const getImageSource = useCallback(() => {
    switch (category.name) {
      case "Phones":
        return require("@/assets/images/phones.png");
      case "Property":
        return require("@/assets/images/building.png");
      case "Electronics":
        return require("@/assets/images/electronics.png");
      case "Bikes":
        return require("@/assets/images/bikes.png");
      case "Cars":
        return require("@/assets/images/car.png");
      default:
        return require("@/assets/images/car.png");
    }
  }, [category.name]);

  return (
    <TouchableOpacity
      style={styles.categoryItem}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={[styles.categoryIcon, { backgroundColor: "#f0f0f0" }]}>
        <Image
          source={getImageSource()}
          style={styles.categoryIconImage}
          resizeMode="contain"
        />
      </View>
      <Text style={styles.categoryText}>{category.name}</Text>
    </TouchableOpacity>
  );
}

export const OptimizedCategoryItem = memo(OptimizedCategoryItemComponent);

const styles = StyleSheet.create({
  categoryItem: {
    alignItems: 'center',
    marginRight: 16,
    minWidth: 70,
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  categoryIconImage: {
    width: 28,
    height: 28,
  },
  categoryText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
});
