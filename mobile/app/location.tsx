import React, { useState, useCallback, useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  Animated,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, Stack } from "expo-router";
import { useAuth } from "@/store/auth";
import Colors from "@/constants/colors";
import {
  requestForegroundPermissionsAsync,
  getCurrentPositionAsync,
  getLastKnownPositionAsync,
  reverseGeocodeAsync,
  Accuracy,
} from "expo-location";
import type { LocationObject } from "expo-location";

// ─── Nepal cities data ────────────────────────────────────────────────────────
// All 77 districts + major municipalities grouped by province

interface NepalCity {
  id: string;
  name: string;
  province: string;
  type: "metropolitan" | "sub-metropolitan" | "municipality" | "district";
}

const NEPAL_CITIES: NepalCity[] = [
  // Province 1 (Koshi)
  { id: "np-brt", name: "Biratnagar", province: "Koshi", type: "metropolitan" },
  { id: "np-dhk", name: "Dharan", province: "Koshi", type: "sub-metropolitan" },
  { id: "np-ithr", name: "Itahari", province: "Koshi", type: "sub-metropolitan" },
  { id: "np-trh", name: "Triyuga", province: "Koshi", type: "municipality" },
  { id: "np-khn", name: "Khandbari", province: "Koshi", type: "municipality" },
  { id: "np-dkrt", name: "Diktel", province: "Koshi", type: "municipality" },
  { id: "np-phn", name: "Phidim", province: "Koshi", type: "municipality" },
  { id: "np-ilm", name: "Ilam", province: "Koshi", type: "municipality" },
  { id: "np-tpj", name: "Taplejung", province: "Koshi", type: "municipality" },
  { id: "np-sxl", name: "Solukhumbu", province: "Koshi", type: "district" },
  { id: "np-okh", name: "Okhaldhunga", province: "Koshi", type: "municipality" },
  { id: "np-udp", name: "Udayapur", province: "Koshi", type: "district" },
  // Province 2 (Madhesh)
  { id: "np-jnk", name: "Janakpur", province: "Madhesh", type: "sub-metropolitan" },
  { id: "np-brg", name: "Birgunj", province: "Madhesh", type: "sub-metropolitan" },
  { id: "np-raj", name: "Rajbiraj", province: "Madhesh", type: "municipality" },
  { id: "np-lah", name: "Lahan", province: "Madhesh", type: "municipality" },
  { id: "np-jlw", name: "Jaleshwar", province: "Madhesh", type: "municipality" },
  { id: "np-gau", name: "Gaur", province: "Madhesh", type: "municipality" },
  { id: "np-mlt", name: "Malangawa", province: "Madhesh", type: "municipality" },
  { id: "np-kls", name: "Kalaiya", province: "Madhesh", type: "sub-metropolitan" },
  { id: "np-srl", name: "Siraha", province: "Madhesh", type: "municipality" },
  { id: "np-sap", name: "Sapahi", province: "Madhesh", type: "municipality" },
  // Bagmati Province
  { id: "np-ktm", name: "Kathmandu", province: "Bagmati", type: "metropolitan" },
  { id: "np-llt", name: "Lalitpur", province: "Bagmati", type: "metropolitan" },
  { id: "np-bhk", name: "Bhaktapur", province: "Bagmati", type: "municipality" },
  { id: "np-krt", name: "Kirtipur", province: "Bagmati", type: "municipality" },
  { id: "np-mdhp", name: "Madhyapur Thimi", province: "Bagmati", type: "municipality" },
  { id: "np-hts", name: "Hetauda", province: "Bagmati", type: "sub-metropolitan" },
  { id: "np-chr", name: "Chitwan (Bharatpur)", province: "Bagmati", type: "metropolitan" },
  { id: "np-sin", name: "Sindhuli", province: "Bagmati", type: "municipality" },
  { id: "np-rbh", name: "Ramechhap", province: "Bagmati", type: "municipality" },
  { id: "np-dol", name: "Dolakha", province: "Bagmati", type: "municipality" },
  { id: "np-nun", name: "Nuwakot", province: "Bagmati", type: "municipality" },
  { id: "np-rsu", name: "Rasuwa", province: "Bagmati", type: "district" },
  { id: "np-dhd", name: "Dhading", province: "Bagmati", type: "municipality" },
  { id: "np-mkw", name: "Makwanpur", province: "Bagmati", type: "district" },
  { id: "np-kbl", name: "Kavrepalanchok", province: "Bagmati", type: "district" },
  // Gandaki Province
  { id: "np-pkr", name: "Pokhara", province: "Gandaki", type: "metropolitan" },
  { id: "np-bgn", name: "Baglung", province: "Gandaki", type: "municipality" },
  { id: "np-grk", name: "Gorkha", province: "Gandaki", type: "municipality" },
  { id: "np-lmj", name: "Lamjung", province: "Gandaki", type: "district" },
  { id: "np-tnh", name: "Tanahun", province: "Gandaki", type: "district" },
  { id: "np-pbs", name: "Parbat", province: "Gandaki", type: "district" },
  { id: "np-myg", name: "Myagdi", province: "Gandaki", type: "district" },
  { id: "np-ksk", name: "Kaski", province: "Gandaki", type: "district" },
  { id: "np-mnng", name: "Manang", province: "Gandaki", type: "district" },
  { id: "np-mst", name: "Mustang", province: "Gandaki", type: "district" },
  { id: "np-nwkt", name: "Nawalpur", province: "Gandaki", type: "municipality" },
  { id: "np-syj", name: "Syangja", province: "Gandaki", type: "municipality" },
  // Lumbini Province
  { id: "np-brt2", name: "Butwal", province: "Lumbini", type: "sub-metropolitan" },
  { id: "np-bhw", name: "Bhairahawa (Siddharthanagar)", province: "Lumbini", type: "sub-metropolitan" },
  { id: "np-tps", name: "Tansen", province: "Lumbini", type: "municipality" },
  { id: "np-tlm", name: "Tulsipur", province: "Lumbini", type: "sub-metropolitan" },
  { id: "np-ghr", name: "Ghorahi", province: "Lumbini", type: "sub-metropolitan" },
  { id: "np-kpr", name: "Kapilvastu", province: "Lumbini", type: "municipality" },
  { id: "np-rup", name: "Rupandehi", province: "Lumbini", type: "district" },
  { id: "np-nwl", name: "Nawalparasi (West)", province: "Lumbini", type: "district" },
  { id: "np-pyth", name: "Pyuthan", province: "Lumbini", type: "municipality" },
  { id: "np-rkm", name: "Rolpa", province: "Lumbini", type: "municipality" },
  { id: "np-argh", name: "Arghakhanchi", province: "Lumbini", type: "district" },
  { id: "np-gup", name: "Gulmi", province: "Lumbini", type: "municipality" },
  { id: "np-dlk", name: "Dang", province: "Lumbini", type: "district" },
  { id: "np-bk", name: "Banke", province: "Lumbini", type: "district" },
  { id: "np-brd", name: "Bardiya", province: "Lumbini", type: "district" },
  // Karnali Province
  { id: "np-bim", name: "Birendranagar (Surkhet)", province: "Karnali", type: "municipality" },
  { id: "np-jjkt", name: "Jumla", province: "Karnali", type: "municipality" },
  { id: "np-dail", name: "Dailekh", province: "Karnali", type: "municipality" },
  { id: "np-ach", name: "Achham", province: "Karnali", type: "district" },
  { id: "np-klk", name: "Kalikot", province: "Karnali", type: "district" },
  { id: "np-mugu", name: "Mugu", province: "Karnali", type: "district" },
  { id: "np-hum", name: "Humla", province: "Karnali", type: "district" },
  { id: "np-slk", name: "Salyan", province: "Karnali", type: "municipality" },
  { id: "np-jjl", name: "Jajarkot", province: "Karnali", type: "municipality" },
  { id: "np-dol2", name: "Dolpa", province: "Karnali", type: "district" },
  { id: "np-rkl", name: "Rukum (East)", province: "Karnali", type: "district" },
  // Sudurpashchim Province
  { id: "np-dhg", name: "Dhangadhi", province: "Sudurpashchim", type: "sub-metropolitan" },
  { id: "np-mhs", name: "Mahendranagar", province: "Sudurpashchim", type: "municipality" },
  { id: "np-ddc", name: "Dipayal-Silgadhi", province: "Sudurpashchim", type: "municipality" },
  { id: "np-btp", name: "Baitadi", province: "Sudurpashchim", type: "municipality" },
  { id: "np-dchm", name: "Darchula", province: "Sudurpashchim", type: "municipality" },
  { id: "np-ddlk", name: "Dadeldhura", province: "Sudurpashchim", type: "municipality" },
  { id: "np-bjng", name: "Bajhang", province: "Sudurpashchim", type: "district" },
  { id: "np-bjr", name: "Bajura", province: "Sudurpashchim", type: "district" },
  { id: "np-kch", name: "Kanchanpur", province: "Sudurpashchim", type: "district" },
  { id: "np-dti", name: "Doti", province: "Sudurpashchim", type: "municipality" },
  { id: "np-rukw", name: "Rukum (West)", province: "Sudurpashchim", type: "district" },
];

const RADIUS_OPTIONS = [5, 10, 25, 50, 100, 200];

const PROVINCE_ORDER = [
  "Bagmati", "Koshi", "Madhesh", "Gandaki",
  "Lumbini", "Karnali", "Sudurpashchim",
];

const TYPE_ICON: Record<NepalCity["type"], string> = {
  metropolitan: "🏙️",
  "sub-metropolitan": "🌆",
  municipality: "🏘️",
  district: "📍",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const ProvinceHeader = React.memo(({ title }: { title: string }) => (
  <View style={styles.provinceHeader}>
    <Text style={styles.provinceTitle}>{title}</Text>
  </View>
));
ProvinceHeader.displayName = "ProvinceHeader";

interface CityRowProps {
  item: NepalCity;
  selected: boolean;
  onPress: (city: NepalCity) => void;
}

const CityRow = React.memo(({ item, selected, onPress }: CityRowProps) => (
  <TouchableOpacity
    style={[styles.cityRow, selected && styles.cityRowActive]}
    onPress={() => onPress(item)}
    activeOpacity={0.65}
  >
    <Text style={styles.cityEmoji}>{TYPE_ICON[item.type]}</Text>
    <View style={styles.cityRowInfo}>
      <Text style={[styles.cityRowName, selected && styles.cityRowNameActive]}>
        {item.name}
      </Text>
      <Text style={styles.cityRowType}>{item.type}</Text>
    </View>
    {selected && (
      <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
    )}
  </TouchableOpacity>
));
CityRow.displayName = "CityRow";

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function LocationScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { selectedCity, setSelectedCity, selectedLocation, setSelectedLocation, selectedRadius, setSelectedRadius } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [expandedProvinces, setExpandedProvinces] = useState<Set<string>>(
    () => new Set(["Bagmati"]) // Kathmandu province open by default
  );
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownAnim = useRef(new Animated.Value(0)).current;
  const searchRef = useRef<TextInput>(null);

  // ── Search filter ────────────────────────────────────────────────────────
  const filteredCities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return NEPAL_CITIES;
    return NEPAL_CITIES.filter(
      c => c.name.toLowerCase().includes(q) || c.province.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Grouped by province for accordion
  const groupedByProvince = useMemo(() => {
    const map = new Map<string, NepalCity[]>();
    for (const city of filteredCities) {
      if (!map.has(city.province)) map.set(city.province, []);
      map.get(city.province)!.push(city);
    }
    // Sort provinces by defined order
    return PROVINCE_ORDER
      .filter(p => map.has(p))
      .map(p => ({ province: p, cities: map.get(p)! }));
  }, [filteredCities]);

  // ── Dropdown animation ────────────────────────────────────────────────────
  const openDropdown = useCallback(() => {
    setDropdownOpen(true);
    Animated.spring(dropdownAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 80,
      friction: 12,
    }).start();
    setTimeout(() => searchRef.current?.focus(), 100);
  }, [dropdownAnim]);

  const closeDropdown = useCallback(() => {
    Keyboard.dismiss();
    Animated.timing(dropdownAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => {
      setDropdownOpen(false);
      setSearchQuery("");
    });
  }, [dropdownAnim]);

  const toggleProvince = useCallback((province: string) => {
    setExpandedProvinces(prev => {
      const next = new Set(prev);
      next.has(province) ? next.delete(province) : next.add(province);
      return next;
    });
  }, []);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleCitySelect = useCallback((city: NepalCity) => {
    setSelectedCity(city.name);
    setSelectedLocation(null);
    closeDropdown();
    setTimeout(() => router.back(), 250);
  }, [setSelectedCity, setSelectedLocation, closeDropdown, router]);

  const handleRadiusSelect = useCallback((radius: number) => {
    setSelectedRadius(radius);
  }, [setSelectedRadius]);

  const handleBack = useCallback(() => router.back(), [router]);

  const handleUseDeviceLocation = useCallback(async () => {
    setIsLoadingLocation(true);
    try {
      // Step 1 — request permission via expo-location only.
      // Never call PermissionsAndroid manually alongside expo-location —
      // double-requesting causes Android to skip the dialog and return "denied".
      const { status, canAskAgain } = await requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permission required",
          canAskAgain
            ? "Please allow location access to use this feature."
            : "Location access was permanently denied. Enable it in Settings → Apps → [App] → Permissions.",
          [{ text: "OK" }],
        );
        return;
      }

      // Step 2 — get coordinates; fall back to last known fix on failure
      let pos: LocationObject | null = null;
      try {
        pos = await getCurrentPositionAsync({ accuracy: Accuracy.Balanced });
      } catch (posErr) {
        console.warn("[Location] getCurrentPositionAsync failed, trying lastKnown:", posErr);
        pos = await getLastKnownPositionAsync();
      }

      if (!pos) {
        Alert.alert(
          "Location unavailable",
          "Could not get your position. Make sure GPS is enabled and try again.",
        );
        return;
      }

      const { latitude, longitude } = pos.coords;
      setSelectedLocation({ lat: latitude, lng: longitude });

      // Step 3 — reverse-geocode to a readable city string
      try {
        const address = await reverseGeocodeAsync({ latitude, longitude });
        const a = address?.[0];
        if (a) {
          const city = a.city || a.subregion || a.region || "Current Location";
          const area = (a.street || a.name || "").trim();
          let locationString = city;
          if (a.postalCode) locationString += `, ${a.postalCode}`;
          if (area && area !== city) locationString = `${area}, ${locationString}`;
          setSelectedCity(locationString);
        } else {
          setSelectedCity("Current Location");
        }
      } catch (geoErr) {
        console.warn("[Location] reverseGeocodeAsync failed:", geoErr);
        setSelectedCity("Current Location");
      }

      router.back();
    } catch (err) {
      console.error("[Location] handleUseDeviceLocation error:", err);
      Alert.alert("Location error", "Something went wrong. Please try again.");
    } finally {
      setIsLoadingLocation(false);
    }
  }, [setSelectedCity, setSelectedLocation, router]);

  // ── Flat list render for search results ──────────────────────────────────

  const dropdownTranslateY = dropdownAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-8, 0],
  });
  const dropdownOpacity = dropdownAnim;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container, { paddingTop: insets.top }]}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={Colors.background} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Choose Location</Text>
          <View style={styles.headerRight} />
        </View>

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
        >
          {/* GPS Button */}
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.gpsButton, selectedLocation && styles.gpsButtonActive]}
              onPress={handleUseDeviceLocation}
              disabled={isLoadingLocation}
              activeOpacity={0.8}
            >
              <View style={styles.gpsIconWrap}>
                {isLoadingLocation
                  ? <ActivityIndicator size="small" color={Colors.primary} />
                  : <Ionicons name="navigate" size={20} color={Colors.primary} />
                }
              </View>
              <View style={styles.gpsTextWrap}>
                <Text style={[styles.gpsTitle, selectedLocation && styles.gpsTitleActive]}>
                  Use my current location
                </Text>
                <Text style={[styles.gpsSubtitle, selectedLocation && styles.gpsSubtitleActive]}>
                  {isLoadingLocation ? "Detecting location…" : "GPS · most accurate"}
                </Text>
              </View>
              {selectedLocation && (
                <Ionicons name="checkmark-circle" size={20} color={Colors.white} />
              )}
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={styles.orRow}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>or select city</Text>
            <View style={styles.orLine} />
          </View>

          {/* City Dropdown Trigger */}
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.dropdownTrigger, dropdownOpen && styles.dropdownTriggerOpen]}
              onPress={dropdownOpen ? closeDropdown : openDropdown}
              activeOpacity={0.8}
            >
              <Ionicons name="location-outline" size={18} color={Colors.primary} style={styles.triggerIcon} />
              <Text style={[styles.triggerText, !selectedCity && styles.triggerPlaceholder]}>
                {selectedCity || "Select a city or district"}
              </Text>
              <Ionicons
                name={dropdownOpen ? "chevron-up" : "chevron-down"}
                size={18}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>

            {/* Dropdown Panel */}
            {dropdownOpen && (
              <Animated.View
                style={[
                  styles.dropdownPanel,
                  { opacity: dropdownOpacity, transform: [{ translateY: dropdownTranslateY }] },
                ]}
              >
                {/* Search bar inside dropdown */}
                <View style={styles.searchBar}>
                  <Ionicons name="search" size={16} color={Colors.textTertiary} />
                  <TextInput
                    ref={searchRef}
                    style={styles.searchInput}
                    placeholder="Search city or district…"
                    placeholderTextColor={Colors.textTertiary}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    autoCorrect={false}
                    returnKeyType="search"
                  />
                  {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery("")} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <Ionicons name="close-circle" size={16} color={Colors.textTertiary} />
                    </TouchableOpacity>
                  )}
                </View>

                {/* List — plain ScrollView avoids nested VirtualizedList warning */}
                <ScrollView
                  style={styles.dropdownList}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  nestedScrollEnabled
                >
                  {searchQuery.trim().length > 0 ? (
                    // Flat search results
                    filteredCities.length > 0 ? filteredCities.map(item => (
                      <CityRow
                        key={item.id}
                        item={item}
                        selected={item.name === selectedCity}
                        onPress={handleCitySelect}
                      />
                    )) : (
                      <View style={styles.noResults}>
                        <Text style={styles.noResultsText}>No results for "{searchQuery}"</Text>
                      </View>
                    )
                  ) : (
                    // Province accordion
                    groupedByProvince.map(({ province, cities }) => {
                      const isExpanded = expandedProvinces.has(province);
                      return (
                        <View key={province}>
                          <TouchableOpacity
                            style={styles.provinceRow}
                            onPress={() => toggleProvince(province)}
                            activeOpacity={0.75}
                          >
                            <Text style={styles.provinceName}>{province} Province</Text>
                            <View style={styles.provinceMeta}>
                              <Text style={styles.provinceCount}>{cities.length}</Text>
                              <Ionicons
                                name={isExpanded ? "chevron-up" : "chevron-down"}
                                size={14}
                                color={Colors.textTertiary}
                              />
                            </View>
                          </TouchableOpacity>
                          {isExpanded && cities.map(city => (
                            <CityRow
                              key={city.id}
                              item={city}
                              selected={city.name === selectedCity}
                              onPress={handleCitySelect}
                            />
                          ))}
                        </View>
                      );
                    })
                  )}
                </ScrollView>
              </Animated.View>
            )}
          </View>

          {/* Radius Section */}
          <View style={styles.section}>
            <View style={styles.radiusHeader}>
              <Text style={styles.sectionTitle}>Discovery Radius</Text>
              <View style={styles.radiusBadge}>
                <Text style={styles.radiusBadgeText}>{selectedRadius} km</Text>
              </View>
            </View>
            <Text style={styles.sectionSubtitle}>
              Show listings within this distance from your location
            </Text>
            <View style={styles.radiusGrid}>
              {RADIUS_OPTIONS.map((radius) => (
                <TouchableOpacity
                  key={radius}
                  style={[styles.radiusChip, selectedRadius === radius && styles.radiusChipActive]}
                  onPress={() => handleRadiusSelect(radius)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.radiusChipText, selectedRadius === radius && styles.radiusChipTextActive]}>
                    {radius} km
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Apply Button */}
          {selectedCity && (
            <TouchableOpacity style={styles.applyButton} onPress={handleBack} activeOpacity={0.85}>
              <Ionicons name="checkmark" size={18} color="#fff" />
              <Text style={styles.applyButtonText}>Apply Location</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primaryDark,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.primary,
    shadowColor: "#1E40AF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 20,
  },
  backButton: { padding: 4 },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    color: Colors.background,
    textAlign: "center",
    marginHorizontal: 16,
  },
  headerRight: { width: 32 },
  content: {
    flex: 1,
    backgroundColor: "#F4F6FB",
  },
  contentContainer: {
    padding: 16,
    gap: 4,
  },
  section: {
    marginBottom: 20,
  },

  // GPS button
  gpsButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
    borderColor: Colors.primary + "40",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    gap: 12,
  },
  gpsButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  gpsIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  gpsTextWrap: { flex: 1 },
  gpsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },
  gpsTitleActive: { color: Colors.white },
  gpsSubtitle: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  gpsSubtitleActive: { color: Colors.white },

  // OR divider
  orRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 10,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.borderLight,
  },
  orText: {
    fontSize: 12,
    color: Colors.textTertiary,
    fontWeight: "500",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },

  // Dropdown trigger
  dropdownTrigger: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: 10,
  },
  dropdownTriggerOpen: {
    borderColor: Colors.primary,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 0,
  },
  triggerIcon: {},
  triggerText: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    fontWeight: "500",
  },
  triggerPlaceholder: {
    color: Colors.textTertiary,
    fontWeight: "400",
  },

  // Dropdown panel
  dropdownPanel: {
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderTopWidth: 0,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    overflow: "hidden",
    maxHeight: 380,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },

  // Search bar
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    gap: 8,
    backgroundColor: "#F8FAFF",
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    paddingVertical: 0,
  },
  dropdownList: {
    maxHeight: 310,
  },

  // Province accordion
  provinceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: "#F0F4FF",
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  provinceName: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.primary,
    letterSpacing: 0.2,
    textTransform: "uppercase",
  },
  provinceMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  provinceCount: {
    fontSize: 11,
    color: Colors.textTertiary,
    fontWeight: "500",
  },
  provinceHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#F0F4FF",
  },
  provinceTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.primary,
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  // City row
  cityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderLight,
    gap: 10,
    backgroundColor: Colors.white,
  },
  cityRowActive: {
    backgroundColor: Colors.primaryLight,
  },
  cityEmoji: {
    fontSize: 16,
    width: 24,
    textAlign: "center",
  },
  cityRowInfo: { flex: 1 },
  cityRowName: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: "500",
  },
  cityRowNameActive: {
    color: Colors.primary,
    fontWeight: "600",
  },
  cityRowType: {
    fontSize: 11,
    color: Colors.textTertiary,
    marginTop: 1,
    textTransform: "capitalize",
  },

  // No results
  noResults: {
    padding: 24,
    alignItems: "center",
  },
  noResultsText: {
    fontSize: 14,
    color: Colors.textTertiary,
  },

  // Section header
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    marginBottom: 14,
  },

  // Radius
  radiusHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  radiusBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  radiusBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.white,
  },
  radiusGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  radiusChip: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 10,
    backgroundColor: Colors.white,
    paddingVertical: 10,
    paddingHorizontal: 20,
    minWidth: 80,
    alignItems: "center",
  },
  radiusChipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  radiusChipText: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: "500",
  },
  radiusChipTextActive: {
    color: Colors.white,
    fontWeight: "700",
  },

  // Apply button
  applyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
    marginTop: 4,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
    letterSpacing: 0.3,
  },
});