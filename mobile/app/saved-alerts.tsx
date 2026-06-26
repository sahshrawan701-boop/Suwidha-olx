import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Switch,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';
import { EmptyState } from '@/components/EmptyState';
import { useAuth } from '@/store/auth';

export default function SavedAlertsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { savedSearches, toggleSavedSearch, toggleAlertForSearch, isAlertEnabledForSearch } = useAuth();

  const deleteSavedSearch = useCallback((searchQuery: string) => {
    Alert.alert(
      'Remove Saved Search',
      'This search will no longer appear in your saved alerts',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => toggleSavedSearch(searchQuery) },
      ]
    );
  }, [toggleSavedSearch]);

  const renderSavedSearch = useCallback(({ item }: { item: string }) => {
    const enabled = isAlertEnabledForSearch(item);
    return (
      <Animated.View style={[styles.alertCard, !enabled && styles.alertCardInactive]}>
        <View style={styles.alertTop}>
          <View style={[styles.alertIcon, enabled && styles.alertIconActive]}>
            {enabled ? (
              <Ionicons name="notifications" size={18} color={Colors.primary} />
            ) : (
              <Ionicons name="notifications-off" size={18} color={Colors.textTertiary} />
            )}
          </View>
          <View style={styles.alertInfo}>
            <Text style={styles.alertTitle} numberOfLines={1} ellipsizeMode="tail">
              {item}
            </Text>
            <Text style={styles.alertSubtitle}>Saved search alert</Text>
          </View>
          <TouchableOpacity 
            style={styles.deleteButton} 
            onPress={() => deleteSavedSearch(item)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            activeOpacity={0.7}
          >
            <Ionicons name="trash-outline" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>
        <View style={styles.alertBottom}>
          <View style={styles.switchContainer}>
            <Switch
              value={enabled}
              onValueChange={() => toggleAlertForSearch(item)}
              trackColor={{ false: Colors.borderLight, true: Colors.primary }}
              thumbColor={Colors.white}
              ios_backgroundColor={Colors.borderLight}
            />
          </View>
          <Text style={[styles.alertStatus, enabled && styles.alertStatusActive]}>
            {enabled ? 'Alerts enabled' : 'Alerts disabled'}
          </Text>
        </View>
      </Animated.View>
    );
  }, [deleteSavedSearch, isAlertEnabledForSearch, toggleAlertForSearch]);

  if (savedSearches.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.headerWithBack}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={Colors.background} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Saved Alerts</Text>
        </View>
        <View style={styles.emptyStateContainer}>
          <EmptyState
            icon={<Ionicons name="notifications-outline" size={48} color={Colors.textTertiary} />}
            title="No Saved Searches"
            subtitle="Save your search queries to get notified about new listings"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Saved Alerts</Text>
      </View>
      <FlatList
        data={savedSearches}
        keyExtractor={(item, index) => `search-${index}`}
        renderItem={renderSavedSearch}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 10,
  },
  backButton: {
    marginRight: 12,
    padding: 4,
    opacity: 0.9,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600' as const,
    color: Colors.background,
    letterSpacing: -0.5,
  },
  listContent: {
    padding: 16,
    paddingBottom: 20,
    flexGrow: 1,
    backgroundColor: Colors.white,
  },
alertCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f0f2f5',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  alertCardInactive: {
    opacity: 0.7,
    backgroundColor: '#fafbfc',
  },
  alertTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f0f2f5',
  },
  alertIconActive: {
    backgroundColor: `${Colors.primary}10`,
    borderColor: `${Colors.primary}20`,
  },
  alertInfo: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  alertSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  deleteButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
  },
  alertBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#f0f2f5',
  },
  switchContainer: {
    transform: [{ scale: 0.9 }],
  },
  alertStatus: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  alertStatusActive: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  emptyStateContainer: {
    flex: 1,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
});