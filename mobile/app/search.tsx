import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, ScrollView, Modal, Animated, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Colors from '@/constants/colors';
import { listings, categories, cities, RADIUS_OPTIONS, getDistanceKm } from '@/mocks/data';
import { ListingCard } from '@/components/ListingCard';
import { SearchToast } from '@/components/SearchToast';
import { useAuth } from '@/store/auth';
import type { Listing } from '@/types';

const recentSearches = ['iPhone 15', 'Honda City', '2BHK Apartment', 'MacBook Pro'];
const trendingSearches = ['Electric Scooter', 'PS5', 'Gold Ring', 'Office Chair'];

// ------------------------------------------------------------------
// ANIMATED SEARCH BAR (from home/index.tsx)
// ------------------------------------------------------------------
const PLACEHOLDER_WORDS = [
  "Cars",
  "Mobile Phones", 
  "Laptops",
  "Bikes",
  "Houses",
  "Furniture",
  "Electronics",
  "Jobs",
];

const CYCLE_DURATION = 1500;
const ANIM_DURATION = 350;

function AnimatedPlaceholder() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const animate = useCallback(() => {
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

      Animated.parallel([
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
      ]).start();
    });
  }, [translateY, opacity]);

  useEffect(() => {
    const interval = setInterval(animate, CYCLE_DURATION);
    return () => clearInterval(interval);
  }, [animate]);

  return (
    <View style={styles.placeholderContainer} pointerEvents="none">
      <Text style={styles.placeholderStatic}>Search </Text>
      <View style={styles.animatedWordWrapper}>
        <Animated.Text
          style={[
            styles.placeholderAnimated,
            {
              transform: [{ translateY }],
              opacity,
            },
          ]}
          numberOfLines={1}
        >
          {`"${PLACEHOLDER_WORDS[currentIndex]}"`}
        </Animated.Text>
      </View>
    </View>
  );
}

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onFilterPress?: () => void;
  showFilter?: boolean;
  editable?: boolean;
  onPress?: () => void;
  onSaveSearch?: () => void;
  onClearSearch?: () => void;
  isSaved?: boolean;
}

function SearchBar({
  value,
  onChangeText,
  onFilterPress,
  showFilter = true,
  editable = true,
  onPress,
  onSaveSearch,
  onClearSearch,
  isSaved,
}: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);
  const showAnimatedPlaceholder = !value && !isFocused;

  const handlePress = useCallback(() => {
    if (!editable && onPress) {
      onPress();
    }
  }, [editable, onPress]);

  const Container = editable ? View : TouchableOpacity;

  return (
    <Container style={styles.searchBarContainer} onPress={handlePress} activeOpacity={0.7}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.black} />
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={onChangeText}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={isFocused ? "Search for anything..." : ""}
            placeholderTextColor={Colors.textSecondary}
            editable={editable}
            pointerEvents={editable ? "auto" : "none"}
          />
          {showAnimatedPlaceholder && <AnimatedPlaceholder />}
        </View>
        {value.length > 0 && (
          <View style={styles.searchActions}>
            {onSaveSearch && (
              <TouchableOpacity onPress={onSaveSearch} style={styles.saveSearchBtn}>
                {isSaved ? (
                  <Ionicons name="bookmark" size={16} color={Colors.primary} />
                ) : (
                  <Ionicons name="bookmark-outline" size={16} color={Colors.textSecondary} />
                )}
              </TouchableOpacity>
            )}
            {onClearSearch && (
              <TouchableOpacity onPress={onClearSearch}>
                <Ionicons name="close" size={16} color={Colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        )}
        <View style={styles.micIcon}>
          <Ionicons name="mic" size={24} color={Colors.black} />
        </View>
      </View>
      {showFilter && onFilterPress && (
        <TouchableOpacity style={styles.searchFilterButton} onPress={onFilterPress}>
          <Ionicons name="options" size={20} color={Colors.primary} />
        </TouchableOpacity>
      )}
    </Container>
  );
}

const POSTED_WITHIN_OPTIONS = [
  { label: '24 hours', value: 1 },
  { label: '7 days', value: 7 },
  { label: '30 days', value: 30 },
];

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { selectedCity, selectedRadius, getCityLocation, setSelectedRadius, setSelectedCity, savedSearches, toggleSavedSearch } = useAuth();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'recent' | 'price_low' | 'price_high' | 'distance'>('recent');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [postedBy, setPostedBy] = useState<'all' | 'owner' | 'dealer'>('all');
  const [condition, setCondition] = useState<string | null>(null);
  const [postedWithin, setPostedWithin] = useState<number | null>(null);
  const [trustScoreMin, setTrustScoreMin] = useState<number | null>(null);
  const [showFilterModal, setShowFilterModal] = useState(false);

  // Toast state
  const [showToast, setShowToast] = useState(false);
  const [toastSearchQuery, setToastSearchQuery] = useState('');
  const [toastIsSaved, setToastIsSaved] = useState(false);

  const [tempCategory, setTempCategory] = useState<string | null>(null);
  const [tempSubcategory, setTempSubcategory] = useState<string | null>(null);
  const [tempSortBy, setTempSortBy] = useState<'recent' | 'price_low' | 'price_high' | 'distance'>('recent');
  const [tempVerifiedOnly, setTempVerifiedOnly] = useState(false);
  const [tempMinPrice, setTempMinPrice] = useState('');
  const [tempMaxPrice, setTempMaxPrice] = useState('');
  const [tempPostedBy, setTempPostedBy] = useState<'all' | 'owner' | 'dealer'>('all');
  const [tempCondition, setTempCondition] = useState<string | null>(null);
  const [tempPostedWithin, setTempPostedWithin] = useState<number | null>(null);
  const [tempTrustScoreMin, setTempTrustScoreMin] = useState<number | null>(null);
  const [tempRadius, setTempRadius] = useState(selectedRadius);
  const [tempCity, setTempCity] = useState(selectedCity);

  const cityLocation = getCityLocation();

  const openFilterModal = useCallback(() => {
    setTempCategory(selectedCategory);
    setTempSubcategory(selectedSubcategory);
    setTempSortBy(sortBy);
    setTempVerifiedOnly(verifiedOnly);
    setTempMinPrice(minPrice);
    setTempMaxPrice(maxPrice);
    setTempPostedBy(postedBy);
    setTempCondition(condition);
    setTempPostedWithin(postedWithin);
    setTempTrustScoreMin(trustScoreMin);
    setTempRadius(selectedRadius);
    setTempCity(selectedCity);
    setShowFilterModal(true);
  }, [selectedCategory, selectedSubcategory, sortBy, verifiedOnly, minPrice, maxPrice, postedBy, condition, postedWithin, trustScoreMin, selectedRadius, selectedCity]);

  const applyFilters = useCallback(() => {
    setSelectedCategory(tempCategory);
    setSelectedSubcategory(tempSubcategory);
    setSortBy(tempSortBy);
    setVerifiedOnly(tempVerifiedOnly);
    setMinPrice(tempMinPrice);
    setMaxPrice(tempMaxPrice);
    setPostedBy(tempPostedBy);
    setCondition(tempCondition);
    setPostedWithin(tempPostedWithin);
    setTrustScoreMin(tempTrustScoreMin);
    setSelectedRadius(tempRadius);
    setSelectedCity(tempCity);
    setShowFilterModal(false);
  }, [tempCategory, tempSubcategory, tempSortBy, tempVerifiedOnly, tempMinPrice, tempMaxPrice, tempPostedBy, tempCondition, tempPostedWithin, tempTrustScoreMin, tempRadius, tempCity, setSelectedRadius, setSelectedCity]);

  const resetTempFilters = useCallback(() => {
    setTempCategory(null);
    setTempSubcategory(null);
    setTempSortBy('recent');
    setTempVerifiedOnly(false);
    setTempMinPrice('');
    setTempMaxPrice('');
    setTempPostedBy('all');
    setTempCondition(null);
    setTempPostedWithin(null);
    setTempTrustScoreMin(null);
  }, []);

  const appliedChips = useMemo(() => {
    const chips: { key: string; label: string }[] = [];
    if (selectedCategory) chips.push({ key: 'category', label: selectedCategory });
    if (selectedSubcategory) chips.push({ key: 'subcategory', label: selectedSubcategory });
    if (sortBy !== 'recent') {
      const labels: Record<string, string> = { price_low: 'Price: Low', price_high: 'Price: High', distance: 'Nearest' };
      chips.push({ key: 'sortBy', label: labels[sortBy] ?? sortBy });
    }
    if (verifiedOnly) chips.push({ key: 'verified', label: 'Verified' });
    if (postedBy !== 'all') chips.push({ key: 'postedBy', label: postedBy === 'owner' ? 'Owner' : 'Dealer' });
    if (minPrice) chips.push({ key: 'minPrice', label: `Min ₹${minPrice}` });
    if (maxPrice) chips.push({ key: 'maxPrice', label: `Max ₹${maxPrice}` });
    if (condition) chips.push({ key: 'condition', label: condition });
    if (postedWithin) chips.push({ key: 'postedWithin', label: `Last ${postedWithin}d` });
    if (trustScoreMin) chips.push({ key: 'trustScore', label: `Trust ${trustScoreMin}+` });
    return chips;
  }, [selectedCategory, selectedSubcategory, sortBy, verifiedOnly, postedBy, minPrice, maxPrice, condition, postedWithin, trustScoreMin]);

  const removeChip = useCallback((key: string) => {
    if (key === 'category') { setSelectedCategory(null); setSelectedSubcategory(null); }
    else if (key === 'subcategory') setSelectedSubcategory(null);
    else if (key === 'sortBy') setSortBy('recent');
    else if (key === 'verified') setVerifiedOnly(false);
    else if (key === 'postedBy') setPostedBy('all');
    else if (key === 'minPrice') setMinPrice('');
    else if (key === 'maxPrice') setMaxPrice('');
    else if (key === 'condition') setCondition(null);
    else if (key === 'postedWithin') setPostedWithin(null);
    else if (key === 'trustScore') setTrustScoreMin(null);
  }, []);

  const results = useMemo(() => {
    let filtered = listings.map(l => {
      let distance: number | null = null;
      if (l.location) {
        distance = getDistanceKm(cityLocation.lat, cityLocation.lng, l.location.lat, l.location.lng);
      }
      return { ...l, distance };
    });

    if (query.trim()) {
      const q = query.toLowerCase();
      filtered = filtered.filter(l =>
        l.title.toLowerCase().includes(q) || l.category.toLowerCase().includes(q) || l.description.toLowerCase().includes(q)
      );
    }
    if (selectedCategory) {
      filtered = filtered.filter(l => l.category === selectedCategory);
    }
    if (selectedSubcategory) {
      filtered = filtered.filter(l => l.subcategory === selectedSubcategory);
    }
    if (verifiedOnly) {
      filtered = filtered.filter(l => l.seller.isVerified);
    }
    if (postedBy === 'dealer') {
      filtered = filtered.filter(l => l.seller.isDealer);
    } else if (postedBy === 'owner') {
      filtered = filtered.filter(l => !l.seller.isDealer);
    }
    if (minPrice) {
      filtered = filtered.filter(l => l.price >= parseInt(minPrice, 10));
    }
    if (maxPrice) {
      filtered = filtered.filter(l => l.price <= parseInt(maxPrice, 10));
    }
    if (condition) {
      filtered = filtered.filter(l => l.attributes?.condition === condition);
    }
    if (trustScoreMin) {
      filtered = filtered.filter(l => l.seller.trustScore >= trustScoreMin);
    }

    filtered = filtered.filter(l => {
      if (l.distance !== null && l.distance <= selectedRadius) return true;
      if (l.city === selectedCity) return true;
      return false;
    });

    if (sortBy === 'price_low') {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_high') {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'distance') {
      filtered = [...filtered].sort(
        (a, b) => (a.distance ?? 999) - (b.distance ?? 999)
      );
    }
    return filtered;
  }, [query, selectedCategory, selectedSubcategory, sortBy, verifiedOnly, postedBy, minPrice, maxPrice, condition, trustScoreMin, cityLocation, selectedCity, selectedRadius]);

  const isSearching = query.trim().length > 0 || selectedCategory !== null;

  const handleSaveSearch = useCallback((searchQuery: string) => {
    if (!searchQuery.trim()) return;
    
    const isAlreadySaved = savedSearches.includes(searchQuery);
    
    // Set toast state
    setToastSearchQuery(searchQuery);
    setToastIsSaved(!isAlreadySaved);
    setShowToast(true);
    
    if (!isAlreadySaved) {
      toggleSavedSearch(searchQuery);
    }
  }, [savedSearches, toggleSavedSearch]);

  const renderItem = useCallback(({ item }: { item: Listing & { distance: number | null } }) => {
    return <ListingCard listing={item} distance={item.distance} />;
  }, []);

  const currentCatSubs = useMemo(() => {
    if (!tempCategory) return [];
    const cat = categories.find(c => c.name === tempCategory);
    return cat?.subcategories ?? [];
  }, [tempCategory]);

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Search</Text>
      </View>
      <View style={styles.headerArea}>
        <View style={styles.searchRow}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            onFilterPress={openFilterModal}
            showFilter={true}
            onSaveSearch={() => handleSaveSearch(query)}
            onClearSearch={() => setQuery('')}
            isSaved={savedSearches.includes(query)}
          />
        </View>

        <View style={styles.locationRow}>
          <Ionicons name="navigate" size={12} color={Colors.primary} />
          <Text style={styles.locationText}>{selectedCity} · {selectedRadius} km</Text>
        </View>

        {appliedChips.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.appliedChipsRow}>
            {appliedChips.map(chip => (
              <View key={chip.key} style={styles.appliedChip}>
                <Text style={styles.appliedChipLabel}>{chip.label}</Text>
                <TouchableOpacity onPress={() => removeChip(chip.key)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Ionicons name="close" size={18} color={Colors.text} />
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity
              style={styles.clearAllBtn}
              onPress={() => {
                setSelectedCategory(null);
                setSelectedSubcategory(null);
                setSortBy('recent');
                setVerifiedOnly(false);
                setMinPrice('');
                setMaxPrice('');
                setPostedBy('all');
                setCondition(null);
                setPostedWithin(null);
                setTrustScoreMin(null);
              }}
            >
              <Text style={styles.clearAllBtnText}>Clear All</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </View>
      {!isSearching ? (
        <ScrollView style={styles.suggestionsContainer} showsVerticalScrollIndicator={false}>
          {savedSearches.length > 0 && (
            <View style={styles.suggestSection}>
              <View style={styles.suggestHeader}>
                <Ionicons name="bookmark" size={16} color={Colors.primary} />
                <Text style={styles.suggestTitle}>Saved Searches</Text>
              </View>
              {savedSearches.map((s, i) => (
                <TouchableOpacity key={`saved-${i}`} style={styles.suggestItem} onPress={() => setQuery(s)}>
                  <Ionicons name="bookmark" size={14} color={Colors.primary} />
                  <Text style={styles.suggestText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          <View style={styles.suggestSection}>
            <View style={styles.suggestHeader}>
              <Ionicons name="time" size={16} color={Colors.textSecondary} />
              <Text style={styles.suggestTitle}>Recent Searches</Text>
            </View>
            {recentSearches.map((s, i) => (
              <TouchableOpacity key={`recent-${i}`} style={styles.suggestItem} onPress={() => setQuery(s)}>
                <Ionicons name="time" size={14} color={Colors.textSecondary} />
                <Text style={styles.suggestText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.suggestSection}>
            <View style={styles.suggestHeader}>
              <Ionicons name="trending-up" size={16} color={Colors.textSecondary} />
              <Text style={styles.suggestTitle}>Trending</Text>
            </View>
            {trendingSearches.map((s, i) => (
              <TouchableOpacity key={`trend-${i}`} style={styles.suggestItem} onPress={() => setQuery(s)}>
                <Ionicons name="trending-up" size={14} color={Colors.textSecondary} />
                <Text style={styles.suggestText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={results}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={styles.resultCount}>{results.length} results in {selectedCity}</Text>
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search" size={48} color={Colors.textTertiary} />
              <Text style={styles.emptyTitle}>No results found</Text>
              <Text style={styles.emptySubtitle}>Try a different search term or adjust filters</Text>
            </View>
          }
        />
      )}
      <Modal visible={showFilterModal} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowFilterModal(false)} activeOpacity={1}>
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Advanced Filters</Text>
              <TouchableOpacity onPress={resetTempFilters}>
                <Text style={styles.resetText}>Reset All</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.filterScrollView}>
              <Text style={styles.filterLabel}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.chipRow}>
                  {categories.map(cat => (
                    <TouchableOpacity
                      key={cat.id}
                      style={[styles.chip, tempCategory === cat.name && styles.chipActive]}
                      onPress={() => {
                        setTempCategory(tempCategory === cat.name ? null : cat.name);
                        setTempSubcategory(null);
                      }}
                    >
                      <Text style={[styles.chipText, tempCategory === cat.name && styles.chipTextActive]}>
                        {cat.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              {currentCatSubs.length > 0 && (
                <>
                  <Text style={styles.filterLabel}>Subcategory</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.chipRow}>
                      {currentCatSubs.map(sub => (
                        <TouchableOpacity
                          key={sub}
                          style={[styles.chip, tempSubcategory === sub && styles.chipActive]}
                          onPress={() => setTempSubcategory(tempSubcategory === sub ? null : sub)}
                        >
                          <Text style={[styles.chipText, tempSubcategory === sub && styles.chipTextActive]}>
                            {sub}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </>
              )}

              <Text style={styles.filterLabel}>Sort By</Text>
              <View style={styles.chipRow}>
                {([
                  { key: 'recent' as const, label: 'Newest' },
                  { key: 'price_low' as const, label: 'Price: Low' },
                  { key: 'price_high' as const, label: 'Price: High' },
                  { key: 'distance' as const, label: 'Distance' },
                ]).map(s => (
                  <TouchableOpacity
                    key={s.key}
                    style={[styles.chip, tempSortBy === s.key && styles.chipActive]}
                    onPress={() => setTempSortBy(s.key)}
                  >
                    <Text style={[styles.chipText, tempSortBy === s.key && styles.chipTextActive]}>
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.filterLabel}>Price Range</Text>
              <View style={styles.priceRow}>
                <TextInput
                  style={styles.priceInput}
                  placeholder="Min"
                  placeholderTextColor={Colors.textTertiary}
                  value={tempMinPrice}
                  onChangeText={setTempMinPrice}
                  keyboardType="numeric"
                />
                <Text style={styles.priceDash}>—</Text>
                <TextInput
                  style={styles.priceInput}
                  placeholder="Max"
                  placeholderTextColor={Colors.textTertiary}
                  value={tempMaxPrice}
                  onChangeText={setTempMaxPrice}
                  keyboardType="numeric"
                />
              </View>

              <Text style={styles.filterLabel}>Location</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.chipRow}>
                  {cities.map(c => (
                    <TouchableOpacity
                      key={c.id}
                      style={[styles.chip, tempCity === c.name && styles.chipActive]}
                      onPress={() => setTempCity(c.name)}
                    >
                      <Text style={[styles.chipText, tempCity === c.name && styles.chipTextActive]}>
                        {c.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <Text style={styles.filterLabel}>Radius</Text>
              <View style={styles.chipRow}>
                {RADIUS_OPTIONS.map(r => (
                  <TouchableOpacity
                    key={r}
                    style={[styles.chip, tempRadius === r && styles.chipActive]}
                    onPress={() => setTempRadius(r)}
                  >
                    <Text style={[styles.chipText, tempRadius === r && styles.chipTextActive]}>
                      {r} km
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.filterLabel}>Condition</Text>
              <View style={styles.chipRow}>
                {['New', 'Like New', 'Good', 'Fair'].map(c => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.chip, tempCondition === c && styles.chipActive]}
                    onPress={() => setTempCondition(tempCondition === c ? null : c)}
                  >
                    <Text style={[styles.chipText, tempCondition === c && styles.chipTextActive]}>
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.filterLabel}>Posted By</Text>
              <View style={styles.chipRow}>
                {(['all', 'owner', 'dealer'] as const).map(p => (
                  <TouchableOpacity
                    key={p}
                    style={[styles.chip, tempPostedBy === p && styles.chipActive]}
                    onPress={() => setTempPostedBy(p)}
                  >
                    <Text style={[styles.chipText, tempPostedBy === p && styles.chipTextActive]}>
                      {p === 'all' ? 'All' : p === 'owner' ? 'Owner' : 'Dealer'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={styles.toggleRow}
                onPress={() => setTempVerifiedOnly(!tempVerifiedOnly)}
              >
                <Text style={styles.toggleLabel}>Verified sellers only</Text>
                <View style={[styles.toggle, tempVerifiedOnly && styles.toggleActive]}>
                  <View style={[styles.toggleKnob, tempVerifiedOnly && styles.toggleKnobActive]} />
                </View>
              </TouchableOpacity>

              <Text style={styles.filterLabel}>Posted Within</Text>
              <View style={styles.chipRow}>
                {POSTED_WITHIN_OPTIONS.map(opt => (
                  <TouchableOpacity
                    key={opt.value}
                    style={[styles.chip, tempPostedWithin === opt.value && styles.chipActive]}
                    onPress={() => setTempPostedWithin(tempPostedWithin === opt.value ? null : opt.value)}
                  >
                    <Text style={[styles.chipText, tempPostedWithin === opt.value && styles.chipTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.filterLabel}>Min Trust Score</Text>
              <View style={styles.chipRow}>
                {[50, 70, 80, 90].map(score => (
                  <TouchableOpacity
                    key={score}
                    style={[styles.chip, tempTrustScoreMin === score && styles.chipActive]}
                    onPress={() => setTempTrustScoreMin(tempTrustScoreMin === score ? null : score)}
                  >
                    <Text style={[styles.chipText, tempTrustScoreMin === score && styles.chipTextActive]}>
                      {score}+
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <TouchableOpacity style={styles.applyBtn} onPress={applyFilters}>
              <Text style={styles.applyBtnText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
      
      <SearchToast
        visible={showToast}
        isSaved={toastIsSaved}
        searchQuery={toastSearchQuery}
        onHide={() => setShowToast(false)}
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 4,
    zIndex: 10,
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600' as const,
    color: Colors.background,
    letterSpacing: -0.5,
  },
  headerArea: {
    backgroundColor: '#f9faf9',
    paddingBottom: 8,
    paddingTop: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
  },
  searchBarContainer: {
    flex: 1,
    flexDirection: "row",
    gap: 12,
    marginBottom: 4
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
  inputWrapper: {
    flex: 1,
    justifyContent: "center",
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    padding: 0,
  },
  placeholderContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
  },
  placeholderStatic: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  animatedWordWrapper: {
    height: 20,
    overflow: "hidden",
    justifyContent: "center",
  },
  placeholderAnimated: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  searchFilterButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  saveSearchBtn: {
    padding: 2,
  },
  filterIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: Colors.primary,
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBadgeText: {
    fontSize: 9,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  locationText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '500' as const,
  },
  appliedChipsRow: {
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 8,
  },
  appliedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  appliedChipLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  clearAllBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.dangerBg,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  clearAllBtnText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.danger,
  },
  resultCount: {
    fontSize: 13,
    color: Colors.textTertiary,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  suggestionsContainer: {
    flex: 1,
    padding: 16,
    backgroundColor: Colors.background,
  },
  suggestSection: {
    marginBottom: 24,
  },
  suggestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  suggestTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  suggestItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  suggestText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  listContent: {
    paddingHorizontal: 8,
    paddingTop: 4,
    paddingBottom: 45,
    flexGrow: 1,
    backgroundColor: Colors.background,
    
  },
  emptyContainer: {
    padding: 60,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: Colors.text,
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '88%',
  },
  modalHandle: {
    width: 36,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  resetText: {
    fontSize: 14,
    color: Colors.danger,
    fontWeight: '600' as const,
  },
  filterScrollView: {
    maxHeight: 480,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    marginTop: 16,
    marginBottom: 10,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  chipTextActive: {
    color: Colors.white,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  priceInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  priceDash: {
    color: Colors.textTertiary,
    fontSize: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  toggleLabel: {
    fontSize: 15,
    color: Colors.text,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.border,
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: Colors.primary,
  },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.white,
  },
  toggleKnobActive: {
    alignSelf: 'flex-end' as const,
  },
  applyBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  applyBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  micIcon: {
    width: 30,
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: 1.5,
    borderLeftColor: Colors.border,
    paddingLeft: 8,
  },
});
