import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { currentUser } from "@/mocks/data";
import { TrustScoreBar } from "@/components/TrustScoreBar";
import { useAuth } from "@/store/auth";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    isLoggedIn,
    user,
    logout,
    updateProfile,
    savedItems,
    savedSearches,
    cleanUpInvalidSavedItems,
  } = useAuth();

  // Clean up invalid saved items if count seems wrong
  React.useEffect(() => {
    if (savedItems.length > 0) {
      cleanUpInvalidSavedItems();
    }
  }, [savedItems.length, cleanUpInvalidSavedItems]);

  const profile = user ?? currentUser;
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editedProfile, setEditedProfile] = useState({
    name: profile.name,
    shopName: profile.shopName || "",
    avatar: profile.avatar,
  });

  const getResponseColor = (rate: number) => {
    if (rate >= 80) return Colors.responseGreen;
    if (rate >= 50) return Colors.responseYellow;
    return Colors.responseRed;
  };

  const menuItems: {
    icon: keyof typeof Ionicons.glyphMap;
    iconColor: string;
    iconBg: string;
    label: string;
    badge?: string;
    onPress: () => void;
  }[] = [
    {
      icon: "heart" as keyof typeof Ionicons.glyphMap,
      iconColor: "#EF4444", // red
      iconBg: "#FEF2F2",
      label: "Saved Items",
      badge: savedItems.length.toString(),
      onPress: () => router.push("/favorites" as any),
    },
    {
      icon: "notifications",
      iconColor: "#3B82F6", // blue (better than amber here)
      iconBg: "#EFF6FF",
      label: "Saved Alerts",
      badge: `${savedSearches.length} active`,
      onPress: () => router.push("/saved-alerts" as any),
    },
    {
      icon: "star",
      iconColor: "#F59E0B", // premium amber
      iconBg: "#FFFBEB",
      label: "Boost Listings",
      onPress: () => router.push("/boost" as any),
    },
    {
      icon: "settings",
      iconColor: "#64748B", // neutral slate
      iconBg: "#F1F5F9",
      label: "Settings",
      onPress: () => router.push("/settings" as any),
    },
    {
      icon: "help-circle",
      iconColor: "#06B6D4", // cyan (support feel)
      iconBg: "#ECFEFF",
      label: "Help & Support",
      onPress: () => {},
    },
  ];

  const handleLogout = useCallback(() => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: () => {
          logout();
        },
      },
    ]);
  }, [logout]);

  const openEditModal = useCallback(() => {
    setEditedProfile({
      name: profile.name,
      shopName: profile.shopName || "",
      avatar: profile.avatar,
    });
    setIsEditModalVisible(true);
  }, [profile]);

  const closeEditModal = useCallback(() => {
    setIsEditModalVisible(false);
  }, []);

  const pickImage = useCallback(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      setEditedProfile((prev) => ({ ...prev, avatar: result.assets[0]?.uri ?? '' }));
    }
  }, []);

  const saveProfile = useCallback(() => {
    if (!editedProfile.name.trim()) {
      Alert.alert("Error", "Name is required");
      return;
    }

    const profileData: { name: string; shopName?: string; avatar: string } = {
      name: editedProfile.name.trim(),
      avatar: editedProfile.avatar,
    };
    
    if (editedProfile.shopName?.trim()) {
      profileData.shopName = editedProfile.shopName.trim();
    }

    updateProfile(profileData);

    setIsEditModalVisible(false);
    Alert.alert("Success", "Profile updated successfully");
  }, [editedProfile, updateProfile]);

  if (!isLoggedIn) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Profile</Text>
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.loggedOutContent}
        >
          <View style={styles.loggedOutHero}>
            <View style={styles.avatarPlaceholder}>
              <Ionicons
                name="person-add"
                size={36}
                color={Colors.textTertiary}
              />
            </View>
            <Text style={styles.loggedOutTitle}>Welcome to Marketplace</Text>
            <Text style={styles.loggedOutSubtitle}>
              Login or create an account to start buying and selling
            </Text>
          </View>

          <View style={styles.authButtons}>
            <TouchableOpacity
              style={styles.loginBtn}
              onPress={() => router.push("/login" as any)}
              activeOpacity={0.8}
            >
              <Ionicons name="log-in" size={18} color={Colors.white} />
              <Text style={styles.loginBtnText}>Login</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.signupBtn}
              onPress={() => router.push("/register" as any)}
              activeOpacity={0.8}
            >
              <Ionicons name="person-add" size={18} color={Colors.primary} />
              <Text style={styles.signupBtnText}>Create Account</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.benefitsList}>
            <Text style={styles.benefitsTitle}>Why create an account?</Text>
            {[
              "Post ads and reach thousands of buyers",
              "Save your favorite listings",
              "Chat directly with sellers",
              "Get alerts for new listings",
              "Build your trust score",
            ].map((benefit, index) => (
              <View key={index} style={styles.benefitRow}>
                <View style={styles.benefitDot} />
                <Text style={styles.benefitText}>{benefit}</Text>
              </View>
            ))}
          </View>

          <View style={styles.guestMenu}>
            <TouchableOpacity
              style={styles.guestMenuItem}
              onPress={() => router.push("/settings" as any)}
              activeOpacity={0.7}
            >
              <Ionicons
                name="settings"
                size={20}
                color={Colors.textSecondary}
              />
              <Text style={styles.guestMenuLabel}>Settings</Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={Colors.textTertiary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.guestMenuItem, { borderBottomWidth: 0 }]}
              activeOpacity={0.7}
            >
              <Ionicons
                name="help-circle"
                size={20}
                color={Colors.textSecondary}
              />
              <Text style={styles.guestMenuLabel}>Help & Support</Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={Colors.textTertiary}
              />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <Image
              source={{ uri: profile.avatar }}
              style={styles.avatar}
              contentFit="cover"
            />
            <View style={styles.profileInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{profile.name}</Text>
                {profile.isVerified && (
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color={Colors.verified}
                  />
                )}
              </View>
              <Text style={styles.memberSince}>
                Member for {profile.accountAge}
              </Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{profile.totalListings}</Text>
              <Text style={styles.statLabel}>Listings</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text
                style={[
                  styles.statValue,
                  { color: getResponseColor(profile.responseRate) },
                ]}
              >
                {profile.responseRate}%
              </Text>
              <Text style={styles.statLabel}>Response</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{profile.trustScore}</Text>
              <Text style={styles.statLabel}>Trust</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.editButton}
            onPress={openEditModal}
            activeOpacity={0.8}
          >
            <View style={styles.editButtonContent}>
              <Ionicons
                name="create-outline"
                size={18}
                color={Colors.background}
                style={styles.editButtonIcon}
              />
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.trustCard}>
          <TrustScoreBar
            score={profile.trustScore}
            showFactors
            responseRate={profile.responseRate}
            accountAge={profile.accountAge}
            reportsCount={profile.reportsCount}
            isVerified={profile.isVerified}
          />
        </View>

        {!profile.isVerified && (
          <TouchableOpacity style={styles.verifyBanner} activeOpacity={0.8}>
            <View style={styles.verifyContent}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={Colors.verified}
              />
              <View style={styles.verifyText}>
                <Text style={styles.verifyTitle}>Get Verified</Text>
                <Text style={styles.verifySubtitle}>
                  Increase trust and get more responses
                </Text>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={Colors.textTertiary}
            />
          </TouchableOpacity>
        )}

        <View style={styles.menuCard}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.menuItem,
                index < menuItems.length - 1 && styles.menuItemBorder,
              ]}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <Ionicons name={item.icon} size={20} color={item.iconColor} />
              <Text style={styles.menuLabel}>{item.label}</Text>
              <View style={styles.menuRight}>
                {item.badge && (
                  <Text style={styles.menuBadge}>{item.badge}</Text>
                )}
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={Colors.textTertiary}
                />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.menuCard, styles.socialMediaCard]}>
          <View style={styles.menuSectionHeader}>
            <Text style={styles.menuSectionTitle}>Follow Us</Text>
            <View style={styles.menuSectionBorder} />
          </View>
          <TouchableOpacity
            style={[styles.menuItem, styles.menuItemBorder]}
            onPress={() => {
              // Open Facebook Page
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="logo-facebook" size={20} color="#1877F2" />
            <Text style={styles.menuLabel}>Facebook Page</Text>
            <View style={styles.menuRight}>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={Colors.textTertiary}
              />
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.menuItem, styles.menuItemBorder]}
            onPress={() => {
              // Open Facebook Groups
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="people" size={20} color="#1877F2" />
            <Text style={styles.menuLabel}>Facebook Groups</Text>
            <View style={styles.menuRight}>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={Colors.textTertiary}
              />
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.menuItem, styles.menuItemBorder]}
            onPress={() => {
              // Open TikTok
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="logo-tiktok" size={20} color="#000000" />
            <Text style={styles.menuLabel}>TikTok</Text>
            <View style={styles.menuRight}>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={Colors.textTertiary}
              />
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.menuItem, styles.menuItemBorder]}
            onPress={() => {
              // Open Instagram
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="logo-instagram" size={20} color="#E4405F" />
            <Text style={styles.menuLabel}>Instagram</Text>
            <View style={styles.menuRight}>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={Colors.textTertiary}
              />
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              // Open YouTube
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="logo-youtube" size={20} color="#FF0000" />
            <Text style={styles.menuLabel}>YouTube</Text>
            <View style={styles.menuRight}>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={Colors.textTertiary}
              />
            </View>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <Ionicons name="log-out" size={18} color={Colors.white} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={isEditModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeEditModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity
                onPress={closeEditModal}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.avatarSection}>
                <Text style={styles.inputLabel}>Profile Picture</Text>
                <View style={styles.avatarRow}>
                  <Image
                    source={{ uri: editedProfile.avatar }}
                    style={styles.avatarPreview}
                    contentFit="cover"
                  />
                  <TouchableOpacity
                    style={styles.avatarButton}
                    onPress={pickImage}
                  >
                    <Ionicons name="camera" size={18} color={Colors.primary} />
                    <Text style={styles.avatarButtonText}>Change Photo</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Name</Text>
                <TextInput
                  style={styles.textInput}
                  value={editedProfile.name}
                  onChangeText={(text) =>
                    setEditedProfile((prev) => ({ ...prev, name: text }))
                  }
                  placeholder="Enter your name"
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Shop Name (Optional)</Text>
                <TextInput
                  style={styles.textInput}
                  value={editedProfile.shopName}
                  onChangeText={(text) =>
                    setEditedProfile((prev) => ({ ...prev, shopName: text }))
                  }
                  placeholder="Enter your shop name"
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={closeEditModal}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={saveProfile}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "600" as const,
    color: Colors.background,
    letterSpacing: -0.5,
  },
  scrollContent: {
    paddingBottom: 40,
    backgroundColor: Colors.white,
  },
  loggedOutContent: {
    paddingBottom: 40,
    backgroundColor: Colors.white,
  },
  loggedOutHero: {
    alignItems: "center",
    paddingVertical: 48,
    paddingHorizontal: 24,
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: "dashed",
  },
  loggedOutTitle: {
    fontSize: 24,
    fontWeight: "800" as const,
    color: Colors.text,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  loggedOutSubtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  authButtons: {
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  loginBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  loginBtnText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: Colors.white,
  },
  signupBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.white,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  signupBtnText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: Colors.primary,
  },
  benefitsList: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: Colors.text,
    marginBottom: 16,
    letterSpacing: -0.2,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
  },
  benefitDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  benefitText: {
    fontSize: 15,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  guestMenu: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  guestMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  guestMenuLabel: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    fontWeight: "500" as const,
  },
  profileCard: {
    backgroundColor: Colors.white,
    padding: 24,
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
  },
  profileInfo: {
    flex: 1,
  },
  editButton: {
    width: "100%",
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  editButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  editButtonIcon: {
    marginRight: 5,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: Colors.white,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.skeleton,
    borderWidth: 2,
    borderColor: Colors.featured,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  name: {
    fontSize: 22,
    fontWeight: "800" as const,
    color: Colors.text,
    letterSpacing: -0.3,
    flex: 1,
  },
  memberSince: {
    fontSize: 14,
    color: Colors.textTertiary,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 0,
  },
  stat: {
    alignItems: "center",
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "800" as const,
    color: Colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 2,
    fontWeight: "600" as const,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.borderLight,
  },
  trustCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  verifyBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.verifiedBg,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D1E4FF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  verifyContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  verifyText: {
    flex: 1,
  },
  verifyTitle: {
    fontSize: 15,
    fontWeight: "700" as const,
    color: Colors.verified,
  },
  verifySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  menuCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    gap: 14,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  menuLabel: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    fontWeight: "500" as const,
  },
  menuRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  menuBadge: {
    fontSize: 13,
    color: Colors.textTertiary,
    fontWeight: "600" as const,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    marginHorizontal: 16,
    backgroundColor: Colors.danger,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: Colors.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    width: "100%",
    maxWidth: 420,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800" as const,
    color: Colors.text,
    letterSpacing: -0.3,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  modalBody: {
    padding: 24,
  },
  avatarSection: {
    marginBottom: 28,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  avatarPreview: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.skeleton,
    borderWidth: 3,
    borderColor: Colors.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  avatarButtonText: {
    fontSize: 15,
    fontWeight: "700" as const,
    color: Colors.primary,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: "700" as const,
    color: Colors.text,
    marginBottom: 10,
    letterSpacing: -0.1,
  },
  textInput: {
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.background,
  },
  modalFooter: {
    flexDirection: "row",
    padding: 24,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: Colors.textSecondary,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: Colors.white,
  },
  menuSectionTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: Colors.text,
    marginBottom: 16,
    letterSpacing: -0.2,
    textAlign: "center",
  },
  menuSectionHeader: {
    alignItems: "center",
    marginBottom: 8,
  },
  menuSectionBorder: {
    width: "80%",
    height: 1,
    backgroundColor: Colors.borderLight,
    marginTop: 8,
  },
  socialMediaCard: {
    paddingTop: 8,
  },
});
