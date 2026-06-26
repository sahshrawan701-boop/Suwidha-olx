import React, { memo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';

interface OptimizedFilterChipProps {
  label: string;
  onRemove: () => void;
}

function OptimizedFilterChipComponent({ label, onRemove }: OptimizedFilterChipProps) {
  const handleRemove = useCallback(() => {
    onRemove();
  }, [onRemove]);

  return (
    <View style={styles.appliedChip}>
      <Text style={styles.appliedChipText}>{label}</Text>
      <TouchableOpacity
        onPress={handleRemove}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="close" size={13} color={Colors.primary} />
      </TouchableOpacity>
    </View>
  );
}

export const OptimizedFilterChip = memo(OptimizedFilterChipComponent);

const styles = StyleSheet.create({
  appliedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    gap: 6,
  },
  appliedChipText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '500',
  },
});
