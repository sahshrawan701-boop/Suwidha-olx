import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
  memo,
  lazy,
  Suspense,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Modal,
  Animated,
  Image,
  TextInput,
  Dimensions,
  InteractionManager,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useUserListings } from "@/store/userListings";
import Colors from "@/constants/colors";
import { ListingCard } from "@/components/ListingCard";
import { useAuth } from "@/store/auth";
import { useListingsFilter } from "@/hooks/useListingsFilter";
import mockApiService from "@/services/mockApi";
import type { Listing, Category, FilterState } from "@/types";
import ads1 from "../../../assets/images/ads1.png";
import ads2 from "../../../assets/images/ads2.png";
import ads3 from "../../../assets/images/ads3.png";
import ads4 from "../../../assets/images/ads4.png";

// ─── Constants ────────────────────────────────────────────────────────────────
// All constants are module-level to avoid recreation on every render.

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const DEFAULT_FILTERS: FilterState = Object.freeze({
  verifiedOnly: false,
  postedBy: "all",
  sortBy: "recent",
});

const ADS_DATA = Object.freeze([
  { id: "1", image: ads1, title: "Summer Sale", subtitle: "Up to 50% off" },
  {
    id: "2",
    image: ads2,
    title: "New Arrivals",
    subtitle: "Latest electronics",
  },
  { id: "3", image: ads3, title: "Best Deals", subtitle: "Premium cars" },
  {
    id: "4",
    image: ads4,
    title: "Property Expo",
    subtitle: "Dream homes await",
  },
]);

const PLACEHOLDER_WORDS = Object.freeze([
  "Cars",
  "Mobile Phones",
  "Laptops",
  "Bikes",
  "Houses",
  "Furniture",
  "Electronics",
  "Jobs",
]);

const CYCLE_DURATION = 2000;
const ANIM_DURATION = 300;
const AD_INTERVAL = 4000;
const EMPTY_ARRAY: never[] = [];

// ── Module-level flag — survives re-renders and navigation,
// resets only on full app restart. Declared OUTSIDE the component.
let _locationPopupShown = false;

// Category image map — require() calls evaluated exactly once at module load.
const CATEGORY_IMAGES: Readonly<Record<string, any>> = Object.freeze({
  Phones: require("@/assets/images/phones.png"),
  Property: require("@/assets/images/building.png"),
  Electronics: require("@/assets/images/electronics.png"),
  Bikes: require("@/assets/images/bikes.png"),
  Cars: require("@/assets/images/car.png"),
});
const FALLBACK_IMAGE = require("@/assets/images/car.png");

// Pre-built ad item layout for getItemLayout — avoids object creation per call.
const AD_ITEM_LAYOUT = { length: SCREEN_WIDTH, offset: 0, index: 0 };

const DEFAULT_CATEGORIES: Category[] = [
  {
    id: "1",
    name: "Cars",
    icon: "https://cdn-icons-png.flaticon.com/512/743/743131.png",
    color: "#E74C3C",
    bgColor: "#FDEDEC",
    count: 0,
    subcategories: [
      "Maruti Suzuki",
      "Hyundai",
      "Mahindra",
      "Tata",
      "Honda",
      "Toyota",
      "Ford",
      "Volkswagen",
      "Other",
    ],
  },
  {
    id: "11",
    name: "Bikes",
    icon: "https://cdn-icons-png.flaticon.com/512/3659/3659899.png",
    color: "#FF6B35",
    bgColor: "#FFF3E0",
    count: 0,
    subcategories: [
      "Mountain Bike",
      "Road Bike",
      "Electric Bike",
      "BMX",
      "Other",
    ],
  },
  {
    id: "2",
    name: "Property",
    icon: "https://cdn-icons-png.flaticon.com/512/2554/2554978.png",
    color: "#3498DB",
    bgColor: "#EBF5FB",
    count: 0,
    subcategories: ["House", "Land", "Flat", "Room", "Office", "Shop"],
  },
  {
    id: "3",
    name: "Phones",
    icon: "https://cdn-icons-png.flaticon.com/512/619/619034.png",
    color: "#1B9C4F",
    bgColor: "#E8F5E9",
    count: 0,
    subcategories: ["iPhone", "Samsung", "OnePlus", "Xiaomi", "Vivo", "Other"],
  },
  {
    id: "4",
    name: "Electronics",
    icon: "https://cdn-icons-png.flaticon.com/512/3659/3659899.png",
    color: "#9B59B6",
    bgColor: "#F5EEF8",
    count: 0,
    subcategories: ["Laptop", "TV", "Camera", "Headphones", "Tablet", "Other"],
  },
  {
    id: "5",
    name: "Furniture",
    icon: "https://cdn-icons-png.flaticon.com/512/3659/3659899.png",
    color: "#E67E22",
    bgColor: "#FDF2E9",
    count: 0,
    subcategories: ["Sofa", "Bed", "Table", "Chair", "Wardrobe", "Other"],
  },
  {
    id: "6",
    name: "Fashion",
    icon: "https://cdn-icons-png.flaticon.com/512/3659/3659899.png",
    color: "#E91E63",
    bgColor: "#FCE4EC",
    count: 0,
    subcategories: ["Shoes", "Watch", "Bags", "Clothing", "Accessories"],
  },
  {
    id: "7",
    name: "Jobs",
    icon: "https://cdn-icons-png.flaticon.com/512/3659/3659899.png",
    color: "#00BCD4",
    bgColor: "#E0F7FA",
    count: 0,
    subcategories: ["IT", "Marketing", "Sales", "Finance", "Other"],
  },
  {
    id: "8",
    name: "Services",
    icon: "https://cdn-icons-png.flaticon.com/512/3659/3659899.png",
    color: "#607D8B",
    bgColor: "#ECEFF1",
    count: 0,
    subcategories: ["Repair", "Cleaning", "Tutoring", "Transport", "Other"],
  },
  {
    id: "9",
    name: "Sports",
    icon: "https://cdn-icons-png.flaticon.com/512/3659/3659899.png",
    color: "#FF5722",
    bgColor: "#FBE9E7",
    count: 0,
    subcategories: ["Gym", "Cycling", "Cricket", "Football", "Other"],
  },
  {
    id: "10",
    name: "Books",
    icon: "https://cdn-icons-png.flaticon.com/512/3659/3659899.png",
    color: "#795548",
    bgColor: "#EFEBE9",
    count: 0,
    subcategories: ["Fiction", "Non-Fiction", "Academic", "Comics", "Other"],
  },
];

// ─── PERF: Stable sort/filter label maps defined once outside render scope ──
const SORT_LABELS: Record<string, string> = Object.freeze({
  price_low: "Price: Low",
  price_high: "Price: High",
  distance: "Nearest",
});

const SORT_OPTIONS = Object.freeze([
  "Newest",
  "Price: Low to High",
  "Price: High to Low",
  "Distance",
]);
const POSTED_BY_OPTIONS = Object.freeze(["all", "owner", "dealer"] as const);
const CONDITION_OPTIONS = Object.freeze(["New", "Like New", "Good", "Fair"]);
const PROPERTY_TYPES = Object.freeze(["House", "Land", "Flat", "Room"]);
const BEDROOM_OPTIONS = Object.freeze([1, 2, 3, 4]);

// ─── AdsBanner ───────────────────────────────────────────────────────────────

const AdsBanner = memo(function AdsBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const currentIndexRef = useRef(0);

  // PERF: Memoized getItemLayout — returns a stable reference with correct offset per call.
  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: SCREEN_WIDTH,
      offset: SCREEN_WIDTH * index,
      index,
    }),
    [],
  );

  const scrollTo = useCallback((index: number) => {
    flatListRef.current?.scrollToOffset({
      offset: index * SCREEN_WIDTH,
      animated: true,
    });
    currentIndexRef.current = index;
    setCurrentIndex(index);
  }, []);

  const goToPrevious = useCallback(() => {
    scrollTo(
      currentIndexRef.current === 0
        ? ADS_DATA.length - 1
        : currentIndexRef.current - 1,
    );
  }, [scrollTo]);

  const goToNext = useCallback(() => {
    scrollTo((currentIndexRef.current + 1) % ADS_DATA.length);
  }, [scrollTo]);

  useEffect(() => {
    const id = setInterval(goToNext, AD_INTERVAL);
    return () => clearInterval(id);
  }, [goToNext]);

  // PERF: Both refs are stable — defined once at component mount.
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;
  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      const idx = viewableItems[0].index ?? 0;
      currentIndexRef.current = idx;
      setCurrentIndex(idx);
    }
  }).current;

  // PERF: Dots array is derived from ADS_DATA length — computed once.
  const dotsIndices = useMemo(() => ADS_DATA.map((_, i) => i), []);

  const renderAdItem = useCallback(
    ({ item, index }: { item: (typeof ADS_DATA)[number]; index: number }) => (
      <TouchableOpacity
        style={[styles.adBannerItem, { width: SCREEN_WIDTH }]}
        activeOpacity={0.9}
      >
        <Image
          source={
            typeof item.image === "string" ? { uri: item.image } : item.image
          }
          style={styles.adBannerImage}
        />
        <View style={styles.adBannerOverlay}>
          <View style={styles.adBannerContent}>
            <Text style={styles.adBannerTitle}>{item.title}</Text>
            <Text style={styles.adBannerSubtitle}>{item.subtitle}</Text>
          </View>
          <View style={styles.adBannerButton}>
            <Text style={styles.adBannerButtonText}>Shop Now</Text>
            <Ionicons name="arrow-forward" size={14} color={Colors.white} />
          </View>
          {/* PERF: Separate dot component to avoid re-rendering all dots on index change */}
          <View style={styles.adBannerDots}>
            {dotsIndices.map((dotIndex) => (
              <AdDot key={dotIndex} dotIndex={dotIndex} activeIndex={index} />
            ))}
          </View>
        </View>
      </TouchableOpacity>
    ),
    [dotsIndices],
  );

  return (
    <View style={styles.adBannerContainer}>
      <FlatList
        ref={flatListRef}
        data={ADS_DATA}
        renderItem={renderAdItem}
        keyExtractor={adKeyExtractor}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        snapToInterval={SCREEN_WIDTH}
        decelerationRate="fast"
        getItemLayout={getItemLayout}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        contentContainerStyle={styles.adBannerList}
        // PERF: Disable unnecessary scroll indicator and bouncing on Android.
        bounces={false}
        overScrollMode="never"
      />
      <TouchableOpacity
        style={styles.adBannerNavButton}
        onPress={goToPrevious}
        activeOpacity={0.7}
      >
        <Ionicons name="chevron-back" size={20} color={Colors.white} />
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.adBannerNavButton, styles.adBannerNavButtonRight]}
        onPress={goToNext}
        activeOpacity={0.7}
      >
        <Ionicons name="chevron-forward" size={20} color={Colors.white} />
      </TouchableOpacity>
    </View>
  );
});

// PERF: Extracted AdDot as a pure memo component — only re-renders when its
// own dotIndex matches/unmatches the activeIndex.
const AdDot = memo(function AdDot({
  dotIndex,
  activeIndex,
}: {
  dotIndex: number;
  activeIndex: number;
}) {
  return (
    <View
      style={[
        styles.adBannerDot,
        {
          backgroundColor:
            dotIndex === activeIndex ? Colors.white : "rgba(255,255,255,0.5)",
        },
      ]}
    />
  );
});

// PERF: keyExtractor as a module-level function to avoid recreation on render.
const adKeyExtractor = (item: (typeof ADS_DATA)[number]) => item.id;

// ─── AnimatedPlaceholder ─────────────────────────────────────────────────────

const AnimatedPlaceholder = memo(function AnimatedPlaceholder() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  // PERF: Store the composite animation so it can be stopped on unmount.
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);

  const animate = useCallback(() => {
    // PERF: Reuse the same Animated.parallel call structure to avoid new allocations.
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -20,
        duration: ANIM_DURATION,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: ANIM_DURATION,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setCurrentIndex((prev) => (prev + 1) % PLACEHOLDER_WORDS.length);
      translateY.setValue(20);
      opacity.setValue(0);
      animationRef.current = Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: ANIM_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: ANIM_DURATION,
          useNativeDriver: true,
        }),
      ]);
      animationRef.current.start();
    });
  }, [translateY, opacity]);

  useEffect(() => {
    const interval = setInterval(animate, CYCLE_DURATION);
    return () => {
      clearInterval(interval);
      animationRef.current?.stop();
    };
  }, [animate]);

  return (
    <View style={styles.placeholderContainer} pointerEvents="none">
      <Text style={styles.placeholderStatic}>Search </Text>
      <View style={styles.animatedWordWrapper}>
        <Animated.Text
          style={[
            styles.placeholderAnimated,
            { transform: [{ translateY }], opacity },
          ]}
          numberOfLines={1}
        >
          {`"${PLACEHOLDER_WORDS[currentIndex]}"`}
        </Animated.Text>
      </View>
    </View>
  );
});

// ─── SearchBar ────────────────────────────────────────────────────────────────

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onFilterPress?: () => void;
  showFilter?: boolean;
  editable?: boolean;
  onPress?: () => void;
}

// PERF: memo prevents re-render when parent re-renders with same props.
const SearchBar = memo(function SearchBar({
  value,
  onChangeText,
  onFilterPress,
  showFilter = true,
  editable = true,
  onPress,
}: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);
  const showAnimatedPlaceholder = !value && !isFocused;

  // PERF: Stable callbacks — only recreated when deps change.
  const handleFocus = useCallback(() => setIsFocused(true), []);
  const handleBlur = useCallback(() => setIsFocused(false), []);

  const handlePress = useCallback(() => {
    if (!editable && onPress) onPress();
  }, [editable, onPress]);

  if (!editable) {
    return (
      <TouchableOpacity
        style={styles.searchBarContainer}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <SearchContent
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          isFocused={isFocused}
          editable={false}
          showAnimatedPlaceholder={showAnimatedPlaceholder}
          showFilter={showFilter}
          onFilterPress={onFilterPress}
        />
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.searchBarContainer}>
      <SearchContent
        value={value}
        onChangeText={onChangeText}
        onFocus={handleFocus}
        onBlur={handleBlur}
        isFocused={isFocused}
        editable={true}
        showAnimatedPlaceholder={showAnimatedPlaceholder}
        showFilter={showFilter}
        onFilterPress={onFilterPress}
      />
    </View>
  );
});

// PERF: Split search bar inner content so the container type change
// (View vs TouchableOpacity) doesn't cause full remount of children.
const SearchContent = memo(function SearchContent({
  value,
  onChangeText,
  onFocus,
  onBlur,
  isFocused,
  editable,
  showAnimatedPlaceholder,
  showFilter,
  onFilterPress,
}: {
  value: string;
  onChangeText: (t: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  isFocused: boolean;
  editable: boolean;
  showAnimatedPlaceholder: boolean;
  showFilter: boolean;
  onFilterPress?: (() => void) | undefined;
}) {
  return (
    <>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.black} />
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={onChangeText}
            onFocus={onFocus}
            onBlur={onBlur}
            placeholder={isFocused ? "Search for anything..." : ""}
            placeholderTextColor={Colors.textSecondary}
            editable={editable}
            pointerEvents={editable ? "auto" : "none"}
          />
          {showAnimatedPlaceholder && <AnimatedPlaceholder />}
        </View>
        <View style={styles.micIcon}>
          <Ionicons name="mic" size={24} color={Colors.black} />
        </View>
      </View>
      {showFilter && onFilterPress && (
        <TouchableOpacity
          style={styles.searchFilterButton}
          onPress={onFilterPress}
        >
          <Ionicons name="options" size={21} color={Colors.primary} />
        </TouchableOpacity>
      )}
    </>
  );
});

// ─── CategoryItem ─────────────────────────────────────────────────────────────

interface CategoryItemProps {
  category: Category;
  onPress: (name: string) => void;
}

const CategoryItem = memo(function CategoryItem({
  category,
  onPress,
}: CategoryItemProps) {
  // PERF: Stable press handler — bound to the specific category name.
  const handlePress = useCallback(
    () => onPress(category.name),
    [onPress, category.name],
  );
  // PERF: Image lookup happens once per memo render, not on every parent render.
  const img = CATEGORY_IMAGES[category.name] ?? FALLBACK_IMAGE;
  // PERF: Pre-compute style array to avoid inline object allocation on every render.
  const iconStyle = useMemo(
    () => [
      styles.categoryIcon,
      { backgroundColor: category.bgColor ?? "#F8F9FA" },
    ],
    [category.bgColor],
  );

  return (
    <TouchableOpacity
      style={styles.categoryItem}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={iconStyle}>
        <Image
          source={img}
          style={styles.categoryIconImage}
          resizeMode="contain"
        />
      </View>
      <Text style={styles.categoryText}>{category.name}</Text>
    </TouchableOpacity>
  );
});

// ─── FilterChip ──────────────────────────────────────────────────────────────

const FilterChip = memo(function FilterChip({
  chip,
  onRemove,
}: {
  chip: { key: string; label: string };
  onRemove: (key: string) => void;
}) {
  const handleRemove = useCallback(
    () => onRemove(chip.key),
    [onRemove, chip.key],
  );
  return (
    <View style={styles.appliedChip}>
      <Text style={styles.appliedChipText}>{chip.label}</Text>
      <TouchableOpacity onPress={handleRemove} hitSlop={HIT_SLOP_8}>
        <Ionicons name="close" size={13} color={Colors.primary} />
      </TouchableOpacity>
    </View>
  );
});

// PERF: hitSlop object defined once at module level — avoids new object per render.
const HIT_SLOP_8 = Object.freeze({ top: 8, bottom: 8, left: 8, right: 8 });

// ─── ListHeader ───────────────────────────────────────────────────────────────

interface ListHeaderProps {
  categories: Category[];
  selectedCategory: string | null;
  selectedSubcategory: string | null;
  selectedCity: string;
  selectedRadius: number;
  appliedFilterChips: { key: string; label: string }[];
  featuredListings: (Listing & { distance: number | null })[];
  onOpenCategories: () => void;
  onSelectCategory: (name: string) => void;
  onRemoveFilter: (key: string) => void;
  onClearAll: () => void;
  onClearCategory: () => void;
}

// PERF: Memoized ListHeader — won't re-render unless one of its listed props changes.
const ListHeader = memo(function ListHeader({
  categories,
  selectedCategory,
  selectedCity,
  selectedRadius,
  appliedFilterChips,
  featuredListings,
  onOpenCategories,
  onSelectCategory,
  onRemoveFilter,
  onClearAll,
  onClearCategory,
}: ListHeaderProps) {
  // PERF: Slice is cheap but still memoized to keep the reference stable for
  // the ScrollView children array — prevents reconciler from diff-ing extra items.
  const visibleCategories = useMemo(
    () => categories.slice(0, 10),
    [categories],
  );

  return (
    <View>
      <AdsBanner />

      <View style={styles.categoriesSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {visibleCategories.map((category) => (
            <CategoryItem
              key={category.id}
              category={category}
              onPress={onSelectCategory}
            />
          ))}
          <TouchableOpacity
            style={styles.seeMoreButton}
            onPress={onOpenCategories}
            activeOpacity={0.7}
          >
            <View style={styles.seeMoreIcon}>
              <Ionicons name="grid" size={28} color={Colors.primary} />
            </View>
            <Text style={styles.seeMoreText}>See More</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <View style={styles.locationPreview}>
        <Ionicons name="location-outline" size={14} color={Colors.primary} />
        <Text style={styles.locationPreviewText}>
          Showing results within {selectedRadius} km of {selectedCity}
        </Text>
      </View>

      {appliedFilterChips.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.appliedFiltersContainer}
        >
          {appliedFilterChips.map((chip) => (
            <FilterChip key={chip.key} chip={chip} onRemove={onRemoveFilter} />
          ))}
          {appliedFilterChips.length > 1 && (
            <TouchableOpacity style={styles.clearAllChip} onPress={onClearAll}>
              <Text style={styles.clearAllText}>Clear All</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      )}

      {!selectedCategory && featuredListings.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>
                See all{" "}
                <Ionicons
                  name="arrow-forward-outline"
                  size={14}
                  color={Colors.primary}
                />
              </Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.featuredContainer}
          >
            {featuredListings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                horizontal
                distance={listing.distance}
              />
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {selectedCategory ?? "Near You"}
        </Text>
        <View style={styles.sectionHeaderRight}>
          {selectedCategory && (
            <TouchableOpacity onPress={onClearCategory}>
              <Text style={styles.clearFilter}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
});

// ─── EmptyComponent ───────────────────────────────────────────────────────────

// PERF: Extracted as a stable component reference — FlatList won't recreate
// it on every render when passed as a JSX element instead of a component ref.
const ListEmptyComponent = memo(function ListEmptyComponent() {
  return (
    <View style={styles.emptyContainer}>
      <Ionicons name="location" size={40} color={Colors.textTertiary} />
      <Text style={styles.emptyTitle}>No listings nearby</Text>
      <Text style={styles.emptyText}>
        Try increasing your radius or changing city
      </Text>
    </View>
  );
});

// ─── HomeScreen ──────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();

  const { selectedCity, selectedLocation, selectedRadius, getCityLocation } =
    useAuth();
  const { listings: userListings } = useUserListings();

  const [listings, setListings] = useState<Listing[]>(EMPTY_ARRAY);
  const [mockListings, setMockListings] = useState<Listing[]>(EMPTY_ARRAY);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(
    null,
  );
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [tempFilters, setTempFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [showLocationPopup, setShowLocationPopup] = useState(false);

  // PERF: Memoize cityLocation so useListingsFilter only re-runs when
  // lat/lng primitives change — not on every render where getCityLocation()
  // would return a new object reference.
  const rawCityLocation = getCityLocation();
  const cityLocation = useMemo(
    () => rawCityLocation,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rawCityLocation?.lat, rawCityLocation?.lng],
  );

  // ── Navigation callbacks ──────────────────────────────────────────────────

  const openCategories = useCallback(() => {
    router.push({
      pathname: "/categories",
      params: {
        selectedCategory: selectedCategory ?? undefined,
        selectedSubcategory: selectedSubcategory ?? undefined,
      },
    });
  }, [router, selectedCategory, selectedSubcategory]);

  const openCategoriesWithSelection = useCallback(
    (categoryName: string) => {
      router.push({
        pathname: "/categories",
        params: { selectedCategory: categoryName },
      });
    },
    [router],
  );

  const handleSelectCategory = useCallback(
    (name: string) => {
      setSelectedCategory(name);
      setSelectedSubcategory(null);
      openCategoriesWithSelection(name);
    },
    [openCategoriesWithSelection],
  );

  const handleClearCategory = useCallback(() => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  }, []);

  // PERF: removeFilter uses a functional update to avoid stale closure on `filters`.
  const removeFilter = useCallback((filterKey: string) => {
    if (filterKey === "category") {
      setSelectedCategory(null);
      setSelectedSubcategory(null);
    } else if (filterKey === "subcategory") {
      setSelectedSubcategory(null);
    } else {
      setFilters((prev) => {
        const next = { ...prev } as any;
        if (filterKey === "verified") next.verifiedOnly = false;
        else if (filterKey === "postedBy") next.postedBy = "all";
        else if (filterKey === "sortBy") next.sortBy = "recent";
        else next[filterKey] = undefined;
        return next as FilterState;
      });
    }
  }, []);

  const clearAllFilters = useCallback(() => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setFilters(DEFAULT_FILTERS);
  }, []);

  const openFilterModal = useCallback(() => {
    setTempFilters(filters);
    setFilterModalVisible(true);
  }, [filters]);

  const closeFilterModal = useCallback(() => setFilterModalVisible(false), []);

  const applyFilters = useCallback(() => {
    setFilters(tempFilters);
    setFilterModalVisible(false);
  }, [tempFilters]);

  // PERF: setRefreshing(false) deferred to after interactions so it doesn't
  // compete with the scroll rebound animation on iOS.
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    const handle = InteractionManager.runAfterInteractions(() => {
      setTimeout(() => setRefreshing(false), 1200);
    });
    return () => handle.cancel();
  }, []);

  const hideLocationPopup = useCallback(() => setShowLocationPopup(false), []);
  const goToLocation = useCallback(() => {
    setShowLocationPopup(false);
    router.push("/location");
  }, [router]);

  const goToNotifications = useCallback(
    () => router.push("/notifications" as any),
    [router],
  );
  const goToSearch = useCallback(() => router.push("/search" as any), [router]);

  // ── Effects ───────────────────────────────────────────────────────────────

  // PERF: Location popup with module-level flag — fires exactly once for the lifetime of the app process.
  useEffect(() => {
    if (_locationPopupShown) return; // already shown, skip entirely

    const handle = InteractionManager.runAfterInteractions(() => {
      const t = setTimeout(() => {
        if (!_locationPopupShown) {
          _locationPopupShown = true;
          setShowLocationPopup(true);
        }
      }, 1000);
      return () => clearTimeout(t);
    });
    return () => handle.cancel();
  }, []); // empty deps — only runs on first mount, and flag blocks it on remount

  useEffect(() => {
    if (params.selectedCategory)
      setSelectedCategory(params.selectedCategory as string);
    if (params.selectedSubcategory)
      setSelectedSubcategory(params.selectedSubcategory as string);
  }, [params.selectedCategory, params.selectedSubcategory]);

  // PERF: Data fetching deferred with InteractionManager so it doesn't block
  // the JS thread during the initial render/animation phase.
  useEffect(() => {
    let mounted = true;

    const handle = InteractionManager.runAfterInteractions(() => {
      (async () => {
        try {
          const response = await mockApiService.getListings({
            category: selectedCategory ?? undefined,
            city: selectedCity,
          });
          if (!mounted) return;

          if (response.success) {
            const apiListings: Listing[] = response.data ?? EMPTY_ARRAY;
            setMockListings(apiListings);
            // PERF: Batch both state updates — avoids two separate reconciler passes.
            setListings([...userListings, ...apiListings]);

            const countMap = new Map<string, number>();
            apiListings.forEach((l: Listing) =>
              countMap.set(l.category, (countMap.get(l.category) ?? 0) + 1),
            );

            try {
              const mod = await import("@/mocks/data");
              if (!mounted) return;
              const mockCats: Category[] =
                (mod as any).categories ?? EMPTY_ARRAY;
              setCategories(
                mockCats.length > 0
                  ? mockCats.map((c) => ({
                      ...c,
                      count: countMap.get(c.name) ?? 0,
                    }))
                  : DEFAULT_CATEGORIES,
              );
            } catch {
              setCategories(DEFAULT_CATEGORIES);
            }
          }
        } catch {
          try {
            const mod = await import("@/mocks/data");
            if (!mounted) return;
            const listingsData: Listing[] =
              (mod as any).listings ?? EMPTY_ARRAY;
            setMockListings(listingsData);
            setListings([...userListings, ...listingsData]);
            setCategories((mod as any).categories ?? DEFAULT_CATEGORIES);
          } catch {
            /* ignore */
          }
        }
      })();
    });

    return () => {
      mounted = false;
      handle.cancel();
    };
  }, [userListings, selectedCategory, selectedCity]);

  // PERF: Only sync userListings into listings when mockListings is ready
  // and userListings actually changed.
  useEffect(() => {
    if (mockListings.length > 0)
      setListings([...userListings, ...mockListings]);
  }, [userListings, mockListings]);

  // ── Derived data ──────────────────────────────────────────────────────────

  const { filteredListings, featuredListings } = useListingsFilter({
    listings,
    selectedCategory,
    selectedSubcategory,
    selectedCity,
    selectedRadius,
    filters,
    cityLocation,
  });

  const appliedFilterChips = useMemo(() => {
    const chips: { key: string; label: string }[] = [];
    if (selectedCategory)
      chips.push({ key: "category", label: selectedCategory });
    if (selectedSubcategory)
      chips.push({ key: "subcategory", label: selectedSubcategory });
    if (filters.verifiedOnly)
      chips.push({ key: "verified", label: "Verified Only" });
    if (filters.postedBy === "dealer")
      chips.push({ key: "postedBy", label: "Dealer" });
    if (filters.postedBy === "owner")
      chips.push({ key: "postedBy", label: "Owner" });
    if (filters.sortBy !== "recent") {
      chips.push({
        key: "sortBy",
        label: SORT_LABELS[filters.sortBy] ?? filters.sortBy,
      });
    }
    const f = filters as any;
    if (f.minPrice !== undefined)
      chips.push({
        key: "minPrice",
        label: `Min ₹${f.minPrice.toLocaleString("en-IN")}`,
      });
    if (f.maxPrice !== undefined)
      chips.push({
        key: "maxPrice",
        label: `Max ₹${f.maxPrice.toLocaleString("en-IN")}`,
      });
    if (f.propertyType)
      chips.push({ key: "propertyType", label: f.propertyType });
    if (f.bedrooms) chips.push({ key: "bedrooms", label: `${f.bedrooms} BHK` });
    if (f.condition) chips.push({ key: "condition", label: f.condition });
    if (f.brand) chips.push({ key: "brand", label: f.brand });
    if (f.furnished !== undefined)
      chips.push({
        key: "furnished",
        label: f.furnished ? "Furnished" : "Unfurnished",
      });
    if (f.fuelType) chips.push({ key: "fuelType", label: f.fuelType });
    if (f.yearMin !== undefined)
      chips.push({ key: "yearMin", label: `From ${f.yearMin}` });
    if (f.yearMax !== undefined)
      chips.push({ key: "yearMax", label: `To ${f.yearMax}` });
    return chips;
  }, [selectedCategory, selectedSubcategory, filters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    const f = filters as any;
    if (f.verifiedOnly) count++;
    if (f.postedBy !== "all") count++;
    if (f.minPrice !== undefined) count++;
    if (f.maxPrice !== undefined) count++;
    if (f.sortBy !== "recent") count++;
    if (f.propertyType) count++;
    if (f.bedrooms) count++;
    if (f.condition) count++;
    if (f.brand) count++;
    if (f.furnished !== undefined) count++;
    if (f.fuelType) count++;
    if (f.yearMin !== undefined) count++;
    if (f.yearMax !== undefined) count++;
    if (selectedCategory) count++;
    return count;
  }, [filters, selectedCategory]);

  // PERF: filterButtonStyle memoized to prevent style array re-allocation every render.
  const filterButtonStyle = useMemo(
    () => [
      styles.filterButton,
      activeFilterCount > 0 && styles.filterButtonActive,
    ],
    [activeFilterCount],
  );

  // ── FlatList helpers ──────────────────────────────────────────────────────

  // PERF: Stable renderItem — won't cause FlatList cells to unmount/remount.
  const renderListingItem = useCallback(
    ({ item }: { item: Listing & { distance: number | null } }) => (
      <ListingCard listing={item} distance={item.distance} />
    ),
    [],
  );

  // PERF: Module-level keyExtractor reference used by the FlatList.
  const keyExtractor = useCallback((item: Listing) => item.id, []);

  // PERF: ListHeader props memoized — only passes a new object when a dep changes.
  const listHeaderProps: ListHeaderProps = useMemo(
    () => ({
      categories,
      selectedCategory,
      selectedSubcategory,
      selectedCity,
      selectedRadius,
      appliedFilterChips,
      featuredListings,
      onOpenCategories: openCategories,
      onSelectCategory: handleSelectCategory,
      onRemoveFilter: removeFilter,
      onClearAll: clearAllFilters,
      onClearCategory: handleClearCategory,
    }),
    [
      categories,
      selectedCategory,
      selectedSubcategory,
      selectedCity,
      selectedRadius,
      appliedFilterChips,
      featuredListings,
      openCategories,
      handleSelectCategory,
      removeFilter,
      clearAllFilters,
      handleClearCategory,
    ],
  );

  // PERF: renderListHeader is a stable function that returns the memoized ListHeader.
  const renderListHeader = useCallback(
    () => <ListHeader {...listHeaderProps} />,
    [listHeaderProps],
  );

  // PERF: refreshControl memoized to prevent RefreshControl remounting on unrelated renders.
  const refreshControl = useMemo(
    () => (
      <RefreshControl
        refreshing={refreshing}
        onRefresh={onRefresh}
        tintColor={Colors.primary}
      />
    ),
    [refreshing, onRefresh],
  );

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.citySelector}>
              <TouchableOpacity
                onPress={goToLocation}
                activeOpacity={0.7}
                style={styles.citySelectorTouchable}
              >
                <Ionicons name="location" size={15} color={Colors.primary} />
              </TouchableOpacity>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator
                style={styles.cityTextScrollContainer}
                contentContainerStyle={styles.cityTextScrollContent}
                scrollEventThrottle={32}
              >
                <TouchableOpacity onPress={goToLocation} activeOpacity={0.7}>
                  <Text style={styles.cityText} numberOfLines={1}>
                    {selectedCity}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
              {selectedLocation && (
                <View style={styles.locationActiveBadge}>
                  <View style={styles.locationActiveDot} />
                </View>
              )}
              <TouchableOpacity onPress={goToLocation} activeOpacity={0.7}>
                <Ionicons
                  name="chevron-down"
                  size={13}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              style={filterButtonStyle}
              onPress={openFilterModal}
            >
              <Ionicons
                name="options"
                size={22}
                color={activeFilterCount > 0 ? Colors.white : Colors.background}
              />
              {activeFilterCount > 0 && (
                <View style={styles.filterCountBadge}>
                  <Text style={styles.filterCountText}>
                    {activeFilterCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.notifButton}
              activeOpacity={0.7}
              onPress={goToNotifications}
            >
              <Ionicons
                name="notifications"
                size={21}
                color={Colors.background}
              />
              <View style={styles.notifDot} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search bar */}
        <View style={styles.searchBarRow}>
          <TouchableOpacity
            style={styles.categoryBtn}
            onPress={openCategories}
            activeOpacity={0.7}
          >
            <Ionicons name="grid-outline" size={28} color={Colors.primary} />
          </TouchableOpacity>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            showFilter={false}
            editable={false}
            onPress={goToSearch}
          />
        </View>

        {/* Listings */}
        <FlatList
          style={styles.flatListContainer}
          data={filteredListings}
          renderItem={renderListingItem}
          keyExtractor={keyExtractor}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderListHeader}
          showsVerticalScrollIndicator={false}
          // PERF: Enable subtree recycling — unmounts off-screen cells to free memory.
          removeClippedSubviews={Platform.OS === "android"}
          maxToRenderPerBatch={6}
          updateCellsBatchingPeriod={150}
          initialNumToRender={6}
          windowSize={5}
          refreshControl={refreshControl}
          ListEmptyComponent={ListEmptyComponent}
        />
      </View>

      {/* Filter modal */}
      <Modal visible={filterModalVisible} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={closeFilterModal}
          activeOpacity={1}
        >
          <View style={[styles.modalContent, styles.filterModalContent]}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Filter Listings</Text>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.filterScrollContent}
            >
              <FilterModalContent
                tempFilters={tempFilters}
                setTempFilters={setTempFilters}
                selectedCategory={selectedCategory}
              />
            </ScrollView>
            <TouchableOpacity
              style={styles.applyButton}
              onPress={applyFilters}
              activeOpacity={0.8}
            >
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Location popup */}
      {showLocationPopup && (
        <LocationPopup onConfirm={goToLocation} onDismiss={hideLocationPopup} />
      )}
    </>
  );
}

// ─── FilterModalContent ───────────────────────────────────────────────────────
// PERF: Extracted from the render so heavy filter UI is isolated — HomeScreen
// re-renders don't force the filter modal DOM to diff unless tempFilters change.

const FilterModalContent = memo(function FilterModalContent({
  tempFilters,
  setTempFilters,
  selectedCategory,
}: {
  tempFilters: FilterState;
  setTempFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  selectedCategory: string | null;
}) {
  const f = tempFilters as any;

  const setSortBy = useCallback(
    (option: string) =>
      setTempFilters((p) => ({ ...p, sortBy: option as any })),
    [setTempFilters],
  );
  const setPostedBy = useCallback(
    (p: "all" | "owner" | "dealer") =>
      setTempFilters((prev) => ({ ...prev, postedBy: p })),
    [setTempFilters],
  );
  const toggleVerified = useCallback(
    () => setTempFilters((p) => ({ ...p, verifiedOnly: !p.verifiedOnly })),
    [setTempFilters],
  );
  const toggleCondition = useCallback(
    (c: string) =>
      setTempFilters(
        (p) =>
          ({
            ...p,
            condition: (p as any).condition === c ? undefined : c,
          }) as any,
      ),
    [setTempFilters],
  );
  const togglePropertyType = useCallback(
    (t: string) =>
      setTempFilters(
        (p) =>
          ({
            ...p,
            propertyType: (p as any).propertyType === t ? undefined : t,
          }) as any,
      ),
    [setTempFilters],
  );
  const toggleBedrooms = useCallback(
    (b: number) =>
      setTempFilters(
        (p) =>
          ({
            ...p,
            bedrooms: (p as any).bedrooms === b ? undefined : b,
          }) as any,
      ),
    [setTempFilters],
  );

  return (
    <>
      <View style={styles.filterSection}>
        <Text style={styles.filterSectionTitle}>Sort by</Text>
        <View style={styles.filterOptions}>
          {SORT_OPTIONS.map((option) => (
            <SortOption
              key={option}
              option={option}
              selected={f.sortBy === option}
              onPress={setSortBy}
            />
          ))}
        </View>
      </View>

      <Text style={styles.filterSectionTitle}>Posted By</Text>
      <View style={styles.filterChipRow}>
        {POSTED_BY_OPTIONS.map((p) => (
          <PostedByChip
            key={p}
            value={p}
            selected={f.postedBy === p}
            onPress={setPostedBy}
          />
        ))}
      </View>

      <TouchableOpacity style={styles.toggleRow} onPress={toggleVerified}>
        <Text style={styles.toggleLabel}>Verified sellers only</Text>
        <View style={[styles.toggle, f.verifiedOnly && styles.toggleActive]}>
          <View
            style={[
              styles.toggleKnob,
              f.verifiedOnly && styles.toggleKnobActive,
            ]}
          />
        </View>
      </TouchableOpacity>

      <Text style={styles.filterSectionTitle}>Condition</Text>
      <View style={styles.filterChipRow}>
        {CONDITION_OPTIONS.map((c) => (
          <ConditionChip
            key={c}
            value={c}
            selected={f.condition === c}
            onPress={toggleCondition}
          />
        ))}
      </View>

      {(selectedCategory === "Property" || f.category === "Property") && (
        <>
          <Text style={styles.filterSectionTitle}>Property Type</Text>
          <View style={styles.filterChipRow}>
            {PROPERTY_TYPES.map((t) => (
              <PropertyTypeChip
                key={t}
                value={t}
                selected={f.propertyType === t}
                onPress={togglePropertyType}
              />
            ))}
          </View>
          <Text style={styles.filterSectionTitle}>Bedrooms</Text>
          <View style={styles.filterChipRow}>
            {BEDROOM_OPTIONS.map((b) => (
              <BedroomChip
                key={b}
                value={b}
                selected={f.bedrooms === b}
                onPress={toggleBedrooms}
              />
            ))}
          </View>
        </>
      )}
    </>
  );
});

// PERF: Each filter chip is its own memoized component — only re-renders when
// its own `selected` prop flips. Avoids re-rendering the entire chip row.

const SortOption = memo(function SortOption({
  option,
  selected,
  onPress,
}: {
  option: string;
  selected: boolean;
  onPress: (v: string) => void;
}) {
  const handlePress = useCallback(() => onPress(option), [onPress, option]);
  return (
    <TouchableOpacity
      style={[styles.filterOption, selected && styles.filterOptionSelected]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.filterOptionText,
          selected && styles.filterOptionTextSelected,
        ]}
      >
        {option}
      </Text>
    </TouchableOpacity>
  );
});

const PostedByChip = memo(function PostedByChip({
  value,
  selected,
  onPress,
}: {
  value: "all" | "owner" | "dealer";
  selected: boolean;
  onPress: (v: "all" | "owner" | "dealer") => void;
}) {
  const handlePress = useCallback(() => onPress(value), [onPress, value]);
  const label =
    value === "all" ? "All" : value === "owner" ? "Owner" : "Dealer";
  return (
    <TouchableOpacity
      style={[styles.fChip, selected && styles.fChipActive]}
      onPress={handlePress}
    >
      <Text style={[styles.fChipText, selected && styles.fChipTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
});

const ConditionChip = memo(function ConditionChip({
  value,
  selected,
  onPress,
}: {
  value: string;
  selected: boolean;
  onPress: (v: string) => void;
}) {
  const handlePress = useCallback(() => onPress(value), [onPress, value]);
  return (
    <TouchableOpacity
      style={[styles.fChip, selected && styles.fChipActive]}
      onPress={handlePress}
    >
      <Text style={[styles.fChipText, selected && styles.fChipTextActive]}>
        {value}
      </Text>
    </TouchableOpacity>
  );
});

const PropertyTypeChip = memo(function PropertyTypeChip({
  value,
  selected,
  onPress,
}: {
  value: string;
  selected: boolean;
  onPress: (v: string) => void;
}) {
  const handlePress = useCallback(() => onPress(value), [onPress, value]);
  return (
    <TouchableOpacity
      style={[styles.fChip, selected && styles.fChipActive]}
      onPress={handlePress}
    >
      <Text style={[styles.fChipText, selected && styles.fChipTextActive]}>
        {value}
      </Text>
    </TouchableOpacity>
  );
});

const BedroomChip = memo(function BedroomChip({
  value,
  selected,
  onPress,
}: {
  value: number;
  selected: boolean;
  onPress: (v: number) => void;
}) {
  const handlePress = useCallback(() => onPress(value), [onPress, value]);
  return (
    <TouchableOpacity
      style={[styles.fChip, selected && styles.fChipActive]}
      onPress={handlePress}
    >
      <Text style={[styles.fChipText, selected && styles.fChipTextActive]}>
        {value} BHK
      </Text>
    </TouchableOpacity>
  );
});

// ─── LocationPopup ────────────────────────────────────────────────────────────
// PERF: Extracted so it only mounts/unmounts based on showLocationPopup flag
// and doesn't contribute to HomeScreen's render tree when not shown.

const LocationPopup = memo(function LocationPopup({
  onConfirm,
  onDismiss,
}: {
  onConfirm: () => void;
  onDismiss: () => void;
}) {
  return (
    <View style={styles.locationPopupOverlay}>
      <View style={styles.locationPopupContainer}>
        <View style={styles.popupArrow} />
        <View style={styles.popupContent}>
          <View style={styles.popupHeader}>
            <Ionicons name="location" size={24} color={Colors.primary} />
            <Text style={styles.popupTitle}>Enable Location</Text>
            <TouchableOpacity
              onPress={onDismiss}
              style={styles.popupCloseButton}
            >
              <Ionicons name="close" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.popupMessage}>
            Select your device location to see listings near you and get the
            most relevant results.
          </Text>
          <View style={styles.popupButtons}>
            <TouchableOpacity
              style={styles.popupCancelButton}
              onPress={onDismiss}
            >
              <Text style={styles.popupCancelText}>Maybe Later</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.popupConfirmButton}
              onPress={onConfirm}
            >
              <Text style={styles.popupConfirmText}>Select Location</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.primaryDark },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.primary,
    shadowColor: "#1E40AF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 4,
    zIndex: 10,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", maxWidth: "70%" },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  citySelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: Colors.primaryLight,
    borderRadius: 20,
    width: "auto",
    maxWidth: "100%",
    minWidth: 0,
    paddingRight: 8,
  },
  cityText: { fontSize: 14, fontWeight: "600", color: Colors.primaryDark },
  cityTextScrollContainer: { minWidth: 0, flexShrink: 1, maxWidth: "60%" },
  cityTextScrollContent: { alignItems: "center", paddingRight: 6 },
  citySelectorTouchable: { padding: 4 },
  locationActiveBadge: {
    marginLeft: 6,
    padding: 2,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  locationActiveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  filterButton: { padding: 6 },
  filterButtonActive: { backgroundColor: Colors.primary },
  filterCountBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: Colors.danger,
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  filterCountText: { fontSize: 9, fontWeight: "700", color: Colors.white },
  notifButton: { position: "relative", padding: 6 },
  notifDot: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.danger,
    borderWidth: 1,
    borderColor: Colors.white,
  },
  searchBarRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
    backgroundColor: Colors.primary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  categoryBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  searchBarContainer: { flex: 1, flexDirection: "row", gap: 12 },
  searchContainer: {
    height: 40,
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 5,
    gap: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  inputWrapper: { flex: 1, justifyContent: "center" },
  input: { flex: 1, fontSize: 14, color: Colors.text, padding: 0 },
  placeholderContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
  },
  placeholderStatic: { fontSize: 14, color: Colors.textSecondary },
  animatedWordWrapper: {
    height: 20,
    overflow: "hidden",
    justifyContent: "center",
  },
  placeholderAnimated: { fontSize: 14, color: Colors.textSecondary },
  searchFilterButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  micIcon: {
    width: 32,
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: 1.5,
    borderLeftColor: Colors.border,
    paddingLeft: 10,
  },
  adBannerContainer: {
    backgroundColor: "#f0f0f0",
    marginVertical: 8,
    height: 200,
    overflow: "hidden",
  },
  adBannerList: { paddingHorizontal: 0, height: "100%" },
  adBannerItem: {
    height: "100%",
    backgroundColor: "#e0e0e0",
    overflow: "hidden",
  },
  adBannerImage: { width: "100%", height: "100%", resizeMode: "cover" },
  adBannerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "space-between",
    padding: 16,
  },
  adBannerContent: { flex: 1, justifyContent: "center" },
  adBannerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.white,
    marginBottom: 4,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  adBannerSubtitle: {
    fontSize: 16,
    fontWeight: "500",
    color: Colors.white,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  adBannerButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: "flex-start",
    gap: 6,
  },
  adBannerButtonText: { fontSize: 14, fontWeight: "600", color: Colors.white },
  adBannerDots: {
    position: "absolute",
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  adBannerDot: { width: 8, height: 8, borderRadius: 4 },
  adBannerNavButton: {
    position: "absolute",
    bottom: 12,
    right: 60,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  adBannerNavButtonRight: { right: 16 },
  flatListContainer: { backgroundColor: "#F8F9FA" },
  categoriesSection: {
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  categoriesContainer: { gap: 12 },
  categoryItem: { alignItems: "center", minWidth: 70 },
  categoryIcon: {
    width: 70,
    height: 70,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
    backgroundColor: Colors.background,
  },
  categoryIconImage: { width: 70, height: 70 },
  categoryText: {
    fontSize: 11,
    textAlign: "center",
    color: Colors.text,
    fontWeight: "500",
  },
  seeMoreButton: { alignItems: "center", minWidth: 70 },
  seeMoreIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  seeMoreText: {
    fontSize: 11,
    textAlign: "center",
    color: Colors.primary,
    fontWeight: "600",
  },
  appliedFiltersContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  appliedChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  appliedChipText: { fontSize: 12, fontWeight: "600", color: Colors.primary },
  clearAllChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.dangerBg,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  clearAllText: { fontSize: 12, fontWeight: "600", color: Colors.danger },
  locationPreview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.background,
    width: "100%",
    marginTop: 4,
  },
  locationPreviewText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  section: { marginBottom: 8 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sectionHeaderRight: { flexDirection: "row", alignItems: "center", gap: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: Colors.text },
  seeAll: { fontSize: 13, color: Colors.primary, fontWeight: "600" },
  clearFilter: { fontSize: 13, color: Colors.danger, fontWeight: "600" },
  featuredContainer: { paddingHorizontal: 8 },
  listContent: { paddingHorizontal: 8, paddingBottom: 20 },
  emptyContainer: { padding: 40, alignItems: "center", gap: 8 },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    marginTop: 4,
  },
  emptyText: { fontSize: 14, color: Colors.textTertiary, textAlign: "center" },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "70%",
  },
  filterModalContent: { maxHeight: "85%" },
  modalHandle: {
    width: 36,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 16,
  },
  filterSection: { marginBottom: 20 },
  filterScrollContent: { paddingHorizontal: 20 },
  filterOptions: { gap: 8 },
  filterOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  filterOptionSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterOptionText: { fontSize: 14, color: Colors.text },
  filterOptionTextSelected: { color: Colors.white },
  filterSectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginTop: 16,
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  filterChipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  fChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  fChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  fChipText: { fontSize: 13, color: Colors.textSecondary, fontWeight: "500" },
  fChipTextActive: { color: Colors.white },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  toggleLabel: { fontSize: 15, color: Colors.text },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.border,
    padding: 2,
    justifyContent: "center",
  },
  toggleActive: { backgroundColor: Colors.primary },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.white,
  },
  toggleKnobActive: { alignSelf: "flex-end" },
  applyButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 16,
  },
  applyButtonText: { color: Colors.white, fontSize: 16, fontWeight: "700" },
  locationPopupOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.3)",
    zIndex: 1000,
  },
  locationPopupContainer: {
    position: "absolute",
    top: 80,
    left: 16,
    right: 16,
    backgroundColor: Colors.white,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  popupArrow: {
    position: "absolute",
    top: -8,
    left: 20,
    width: 0,
    height: 0,
    backgroundColor: "transparent",
    borderStyle: "solid",
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 8,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: Colors.white,
  },
  popupContent: { padding: 20 },
  popupHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  popupTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text,
    marginLeft: 12,
    flex: 1,
  },
  popupCloseButton: { padding: 4 },
  popupMessage: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 20,
  },
  popupButtons: { flexDirection: "row", gap: 12 },
  popupCancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
  },
  popupCancelText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  popupConfirmButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: "center",
  },
  popupConfirmText: { fontSize: 14, fontWeight: "600", color: Colors.white },
  resetText: {
    fontSize: 14,
    color: Colors.danger,
    fontWeight: "600",
    marginBottom: 16,
  },
  cityOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 2,
  },
  cityOptionSelected: { backgroundColor: Colors.primaryLight },
  cityOptionText: { fontSize: 15, color: Colors.text, flex: 1 },
  cityOptionTextSelected: { color: Colors.primary, fontWeight: "600" },
  useLocationModalBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginBottom: 12,
  },
  useLocationModalText: {
    fontSize: 15,
    color: Colors.primary,
    fontWeight: "600",
  },
  citiesListContainer: { maxHeight: 200, marginBottom: 12 },
  radiusLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginTop: 16,
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  radiusOptions: { flexDirection: "row", gap: 8 },
  radiusChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  radiusChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  radiusChipText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  radiusChipTextActive: { color: Colors.white },
  useLocationBtn: {
    marginLeft: 6,
    padding: 6,
    borderRadius: 12,
    backgroundColor: "transparent",
  },
  useLocationClear: {
    marginLeft: 6,
    padding: 6,
    borderRadius: 12,
    backgroundColor: "transparent",
  },
});
