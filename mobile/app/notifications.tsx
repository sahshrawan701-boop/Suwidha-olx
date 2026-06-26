import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';
import { notifications } from '@/mocks/data';
import { EmptyState } from '@/components/EmptyState';
import type { Notification } from '@/types';

const ICON_MAP: Record<Notification['type'], { icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }> = {
  price_drop: { icon: 'trending-down', color: Colors.active, bg: '#ECFDF5' },
  expiry: { icon: 'time', color: Colors.warning, bg: Colors.warningBg },
  chat: { icon: 'chatbubble', color: Colors.verified, bg: Colors.verifiedBg },
  alert: { icon: 'notifications', color: Colors.primary, bg: Colors.primaryLight },
  boost: { icon: 'flash', color: Colors.featured, bg: Colors.featuredBg },
  view: { icon: 'eye', color: '#8B5CF6', bg: '#F5F3FF' },
};

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<Notification[]>(notifications);

  const markAllRead = useCallback(() => {
    setItems(prev => prev.map(n => ({ ...n, isRead: true })));
  }, []);

  const handlePress = useCallback((item: Notification) => {
    setItems(prev => prev.map(n => n.id === item.id ? { ...n, isRead: true } : n));

    if (item.listingId) {
      router.push(`/listing/${item.listingId}` as any);
    } else if (item.chatId) {
      router.push(`/chat/${item.chatId}` as any);
    } else if (item.alertId) {
      router.push('/saved-alerts' as any);
    }
  }, [router]);

  const unreadCount = items.filter(n => !n.isRead).length;

  const renderItem = useCallback(({ item }: { item: Notification }) => {
    const config = ICON_MAP[item.type];

    return (
      <TouchableOpacity
        style={[styles.notifCard, !item.isRead && styles.notifCardUnread]}
        onPress={() => handlePress(item)}
        activeOpacity={0.7}
      >
        {!item.isRead && <View style={styles.unreadDot} />}
        <View style={[styles.iconCircle, { backgroundColor: config.bg }]}>
          <Ionicons name={config.icon} size={18} color={config.color} />
        </View>
        <View style={styles.notifContent}>
          <Text style={[styles.notifTitle, !item.isRead && styles.notifTitleBold]}>
            {item.title}
          </Text>
          <Text style={styles.notifMessage} numberOfLines={2}>{item.message}</Text>
          <Text style={styles.notifTime}>{item.timestamp}</Text>
        </View>
      </TouchableOpacity>
    );
  }, [handlePress]);

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unreadCount > 0 ? (
          <TouchableOpacity onPress={markAllRead} style={styles.markAllBtn}>
            <Ionicons name="checkmark-done" size={18} color={Colors.white} />
          </TouchableOpacity>
        ) : null}
      </View>
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            title="No notifications"
            subtitle="You're all caught up!"
          />
        }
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
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: '600' as const,
    color: Colors.background,
  },
  markAllBtn: {
    padding: 4,
  },
  listContent: {
    flexGrow: 1,
    backgroundColor: Colors.white,
  },
  notifCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    gap: 12,
  },
  notifCardUnread: {
    backgroundColor: '#F0FAF4',
  },
  unreadDot: {
    position: 'absolute',
    left: 6,
    top: 22,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifContent: {
    flex: 1,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.text,
    marginBottom: 2,
  },
  notifTitleBold: {
    fontWeight: '700' as const,
  },
  notifMessage: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 4,
  },
  notifTime: {
    fontSize: 11,
    color: Colors.textTertiary,
  },
});
