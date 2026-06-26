import React, { useCallback, useState, useMemo, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { chats } from "@/mocks/data";
import { EmptyState } from "@/components/EmptyState";
import type { Chat } from "@/types";

export default function ChatsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [selectedChats, setSelectedChats] = useState<Set<string>>(new Set());
  const [showMenu, setShowMenu] = useState(false);

  // Debounce search query to avoid excessive re-renders
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300); // 300ms debounce

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const filteredChats = useMemo(() => {
    if (!debouncedQuery.trim()) {
      return chats;
    }
    
    const query = debouncedQuery.toLowerCase().trim();
    return chats.filter((chat) => {
      const userName = chat.otherUser.name.toLowerCase();
      const listingTitle = chat.listing.title.toLowerCase();
      const lastMessage = chat.lastMessage.toLowerCase();
      
      return (
        userName.includes(query) ||
        listingTitle.includes(query) ||
        lastMessage.includes(query)
      );
    }).sort((a, b) => {
      // Prioritize chats with unread messages
      if (a.unreadCount > 0 && b.unreadCount === 0) return -1;
      if (a.unreadCount === 0 && b.unreadCount > 0) return 1;
      
      // Then sort by recency (more recent first)
      const timeA = a.lastMessageTime;
      const timeB = b.lastMessageTime;
      
      // Simple time comparison - in production, you'd want proper date parsing
      return timeA.localeCompare(timeB);
    });
  }, [debouncedQuery]);

  const handleSearchPress = () => {
    setIsSearching(true);
  };

  const handleSearchCancel = () => {
    setIsSearching(false);
    setSearchQuery("");
  };

  const toggleMultiSelectMode = () => {
    setIsMultiSelectMode(!isMultiSelectMode);
    setSelectedChats(new Set());
    setShowMenu(false);
  };

  const toggleChatSelection = useCallback((chatId: string) => {
    const newSelected = new Set(selectedChats);
    if (newSelected.has(chatId)) {
      newSelected.delete(chatId);
    } else {
      newSelected.add(chatId);
    }
    setSelectedChats(newSelected);
  }, [selectedChats]);

  const handleDeleteSelected = () => {
    if (selectedChats.size === 0) {
      Alert.alert("No chats selected", "Please select at least one chat to delete.");
      return;
    }

    Alert.alert(
      "Delete selected chats",
      `Are you sure you want to delete ${selectedChats.size} chat${selectedChats.size > 1 ? "s" : ""}? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            // In a real app, you would call an API to delete chats
            setSelectedChats(new Set());
            setIsMultiSelectMode(false);
            Alert.alert("Success", "Selected chats have been deleted.");
          },
        },
      ]
    );
  };

  const handleDeleteSingleChat = useCallback((chatId: string, chatName: string) => {
    Alert.alert(
      "Delete chat",
      `Are you sure you want to delete the chat with ${chatName}? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            // In a real app, you would call an API to delete the chat
            Alert.alert("Success", "Chat has been deleted.");
          },
        },
      ]
    );
  }, []);

  const renderChatItem = useCallback(
    ({ item }: { item: Chat }) => {
      return (
        <TouchableOpacity
          style={styles.chatItem}
          onPress={() => {
            if (isMultiSelectMode) {
              toggleChatSelection(item.id);
            } else {
              router.push(`/chat/${item.id}` as any);
            }
          }}
          onLongPress={() => {
            if (!isMultiSelectMode) {
              handleDeleteSingleChat(item.id, item.otherUser.name);
            }
          }}
          activeOpacity={0.7}
          testID={`chat-item-${item.id}`}
        >
          {isMultiSelectMode && (
            <View style={styles.checkbox}>
              {selectedChats.has(item.id) && (
                <Ionicons name="checkmark" size={16} color={Colors.primary} />
              )}
            </View>
          )}
          <View style={styles.avatarContainer}>
            <Image
              source={{ uri: item.otherUser.avatar }}
              style={styles.avatar}
              contentFit="cover"
            />
            {item.otherUser.isOnline && <View style={styles.onlineDot} />}
          </View>
          <View style={styles.chatInfo}>
            <View style={styles.chatHeader}>
              <Text style={styles.chatName} numberOfLines={1}>
                {item.otherUser.name}
              </Text>
              <Text style={styles.chatTime}>{item.lastMessageTime}</Text>
            </View>
            <Text style={styles.listingRef} numberOfLines={1}>
              {item.listing.title} · ₹
              {item.listing.price.toLocaleString("en-IN")}
            </Text>
            <View style={styles.messageRow}>
              <Text
                style={[
                  styles.lastMessage,
                  item.unreadCount > 0 && styles.lastMessageBold,
                ]}
                numberOfLines={1}
              >
                {item.isBuyer ? "" : "You: "}
                {item.lastMessage}
              </Text>
              {item.unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{item.unreadCount}</Text>
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>
      );
    },
    [router, isMultiSelectMode, selectedChats, toggleChatSelection, handleDeleteSingleChat],
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {isSearching ? (
        <View style={styles.searchHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleSearchCancel}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-back" size={24} color={Colors.background} />
          </TouchableOpacity>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color={Colors.textSecondary} />
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search chats..."
              placeholderTextColor={Colors.textSecondary}
              autoFocus={true}
              autoCorrect={false}
              autoCapitalize="none"
            />
            {searchQuery.trim() && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() => setSearchQuery("")}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={16} color={Colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      ) : (
        <View style={styles.header}>
          {isMultiSelectMode ? (
            <View style={styles.multiSelectHeader}>
              <TouchableOpacity
                style={styles.multiSelectBackButton}
                onPress={toggleMultiSelectMode}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={24} color={Colors.background} />
              </TouchableOpacity>
              <Text style={styles.multiSelectTitle}>
                {selectedChats.size} selected
              </Text>
              {selectedChats.size > 0 && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={handleDeleteSelected}
                  activeOpacity={0.7}
                >
                  <Ionicons name="trash" size={20} color={Colors.background} />
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <>
              <Text style={styles.headerTitle}>Chats</Text>
              <View style={styles.headerActions}>
                <TouchableOpacity
                  style={styles.searchButton}
                  onPress={handleSearchPress}
                  activeOpacity={0.7}
                >
                  <Ionicons name="search" size={22} color={Colors.background} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.menuButton}
                  onPress={() => setShowMenu(!showMenu)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="ellipsis-vertical" size={22} color={Colors.background} />
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      )}
      <FlatList
        data={filteredChats}
        renderItem={renderChatItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          debouncedQuery.trim() ? (
            <EmptyState
              title="No chats found"
              subtitle="Try searching with different keywords"
            />
          ) : (
            <EmptyState
              title="No messages yet"
              subtitle="Start chatting with sellers to negotiate deals"
            />
          )
        }
      />
      
      {/* Overlay to close dropdown when tapping outside */}
      {showMenu && (
        <TouchableOpacity
          style={styles.dropdownOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          {/* Simple Dropdown Menu */}
          <View style={styles.dropdownContainer}>
            <TouchableOpacity
              style={styles.dropdownItem}
              onPress={toggleMultiSelectMode}
              activeOpacity={0.7}
            >
              <Text style={styles.dropdownItemText}>Delete multiple chats</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
}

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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerActions: {
    flexDirection: "row",
    gap: 12,
  },
  menuButton: {
    borderRadius: 20,
  },
  multiSelectHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  multiSelectBackButton: {
    padding: 4,
  },
  multiSelectTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: Colors.background,
  },
  deleteButton: {
    marginRight: 6
  },
  searchHeader: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: Colors.primary,
    shadowColor: "#1E40AF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 4,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButton: {
    padding: 4,
    marginRight: 4,
  },
  searchContainer: {
        height: 40,
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: '#ffffff',
        borderRadius: 8,
        paddingHorizontal: 14,
        paddingVertical: 5,
        gap: 10,
        borderWidth: 1.5,
        borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    paddingVertical: 4,
  },
  clearButton: {
    padding: 4,
    borderRadius: 12,
    backgroundColor: Colors.background,
  },
  searchButton: {
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "600" as const,
    color: Colors.background,
    letterSpacing: -0.5,
  },
  listContent: {
    backgroundColor: Colors.white,
    flexGrow: 1,
    paddingVertical: 8,
  },
  chatItem: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 14,
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.skeleton,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  onlineDot: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.active,
    borderWidth: 3,
    borderColor: Colors.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  chatInfo: {
    flex: 1,
    justifyContent: "center",
    gap: 4,
  },
  chatHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  chatName: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: Colors.text,
    flex: 1,
    marginRight: 12,
    letterSpacing: -0.2,
  },
  chatTime: {
    fontSize: 12,
    color: Colors.textTertiary,
    fontWeight: "500" as const,
  },
  listingRef: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: "600" as const,
    marginBottom: 6,
    letterSpacing: -0.1,
  },
  messageRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  lastMessage: {
    fontSize: 14,
    color: Colors.textSecondary,
    flex: 1,
    marginRight: 12,
    lineHeight: 20,
  },
  lastMessageBold: {
    color: Colors.text,
    fontWeight: "600" as const,
  },
  unreadBadge: {
    backgroundColor: Colors.primary,
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  unreadText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: "700" as const,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  dropdownOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99,
  },
  dropdownContainer: {
    position: "absolute",
    top: 80, // Position below header
    right: 15,
    backgroundColor: Colors.white,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    minWidth: 180,
    zIndex: 100,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dropdownItemText: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: "500" as const,
  },
});
