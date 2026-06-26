import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";
import Colors from "@/constants/colors";
import type { Category } from "@/types";

const BRAND_ICONS: Record<string, any> = {
  "Maruti Suzuki": require("@/assets/images/maruti-suzuki.png"),
  "Hyundai": require("@/assets/images/hyundai.png"),
  "Mahindra": require("@/assets/images/mahindra.png"),
  "Tata": require("@/assets/images/car.png"),
  "Honda": require("@/assets/images/car.png"),
  "Toyota": require("@/assets/images/car.png"),
  "Ford": require("@/assets/images/car.png"),
  "Volkswagen": require("@/assets/images/car.png"),
  "Other": require("@/assets/images/car.png"),
};

export default function CategoriesPage() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const selectedCategory = params.selectedCategory as string | null;
  const scaleAnim = new Animated.Value(1);

  useEffect(() => {
    // Load categories data
    const loadCategories = async () => {
      try {
        const mod = await import("@/mocks/data");
        const dynamicCategories = (mod as any).calculateCategoryCounts
          ? (mod as any).calculateCategoryCounts((mod as any).listings ?? [])
          : ((mod as any).categories ?? []);
        setCategories(dynamicCategories);
        
        // Set initial active category
        if (dynamicCategories.length > 0) {
          const initialCategory = selectedCategory || dynamicCategories[0].name;
          setActiveCategory(initialCategory);
        }
      } catch (error) {
        console.error("Error loading categories:", error);
      }
    };
    
    loadCategories();
  }, [selectedCategory]);

  const activeCat = categories.find((c) => c.name === activeCategory);

  const handleCategoryPress = (catName: string) => {
    setActiveCategory(catName);
    const cat = categories.find((c) => c.name === catName);
    if (cat && (!cat.subcategories || cat.subcategories.length === 0)) {
      // Navigate back to home with selected category
      router.push({
        pathname: "/(tabs)/(home)",
        params: {
          selectedCategory: catName,
          selectedSubcategory: null,
        },
      });
    }
  };

  const handleSubcategoryPress = (subName: string) => {
    if (activeCategory) {
      // Navigate back to home with selected subcategory
      router.push({
        pathname: "/(tabs)/(home)",
        params: {
          selectedCategory: activeCategory,
          selectedSubcategory: subName,
        },
      });
    }
  };

  const handleViewAll = () => {
    if (activeCategory) {
      router.push({
        pathname: "/(tabs)/(home)",
        params: {
          selectedCategory: activeCategory,
          selectedSubcategory: null,
        },
      });
    }
  };

  const renderSidebarItem = (cat: Category, idx: number) => {
    const isActive = cat.name === activeCategory;
    const activeIndex = categories.findIndex((c) => c.name === activeCategory);
    const isAboveNeighbor = idx === activeIndex - 1;
    const isBelowNeighbor = idx === activeIndex + 1;

    return (
      <TouchableOpacity
        key={cat.id}
        style={[
          styles.sidebarItem
        ]}
        onPress={() => handleCategoryPress(cat.name)}
        activeOpacity={0.7}
      >
        <View style={[styles.itemSidebar, isActive && styles.sidebarActive]}>
          {isActive && <View style={styles.activeIndicator} />}
          <View style={[styles.sidebarIcon]}>
            <Image
              source={
                cat.name === "Phones"
                  ? require("@/assets/images/phones.png")
                  : cat.name === "Property"
                    ? require("@/assets/images/building.png")
                    : cat.name === "Electronics"
                      ? require("@/assets/images/electronics.png")
                      : cat.name === "Bikes"
                        ? require("@/assets/images/bikes.png")
                        : cat.name === "Cars"
                          ? require("@/assets/images/car.png")
                          : require("@/assets/images/car.png")
              }
              style={styles.sidebarIconImage}
              resizeMode="contain"
            />
          </View>
          <Text style={[styles.sidebarText, isActive && styles.sidebarTextActive]}>{cat.name}</Text>
          {!isActive && !isAboveNeighbor && <View style={styles.bottomBorder} />}
        </View>
      </TouchableOpacity>
    );
  };

  const renderSubCategoryItem = (sub: string) => {
    return (
      <TouchableOpacity
        key={sub}
        style={styles.subCard}
        onPress={() => handleSubcategoryPress(sub)}
        activeOpacity={0.7}
      >
        <View style={styles.subCardImageContainer}>
          <Image
            source={BRAND_ICONS[sub] || require("@/assets/images/car.png")}
            style={styles.subCardImage}
          />
        </View>
        <Text style={styles.subCardText}>{sub}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Header */}
      <View style={styles.headerWithBack}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Categories</Text>
      </View>

      {/* Categories Content */}
      <View style={styles.categoriesContainer}>
        <ScrollView
          style={styles.leftSidebar}
          showsVerticalScrollIndicator={false}
        >
          {categories.map((cat, idx) => renderSidebarItem(cat, idx))}
        </ScrollView>
        <ScrollView style={styles.rightContent}>
          {activeCat &&
          activeCat.subcategories &&
          activeCat.subcategories.length > 0 ? (
            <>
              <Text style={styles.subSectionTitle}>{activeCat.name}</Text>
              <View style={styles.subGrid}>
                {activeCat.subcategories.map(renderSubCategoryItem)}
              </View>
              <TouchableOpacity
                style={styles.viewAll}
                onPress={handleViewAll}
              >
                <Text style={styles.viewAllText}>
                  View All {activeCat.name} →
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.noSubContainer}>
              <Text style={styles.noSubText}>No subcategories</Text>
              {activeCategory && (
                <TouchableOpacity
                  style={styles.selectCatBtn}
                  onPress={handleViewAll}
                >
                  <Text style={styles.selectCatBtnText}>
                    Browse all {activeCategory}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </ScrollView>
      </View>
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
    paddingVertical: 14,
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
  categoriesContainer: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: Colors.white,
  },
  leftSidebar: {
    width: "25%",
    backgroundColor: "#f8fafc",
  },
  sidebarItem: {
    backgroundColor: "#f8fafc",
    alignItems: "center",
  },
  itemSidebar: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 12,
    position: 'relative'
  },
  sidebarActive: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  activeIndicator: {
    position: "absolute",
    left: 0,
    top: 12,
    bottom: 12,
    width: 4,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  sidebarIcon: {
    width: "100%",
    height: 54,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  sidebarIconImage: {
    width: 64,
    height: 64,
    opacity: 0.9,
  },
  sidebarText: {
    fontSize: 11,
    textAlign: "center",
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  sidebarTextActive: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  rightContent: {
    width: "75%",
    paddingHorizontal: 16,
    backgroundColor: "#ffffff",
  },
  subSectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginVertical: 16,
    color: Colors.text,
    letterSpacing: -0.3,
  },
  subGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -4,
  },
  subCard: {
    width: "30%",
    margin: "1.5%",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#f8fafc",
  },
  subCardImageContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  subCardImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  subCardText: {
    fontSize: 11,
    textAlign: "center",
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  viewAll: {
    alignItems: "center",
    marginVertical: 24,
    paddingVertical: 12,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    marginHorizontal: 20,
  },
  viewAllText: {
    color: Colors.primary,
    fontWeight: "600",
    fontSize: 14,
  },
  noSubContainer: {
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  noSubText: {
    fontSize: 15,
    color: Colors.textTertiary,
    marginBottom: 16,
    fontWeight: '500' as const,
  },
  selectCatBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  selectCatBtnText: {
    color: Colors.white,
    fontWeight: "600",
    fontSize: 14,
  },
  bottomBorder: {
    width: "60%",
    height: 1,
    backgroundColor: "#e9edf2",
    marginTop: 8,
  },
});