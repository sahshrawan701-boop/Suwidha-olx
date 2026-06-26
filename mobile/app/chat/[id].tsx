import React, { useState, useCallback, useRef, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, Modal, Alert, ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';
import { chats, mockMessages, sellers } from '@/mocks/data';
import type { Message } from '@/types';

type TabType = 'chat' | 'offer';

export default function ChatDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [inputText, setInputText] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('chat');
  const [offerAmount, setOfferAmount] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const chat = chats.find(c => c.id === id);
  
  // Get seller info
  const seller = useMemo(() => sellers.find(s => s.id === chat?.otherUser.id), [chat]);

  const isDealer = useMemo(() => {
    return seller?.isDealer || false;
  }, [seller]);


  const renderTabBar = useCallback(() => (
    <View style={styles.tabBar}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'chat' && styles.tabActive]}
        onPress={() => setActiveTab('chat')}
      >
        <Ionicons name="chatbubble" size={15} color={activeTab === 'chat' ? Colors.primary : Colors.textTertiary} />
        <Text style={[styles.tabText, activeTab === 'chat' && styles.tabTextActive]}>Chat</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'offer' && styles.tabActive]}
        onPress={() => setActiveTab('offer')}
      >
        <Ionicons name="cash" size={15} color={activeTab === 'offer' ? Colors.featured : Colors.textTertiary} />
        <Text style={[styles.tabText, activeTab === 'offer' && styles.tabTextActive]}>Make Offer</Text>
      </TouchableOpacity>
    </View>
  ), [activeTab]);

  const handleSend = useCallback(() => {
    if (!inputText.trim()) return;
    const newMsg: Message = {
      id: `m${Date.now()}`,
      text: inputText.trim(),
      senderId: 'me',
      timestamp: 'Now',
      isRead: false,
      type: 'text',
      status: 'sent',
    };
    setMessages(prev => [...prev, newMsg]);
    setInputText('');
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    // Simulate message status updates for demonstration
    setTimeout(() => {
      setMessages(prev => prev.map(m => 
        m.id === newMsg.id ? { ...m, status: 'delivered' as const } : m
      ));
    }, 2000);

    setTimeout(() => {
      setMessages(prev => prev.map(m => 
        m.id === newMsg.id ? { ...m, status: 'seen' as const } : m
      ));
    }, 4000);
  }, [inputText]);

  const handleSendOffer = useCallback((amount: number) => {
    const newMsg: Message = {
      id: `m${Date.now()}`,
      text: '',
      senderId: 'me',
      timestamp: 'Now',
      isRead: false,
      type: 'offer',
      offerAmount: amount,
      offerStatus: 'pending',
      status: 'sent',
    };
    setMessages(prev => [...prev, newMsg]);
    setOfferAmount('');
    setActiveTab('chat');
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    // Simulate offer status updates for demonstration
    setTimeout(() => {
      setMessages(prev => prev.map(m => 
        m.id === newMsg.id ? { ...m, status: 'delivered' as const } : m
      ));
    }, 2000);

    setTimeout(() => {
      setMessages(prev => prev.map(m => 
        m.id === newMsg.id ? { ...m, status: 'seen' as const } : m
      ));
    }, 4000);
  }, []);

  const handleOfferAction = useCallback((msgId: string, action: 'accepted' | 'rejected') => {
    setMessages(prev => prev.map(m =>
      m.id === msgId ? { ...m, offerStatus: action } : m
    ));
  }, []);

  const handleQuickOffer = useCallback((percentage: number) => {
    if (!chat) return;
    const amount = Math.round(chat.listing.price * percentage / 100);
    setOfferAmount(amount.toString());
  }, [chat]);

  const handleReport = useCallback(() => {
    setShowMenu(false);
    Alert.alert('Report User', 'Are you sure you want to report this user?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Report', style: 'destructive', onPress: () => Alert.alert('Reported', 'Our team will review this report.') },
    ]);
  }, []);

  const handleBlock = useCallback(() => {
    setShowMenu(false);
    Alert.alert('Block User', 'This user will no longer be able to message you.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Block', style: 'destructive', onPress: () => { Alert.alert('Blocked', 'User has been blocked.'); router.back(); } },
    ]);
  }, [router]);

  const handleDeleteChat = useCallback(() => {
    setShowMenu(false);
    Alert.alert('Delete Chat', 'This will delete the entire conversation.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => router.back() },
    ]);
  }, [router]);

  const renderMessage = useCallback(({ item }: { item: Message }) => {
    const isMe = item.senderId === 'me';

    // Helper function to render message status icon
    const renderStatusIcon = () => {
      if (!isMe) return null; // Only show status for sent messages
      
      switch (item.status) {
        case 'sent':
          return <Ionicons name="checkmark" size={14} color={Colors.textTertiary} />;
        case 'delivered':
          return <Ionicons name="checkmark-done" size={14} color={Colors.textTertiary} />;
        case 'seen':
          return <Ionicons name="checkmark-done" size={14} color={Colors.primary} />;
        default:
          return null;
      }
    };

    if (item.type === 'offer') {
      return (
        <View style={[styles.messageBubbleWrapper, isMe ? styles.myMessageWrapper : styles.otherMessageWrapper]}>
          <View style={[styles.offerBubble, isMe ? styles.myOfferBubble : styles.otherOfferBubble]}>
            <View style={styles.offerHeader}>
              <Ionicons name="cash" size={16} color={Colors.featured} />
              <Text style={styles.offerLabel}>{isMe ? 'Your Offer' : 'Their Offer'}</Text>
            </View>
            <Text style={styles.offerAmountText}>
              ₹{(item.offerAmount ?? 0).toLocaleString('en-IN')}
            </Text>
            {item.offerStatus === 'pending' && (
              <View style={styles.offerStatusRow}>
                <View style={[styles.offerStatusBadge, styles.offerPending]}>
                  <Text style={styles.offerStatusText}>Pending</Text>
                </View>
                {!isMe && (
                  <View style={styles.offerActions}>
                    <TouchableOpacity
                      style={[styles.offerActionBtn, styles.acceptBtn]}
                      onPress={() => handleOfferAction(item.id, 'accepted')}
                    >
                      <Ionicons name="checkmark" size={14} color={Colors.white} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.offerActionBtn, styles.rejectBtn]}
                      onPress={() => handleOfferAction(item.id, 'rejected')}
                    >
                      <Ionicons name="close-circle" size={14} color={Colors.white} />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}
            {item.offerStatus === 'accepted' && (
              <View style={[styles.offerStatusBadge, styles.offerAccepted]}>
                <Ionicons name="checkmark" size={12} color={Colors.white} />
                <Text style={[styles.offerStatusText, { color: Colors.white }]}>Accepted</Text>
              </View>
            )}
            {item.offerStatus === 'rejected' && (
              <View style={[styles.offerStatusBadge, styles.offerRejected]}>
                <Ionicons name="close-circle" size={12} color={Colors.white} />
                <Text style={[styles.offerStatusText, { color: Colors.white }]}>Rejected</Text>
              </View>
            )}
          </View>
          <View style={[styles.timestampRow, isMe && styles.myTimestampRow]}>
            <Text style={[styles.timestamp, isMe && styles.myTimestamp]}>{item.timestamp}</Text>
            {isMe && renderStatusIcon()}
          </View>
        </View>
      );
    }

    return (
      <View style={[styles.messageBubbleWrapper, isMe ? styles.myMessageWrapper : styles.otherMessageWrapper]}>
        <View style={[styles.messageBubble, isMe ? styles.myMessage : styles.otherMessage]}>
          <Text style={[styles.messageText, isMe && styles.myMessageText]}>{item.text}</Text>
        </View>
        <View style={[styles.timestampRow, isMe && styles.myTimestampRow]}>
          <Text style={[styles.timestamp, isMe && styles.myTimestamp]}>{item.timestamp}</Text>
          {renderStatusIcon()}
        </View>
      </View>
    );
  }, [handleOfferAction]);

  if (!chat) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <Text style={styles.notFound}>Chat not found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />

      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{chat.otherUser.name}</Text>
        <TouchableOpacity style={styles.headerAction} onPress={() => setShowMenu(true)}>
          <Ionicons name="ellipsis-vertical" size={20} color={Colors.background} />
        </TouchableOpacity>
      </View>

      <View style={styles.listingBanner}>
        <Image source={{ uri: chat.listing.image }} style={styles.listingImage} contentFit="cover" />
        <View style={styles.listingBannerInfo}>
          <Text style={styles.listingBannerTitle} numberOfLines={1}>{chat.listing.title}</Text>
          <Text style={styles.listingBannerPrice}>₹{chat.listing.price.toLocaleString('en-IN')}</Text>
        </View>
        <TouchableOpacity
          style={styles.viewListingButton}
          onPress={() => router.push(`/listing/${chat.listing.id}` as any)}
        >
          <Text style={styles.viewListingText}>View</Text>
        </TouchableOpacity>
      </View>


      {activeTab === 'chat' ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={
            Platform.OS === 'ios'
              ? insets.top + 110   // status bar + header + banner
              : insets.top - 65   // similar for Android
          }
        >
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.messageList}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          />

          <View style={styles.bottomArea}>
            {renderTabBar()}
            <View style={[styles.inputBar, { paddingBottom: insets.bottom }]}>
              <TextInput
                style={styles.textInput}
                placeholder="Type a message..."
                placeholderTextColor={Colors.textTertiary}
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={500}
              />
              <TouchableOpacity
                style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
                onPress={handleSend}
                disabled={!inputText.trim()}
                activeOpacity={0.7}
              >
                <Ionicons name="send" size={18} color={!inputText.trim() ? Colors.textTertiary : Colors.white} />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      ) : (
        <View style={styles.offerTabContainer}>
          <ScrollView 
            style={styles.offerScrollContainer}
            contentContainerStyle={styles.offerScrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.offerContainer}>
              <View style={styles.offerCard}>
                <Text style={styles.offerCardTitle}>Make an Offer</Text>
                <Text style={styles.offerCardSubtitle}>
                  Listed price: ₹{chat.listing.price.toLocaleString('en-IN')}
                </Text>

                <View style={styles.offerInputRow}>
                  <Text style={styles.offerCurrency}>₹</Text>
                  <TextInput
                    style={styles.offerInput}
                    placeholder="Enter your offer"
                    placeholderTextColor={Colors.textTertiary}
                    value={offerAmount}
                    onChangeText={setOfferAmount}
                    keyboardType="numeric"
                  />
                </View>

                <Text style={styles.quickOfferLabel}>Quick Offers</Text>
                <View style={styles.quickOfferRow}>
                  {[90, 80, 70].map(pct => (
                    <TouchableOpacity
                      key={pct}
                      style={styles.quickOfferBtn}
                      onPress={() => handleQuickOffer(pct)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.quickOfferPct}>{pct}%</Text>
                      <Text style={styles.quickOfferAmt}>
                        ₹{Math.round(chat.listing.price * pct / 100).toLocaleString('en-IN')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  style={[styles.sendOfferBtn, !offerAmount && styles.sendOfferBtnDisabled]}
                  onPress={() => {
                    const amt = parseInt(offerAmount, 10);
                    if (amt > 0) handleSendOffer(amt);
                  }}
                  disabled={!offerAmount}
                  activeOpacity={0.8}
                >
                  <Ionicons name="cash" size={16} color={Colors.featured} />
                  <Text style={styles.sendOfferBtnText}>Send Offer</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.offerTips}>
                <Text style={styles.offerTipsTitle}>Tips</Text>
                <Text style={styles.offerTipText}>- Start with a reasonable offer (80-90% of listed price)</Text>
                <Text style={styles.offerTipText}>- Sellers are more likely to respond to fair offers</Text>
                <Text style={styles.offerTipText}>- You can counter-offer if your offer is rejected</Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.bottomArea}>
            {renderTabBar()}
            <View style={[styles.offerBottomSpacer, { paddingBottom: Math.max(insets.bottom, 8) }]} />
          </View>
        </View>
      )}

      <Modal visible={showMenu} transparent animationType="fade">
        <TouchableOpacity style={styles.menuOverlay} onPress={() => setShowMenu(false)} activeOpacity={1}>
          <View style={styles.menuCard}>
            <View style={styles.menuHeader}>
              <Text style={styles.menuTitle}>Options</Text>
              <TouchableOpacity onPress={() => setShowMenu(false)}>
                <Ionicons name="close" size={18} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {isDealer && (
              <TouchableOpacity 
                style={styles.menuItem} 
                onPress={() => {
                  setShowMenu(false);
                  router.push(`/seller/${chat.otherUser.id}` as any);
                }}
              >
                <View style={[styles.menuIconCircle, { backgroundColor: Colors.primaryLight }]}>
                  <Ionicons name="storefront" size={16} color={Colors.primary} />
                </View>
                <View style={styles.menuItemInfo}>
                  <Text style={styles.menuItemLabel}>View Seller Profile</Text>
                  <Text style={styles.menuItemDesc}>See all listings and seller info</Text>
                </View>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.menuItem} onPress={handleReport}>
              <View style={[styles.menuIconCircle, { backgroundColor: Colors.warningBg }]}>
                <Ionicons name="flag" size={16} color={Colors.warning} />
              </View>
              <View style={styles.menuItemInfo}>
                <Text style={styles.menuItemLabel}>Report User</Text>
                <Text style={styles.menuItemDesc}>Report for scam, spam, or abuse</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={handleBlock}>
              <View style={[styles.menuIconCircle, { backgroundColor: Colors.dangerBg }]}>
                <Ionicons name="ban" size={18} color={Colors.danger} />
              </View>
              <View style={styles.menuItemInfo}>
                <Text style={styles.menuItemLabel}>Block User</Text>
                <Text style={styles.menuItemDesc}>Prevent messages from this user</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={handleDeleteChat}>
              <View style={[styles.menuIconCircle, { backgroundColor: Colors.dangerBg }]}>
                <Ionicons name="trash" size={18} color={Colors.danger} />
              </View>
              <View style={styles.menuItemInfo}>
                <Text style={[styles.menuItemLabel, { color: Colors.danger }]}>Delete Chat</Text>
                <Text style={styles.menuItemDesc}>Remove entire conversation</Text>
              </View>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 4,
    zIndex: 10,
  },
  backButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: '600' as const,
    color: Colors.background,
    textAlign: 'center',
  },
  flex: {
    flex: 1,
  },
  notFound: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 60,
  },
  headerAction: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  listingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    gap: 10,
  },
  listingImage: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: Colors.skeleton,
  },
  listingBannerInfo: {
    flex: 1,
  },
  listingBannerTitle: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: Colors.text,
  },
  listingBannerPrice: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: Colors.primary,
    marginTop: 1,
  },
  viewListingButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: Colors.primaryLight,
  },
  viewListingText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  bottomArea: {
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
    position: 'relative',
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
  messageList: {
    padding: 16,
    paddingBottom: 20,
    backgroundColor: Colors.white,
  },
  messageBubbleWrapper: {
    marginBottom: 16,
    maxWidth: '75%',
  },
  offerBubbleWrapper: {
    marginBottom: 16,
    maxWidth: '75%',
  },
  myMessageWrapper: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  otherMessageWrapper: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  myMessage: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  otherMessage: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 22,
  },
  myMessageText: {
    color: Colors.white,
  },
  timestamp: {
    fontSize: 11,
    color: Colors.textTertiary,
    marginTop: 4,
    marginHorizontal: 4,
  },
  myTimestamp: {
    textAlign: 'right' as const,
  },
  timestampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
    gap: 4,
  },
  myTimestampRow: {
    flexDirection: 'row-reverse',
  },
  offerBubble: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  myOfferBubble: {
    backgroundColor: Colors.featured,
    borderColor: Colors.featured,
    borderBottomRightRadius: 4,
  },
  otherOfferBubble: {
    backgroundColor: Colors.white,
    borderColor: Colors.featured,
    borderBottomLeftRadius: 4,
  },
  offerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  offerLabel: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: Colors.featured,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  offerAmountText: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: Colors.text,
    marginBottom: 8,
  },
  offerStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  offerStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  offerPending: {
    backgroundColor: Colors.warningBg,
  },
  offerAccepted: {
    backgroundColor: Colors.primary,
  },
  offerRejected: {
    backgroundColor: Colors.danger,
  },
  offerStatusText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: Colors.warning,
  },
  offerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  offerActionBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  acceptBtn: {
    backgroundColor: Colors.primary,
  },
  rejectBtn: {
    backgroundColor: Colors.danger,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 12,
    backgroundColor: Colors.white,
  },
  textInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 10,
    fontSize: 16,
    color: Colors.text,
    maxHeight: 120,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: Colors.borderLight,
  },
  offerBottomSpacer: {
    paddingTop: 4,
  },
  offerTabContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  offerScrollContainer: {
    flex: 1,
  },
  offerScrollContent: {
    flexGrow: 1,
  },
  offerContainer: {
    padding: 20,
  },
  offerCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  offerCardTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 8,
  },
  offerCardSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  offerInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: 20,
  },
  offerCurrency: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: Colors.text,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.borderLight,
  },
  offerInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  quickOfferLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  quickOfferRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  quickOfferBtn: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickOfferPct: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.primary,
  },
  quickOfferAmt: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  sendOfferBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Colors.featured,
    paddingVertical: 18,
    borderRadius: 16,
  },
  sendOfferBtnDisabled: {
    opacity: 0.5,
  },
  sendOfferBtnText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  offerTips: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primaryLight,
  },
  offerTipsTitle: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 12,
  },
  offerTipText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  menuCard: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  menuIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuItemInfo: {
    flex: 1,
  },
  menuItemLabel: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  menuItemDesc: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 1,
  },
});