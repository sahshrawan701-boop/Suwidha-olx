import React, { useState, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, KeyboardAvoidingView, Platform, ActionSheetIOS,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import Colors from '@/constants/colors';
import { categories, cities } from '@/mocks/data';
import { useAuth } from '@/store/auth';
import { useUserListings } from '@/store/userListings';
import mockApiService from '@/services/mockApi';
import type { Listing } from '@/types';
import { useNavigation } from '@react-navigation/native';

const CATEGORY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Vehicles: 'car',
  Property: 'business',
  Phones: 'phone-portrait',
  Electronics: 'laptop',
  Furniture: 'cube',
  Fashion: 'bag',
  Jobs: 'briefcase',
  Services: 'build',
  Sports: 'trophy',
  Books: 'book',
};

interface CategoryFields {
  [key: string]: { label: string; placeholder: string; type: 'text' | 'number' | 'select'; options?: string[] }[];
}

const CATEGORY_FIELDS: CategoryFields = {
  Property: [
    { label: 'Property Type', placeholder: 'Select type', type: 'select', options: ['House', 'Land', 'Flat', 'Room', 'Office', 'Shop'] },
    { label: 'Area', placeholder: 'e.g. 1200 sq.ft', type: 'text' },
    { label: 'Bedrooms', placeholder: 'Number of bedrooms', type: 'select', options: ['1', '2', '3', '4', '5+'] },
    { label: 'Furnished', placeholder: 'Select', type: 'select', options: ['Furnished', 'Semi-Furnished', 'Unfurnished'] },
    { label: 'Ownership', placeholder: 'Select', type: 'select', options: ['Owner', 'Dealer', 'Builder'] },
  ],
  Phones: [
    { label: 'Brand', placeholder: 'e.g. Apple, Samsung', type: 'select', options: ['Apple', 'Samsung', 'OnePlus', 'Xiaomi', 'Vivo', 'Oppo', 'Other'] },
    { label: 'Model', placeholder: 'e.g. iPhone 15 Pro', type: 'text' },
    { label: 'Storage', placeholder: 'Select storage', type: 'select', options: ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB'] },
    { label: 'Condition', placeholder: 'Select condition', type: 'select', options: ['New', 'Like New', 'Good', 'Fair'] },
    { label: 'Warranty', placeholder: 'Select', type: 'select', options: ['Yes', 'No'] },
  ],
  Vehicles: [
    { label: 'Brand', placeholder: 'e.g. Honda, Toyota', type: 'text' },
    { label: 'Year', placeholder: 'e.g. 2020', type: 'number' },
    { label: 'KM Driven', placeholder: 'e.g. 25000', type: 'number' },
    { label: 'Fuel Type', placeholder: 'Select fuel', type: 'select', options: ['Petrol', 'Diesel', 'Electric', 'CNG', 'Hybrid'] },
  ],
  Electronics: [
    { label: 'Brand', placeholder: 'e.g. Sony, Samsung', type: 'text' },
    { label: 'Condition', placeholder: 'Select condition', type: 'select', options: ['New', 'Like New', 'Good', 'Fair'] },
    { label: 'Warranty', placeholder: 'Select', type: 'select', options: ['Yes', 'No'] },
  ],
  Furniture: [
    { label: 'Condition', placeholder: 'Select condition', type: 'select', options: ['New', 'Like New', 'Good', 'Fair'] },
    { label: 'Material', placeholder: 'e.g. Wood, Metal', type: 'text' },
  ],
  Fashion: [
    { label: 'Brand', placeholder: 'e.g. Nike, Adidas', type: 'text' },
    { label: 'Condition', placeholder: 'Select condition', type: 'select', options: ['New', 'Like New', 'Good', 'Fair'] },
  ],
};

export default function SellScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const navigation = useNavigation();
  const { isLoggedIn, selectedCity, user } = useAuth();
  const { saveListing } = useUserListings();
  const [step, setStep] = useState(0);
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [selectedSubcat, setSelectedSubcat] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [city, setCity] = useState(selectedCity);
  const [images, setImages] = useState<string[]>([]);
  const [categoryFields, setCategoryFields] = useState<Record<string, string>>({});
  const [expandedField, setExpandedField] = useState<string | null>(null);

  // Hide tab bar when screen is focused
  useFocusEffect(
    useCallback(() => {
      const parent = navigation.getParent();
      if (parent) {
        parent.setOptions({
          tabBarStyle: { display: 'none' }
        });
      }

      return () => {
        // Show tab bar when leaving screen
        if (parent) {
          parent.setOptions({
            tabBarStyle: {
              display: 'flex',
              backgroundColor: Colors.white,
              borderTopColor: Colors.borderLight,
              borderTopWidth: 1,
              height: 100,
              paddingTop: 5,
              paddingBottom: 5,
              ...Platform.select({
                ios: {
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: -2 },
                  shadowOpacity: 0.04,
                  shadowRadius: 8,
                },
                android: {
                  elevation: 8,
                },
              }),
            }
          });
        }
      };
    }, [navigation])
  );

  const currentCategory = useMemo(() => {
    return categories.find(c => c.name === selectedCat);
  }, [selectedCat]);

  const dynamicFields = useMemo(() => {
    if (!selectedCat) return [];
    return CATEGORY_FIELDS[selectedCat] || [];
  }, [selectedCat]);

  const canProceed = useMemo(() => {
    switch (step) {
      case 0: return !!selectedCat;
      case 1: return title.trim().length > 3 && price.trim().length > 0 && city.length > 0;
      case 2: return true;
      default: return false;
    }
  }, [step, selectedCat, title, price, city]);

  const handlePost = useCallback(async () => {
    if (!title.trim() || !price.trim() || !selectedCat) {
      Alert.alert('Missing Info', 'Please fill in all required fields.');
      return;
    }

    try {
      const adData = {
        title: title.trim(),
        description: description.trim() || 'Great condition, contact for more details.',
        price: parseInt(price.replace(/[^0-9]/g, ''), 10),
        category: selectedCat,
        subcategory: selectedSubcat || '',
        image: images.length > 0 ? images[0] : 'https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?w=400',
        city: city,
        attributes: {
          ...categoryFields,
          condition: categoryFields.condition || 'Good',
        },
      };

      const response = await mockApiService.createListing(adData);
      
      if (response.success) {
        Alert.alert('Listed!', 'Your ad has been submitted and will be visible after approval.', [
          {
            text: 'View Ads',
            onPress: () => {
              router.push('/(tabs)/(home)' as any);
              setStep(0);
              setSelectedCat(null);
              setSelectedSubcat(null);
              setTitle('');
              setDescription('');
              setPrice('');
              setImages([]);
              setCategoryFields({});
            },
          },
          {
            text: 'Post Another',
            onPress: () => {
              setStep(0);
              setSelectedCat(null);
              setSelectedSubcat(null);
              setTitle('');
              setDescription('');
              setPrice('');
              setImages([]);
              setCategoryFields({});
            },
          },
        ]);
      } else {
        throw new Error(response.message || 'Failed to create ad');
      }
    } catch (error) {
      Alert.alert('Error', (error as Error).message || 'Failed to create ad. Please try again.');
    }
  }, [title, description, price, selectedCat, selectedSubcat, city, images, categoryFields, router]);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please grant camera roll permissions to upload images.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const showImagePickerOptions = useCallback(() => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Take Photo', 'Choose Multiple Photos'],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) {
            handleTakePhoto();
          } else if (buttonIndex === 2) {
            handleChooseMultipleImages();
          }
        }
      );
    } else {
      Alert.alert(
        'Add Photos',
        'Choose an option',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Take Photo', onPress: handleTakePhoto },
          { text: 'Choose Multiple Photos', onPress: handleChooseMultipleImages },
        ]
      );
    }
  }, []);

  const handleTakePhoto = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newImages = result.assets.map(asset => asset.uri);
        setImages(prev => {
          const updated = [...prev, ...newImages];
          return updated.slice(0, 10); // Limit to 10 images
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const handleChooseMultipleImages = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsMultipleSelection: true,
        selectionLimit: 10 - images.length, // Allow up to remaining slots
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newImages = result.assets.map(asset => asset.uri);
        setImages(prev => {
          const updated = [...prev, ...newImages];
          return updated.slice(0, 10); // Ensure max 10 images
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select images. Please try again.');
    }
  };

  const handleImageLongPress = useCallback((index: number) => {
    Alert.alert(
      'Image Options',
      'What would you like to do with this image?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setImages(prev => prev.filter((_, i) => i !== index));
          },
        },
        {
          text: index === 0 ? 'Already Cover' : 'Make Cover',
          onPress: () => {
            if (index !== 0) {
              setImages(prev => {
                const newImages = [...prev];
                [newImages[0], newImages[index]] = [newImages[index], newImages[0]];
                return newImages;
              });
            }
          },
        },
      ]
    );
  }, []);

  const handleAddPhoto = useCallback(() => {
    if (images.length >= 10) {
      Alert.alert('Maximum Reached', 'You can add up to 10 images only.');
      return;
    }
    showImagePickerOptions();
  }, [images.length, showImagePickerOptions]);

  if (!isLoggedIn) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.loginPrompt}>
          <Text style={styles.loginTitle}>Login Required</Text>
          <Text style={styles.loginSubtitle}>Please login to post your ad</Text>
          <TouchableOpacity style={styles.loginButton} onPress={() => router.push('/login' as any)} activeOpacity={0.8}>
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const renderStep0 = () => (
    <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.stepTitle}>What are you selling?</Text>
      <Text style={styles.stepSubtitle}>Choose the right category for better reach</Text>

      <View style={styles.categoryGrid}>
        {categories.map(cat => {
          const IconComp = CATEGORY_ICONS[cat.name];
          const isSelected = selectedCat === cat.name;
          return (
            <TouchableOpacity
              key={cat.id}
              style={[styles.categoryCard, isSelected && styles.categoryCardSelected]}
              onPress={() => {
                setSelectedCat(cat.name);
                setSelectedSubcat(null);
                setCategoryFields({});
              }}
              activeOpacity={0.7}
            >
              <View style={[styles.catIconCircle, { backgroundColor: cat.bgColor }]}>
                {IconComp && <Ionicons name={IconComp} size={22} color={cat.color} />}
              </View>
              <Text style={[styles.catName, isSelected && styles.catNameSelected]}>{cat.name}</Text>
              <Text style={styles.catCount}>{cat.count} ads</Text>
              {isSelected && (
                <View style={styles.catCheck}>
                  <Ionicons name="checkmark" size={12} color={Colors.white} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {selectedCat && currentCategory?.subcategories && (
        <View style={styles.subcatSection}>
          <Text style={styles.subcatLabel}>Sub-category (optional)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subcatRow}>
            {currentCategory.subcategories.map(sub => (
              <TouchableOpacity
                key={sub}
                style={[styles.subcatChip, selectedSubcat === sub && styles.subcatChipActive]}
                onPress={() => setSelectedSubcat(selectedSubcat === sub ? null : sub)}
              >
                <Text style={[styles.subcatChipText, selectedSubcat === sub && styles.subcatChipTextActive]}>
                  {sub}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </ScrollView>
  );

  const renderStep1 = () => (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.stepHeader}>
          <Text style={styles.stepTitle}>Ad Details</Text>
          <Text style={styles.stepSubtitle}>Fill in the details for your {selectedCat?.toLowerCase()}</Text>
        </View>

        <View style={styles.modernFormCard}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Title *</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.modernInput}
                placeholder="What are you selling?"
                placeholderTextColor={Colors.textTertiary}
                value={title}
                onChangeText={setTitle}
                maxLength={70}
              />
              <Text style={styles.charCount}>{title.length}/70</Text>
            </View>
          </View>

          <View style={styles.modernDivider} />

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Price (₹) *</Text>
            <View style={styles.priceInputContainer}>
              <Text style={styles.currencySymbol}>₹</Text>
              <TextInput
                style={[styles.modernInput, styles.priceInput]}
                placeholder="Enter price"
                placeholderTextColor={Colors.textTertiary}
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.modernDivider} />

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Description</Text>
            <View style={styles.textAreaContainer}>
              <TextInput
                style={[styles.modernInput, styles.modernTextArea]}
                placeholder="Describe your item (condition, features, reason for selling)"
                placeholderTextColor={Colors.textTertiary}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={500}
              />
              <Text style={styles.charCount}>{description.length}/500</Text>
            </View>
          </View>

          <View style={styles.modernDivider} />

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>City *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.modernChipRow}>
              {cities.map(c => (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.modernChip, city === c.name && styles.modernChipSelected]}
                  onPress={() => setCity(c.name)}
                >
                  <Text style={[styles.modernChipText, city === c.name && styles.modernChipTextSelected]}>
                    {c.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {dynamicFields.length > 0 && (
            <>
              <View style={styles.modernDivider} />
              <View style={styles.dynamicFieldsHeader}>
                <Text style={styles.dynamicFieldsTitle}>{selectedCat} Details</Text>
                <View style={styles.dynamicFieldsIcon}>
                  <Ionicons name="chevron-down" size={16} color={Colors.primary} />
                </View>
              </View>
              {dynamicFields.map(field => (
                <View key={field.label} style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>{field.label}</Text>
                  {field.type === 'select' && field.options ? (
                    <View>
                      <TouchableOpacity
                        style={styles.modernSelectInput}
                        onPress={() => setExpandedField(expandedField === field.label ? null : field.label)}
                      >
                        <Text style={categoryFields[field.label] ? styles.selectText : styles.selectPlaceholder}>
                          {categoryFields[field.label] || field.placeholder}
                        </Text>
                        <Ionicons name="chevron-down" size={16} color={Colors.textTertiary} />
                      </TouchableOpacity>
                      {expandedField === field.label && (
                        <View style={styles.modernOptionsList}>
                          {field.options.map(opt => (
                            <TouchableOpacity
                              key={opt}
                              style={[styles.modernOptionItem, categoryFields[field.label] === opt && styles.modernOptionItemSelected]}
                              onPress={() => {
                                setCategoryFields(prev => ({ ...prev, [field.label]: opt }));
                                setExpandedField(null);
                              }}
                            >
                              <Text style={[styles.optionText, categoryFields[field.label] === opt && styles.optionTextSelected]}>
                                {opt}
                              </Text>
                              {categoryFields[field.label] === opt && (
                                <Ionicons name="checkmark" size={14} color={Colors.primary} />
                              )}
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                    </View>
                  ) : (
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={styles.modernInput}
                        placeholder={field.placeholder}
                        placeholderTextColor={Colors.textTertiary}
                        value={categoryFields[field.label] || ''}
                        onChangeText={text => setCategoryFields(prev => ({ ...prev, [field.label]: text }))}
                        keyboardType={field.type === 'number' ? 'numeric' : 'default'}
                      />
                    </View>
                  )}
                </View>
              ))}
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  const renderStep2 = () => (
    <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepTitle}>Add Photos</Text>
        <Text style={styles.stepSubtitle}>Upload up to 10 images. First image is the cover. Long press for options.</Text>
      </View>

      <View style={styles.modernPhotoGrid}>
        {images.map((uri, index) => (
          <View key={`img-${index}`} style={styles.modernPhotoItem}>
            <TouchableOpacity
              onPress={() => {}}
              onLongPress={() => handleImageLongPress(index)}
              delayLongPress={500}
              style={styles.modernPhotoTouchable}
              activeOpacity={1}
            >
              <Image source={{ uri }} style={styles.modernPhotoImage} contentFit="cover" />
              <View style={styles.photoOverlay} />
              {index === 0 && (
                <View style={styles.modernCoverLabel}>
                  <Text style={styles.coverLabelText}>COVER</Text>
                </View>
              )}
              <TouchableOpacity
                style={styles.modernRemovePhoto}
                onPress={() => setImages(images.filter((_, i) => i !== index))}
              >
                <Ionicons name="close" size={12} color={Colors.white} />
              </TouchableOpacity>
            </TouchableOpacity>
          </View>
        ))}
        {images.length < 10 && (
          <TouchableOpacity style={styles.modernAddPhoto} onPress={handleAddPhoto} activeOpacity={0.7}>
            <View style={styles.addPhotoIcon}>
              <Ionicons name="images" size={28} color={Colors.primary} />
            </View>
            <Text style={styles.modernAddPhotoText}>Add Photos</Text>
            <Text style={styles.photoCount}>{images.length}/10</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.modernPreviewCard}>
        <View style={styles.previewHeader}>
          <Text style={styles.modernPreviewTitle}>Preview</Text>
          <View style={styles.previewBadge}>
            <Text style={styles.previewBadgeText}>Live Preview</Text>
          </View>
        </View>
        <View style={styles.previewContent}>
          <View style={styles.previewRow}>
            <View style={styles.previewLeft}>
              <Text style={styles.previewLabel}>Category</Text>
              <Text style={styles.previewValue}>{selectedCat}{selectedSubcat ? ` > ${selectedSubcat}` : ''}</Text>
            </View>
            <View style={styles.previewRight}>
              <Text style={styles.previewLabel}>Price</Text>
              <Text style={styles.modernPreviewValueBold}>₹{price ? parseInt(price, 10).toLocaleString('en-IN') : '—'}</Text>
            </View>
          </View>
          <View style={styles.previewDivider} />
          <View style={styles.previewRow}>
            <View style={styles.previewLeft}>
              <Text style={styles.previewLabel}>Title</Text>
              <Text style={styles.previewValue} numberOfLines={1}>{title || '—'}</Text>
            </View>
            <View style={styles.previewRight}>
              <Text style={styles.previewLabel}>City</Text>
              <Text style={styles.previewValue}>{city}</Text>
            </View>
          </View>
          <View style={styles.previewDivider} />
          <View style={styles.previewRow}>
            <View style={styles.previewLeft}>
              <Text style={styles.previewLabel}>Photos</Text>
              <View style={styles.photoCountContainer}>
                <Ionicons name="images" size={14} color={Colors.primary} />
                <Text style={styles.photoCountText}>{images.length} added</Text>
              </View>
            </View>
            <View style={styles.previewRight}>
              <Text style={styles.previewLabel}>Status</Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>Ready to Post</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="close" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post Your Ad</Text>
        <View style={styles.stepIndicator}>
          {[0, 1, 2].map(i => (
            <View key={i} style={[styles.stepDot, step >= i && styles.stepDotActive, step === i && styles.stepDotCurrent]} />
          ))}
        </View>
      </View>

      <View style={styles.stepLabels}>
        <Text style={[styles.stepLabelText, step === 0 && styles.stepLabelActive]}>Category</Text>
        <Text style={[styles.stepLabelText, step === 1 && styles.stepLabelActive]}>Details</Text>
        <Text style={[styles.stepLabelText, step === 2 && styles.stepLabelActive]}>Photos</Text>
      </View>

      <View style={styles.flex}>
        {step === 0 && renderStep0()}
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
      </View>

      <View style={[styles.bottomBar]}>
        {step > 0 && (
          <TouchableOpacity style={styles.backBtn} onPress={() => setStep(s => s - 1)} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={18} color={Colors.text} />
            <Text style={styles.backBtnText}>Back</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.nextBtn, !canProceed && styles.nextBtnDisabled, step === 0 && { flex: 1 }]}
          onPress={() => {
            if (step < 2) setStep(s => s + 1);
            else handlePost();
          }}
          disabled={!canProceed}
          activeOpacity={0.8}
        >
          <Text style={styles.nextBtnText}>{step === 2 ? 'Post Ad' : 'Next'}</Text>
          {step < 2 && <Ionicons name="chevron-forward" size={18} color={Colors.white} />}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primaryDark,
  },
  flex: {
    flex: 1,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600' as const,
    color: Colors.background,
    flex: 1,
    textAlign: 'center',
    marginRight: 32, // Balance the back button
  },
  stepIndicator: {
    flexDirection: 'row',
    gap: 6,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  stepDotActive: {
    backgroundColor: Colors.primaryLight,
  },
  stepDotCurrent: {
    backgroundColor: Colors.background,
    width: 20,
    borderRadius: 4,
  },
  stepLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  stepLabelText: {
    fontSize: 12,
    color: Colors.textTertiary,
    fontWeight: '500' as const,
  },
  stepLabelActive: {
    color: Colors.primary,
    fontWeight: '700' as const,
  },
  stepContent: {
    flex: 1,
    padding: 16,
    backgroundColor: Colors.white,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  stepSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryCard: {
    width: '31%',
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    position: 'relative',
  },
  categoryCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  catIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  catName: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.text,
    textAlign: 'center',
  },
  catNameSelected: {
    color: Colors.primary,
  },
  catCount: {
    fontSize: 10,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  catCheck: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subcatSection: {
    marginTop: 20,
    marginBottom: 30,
  },
  subcatLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    marginBottom: 10,
  },
  subcatRow: {
    gap: 8,
  },
  subcatChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  subcatChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  subcatChipText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  subcatChipTextActive: {
    color: Colors.white,
    fontWeight: '600' as const,
  },
  formCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  inputGroup: {
    paddingVertical: 4,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 6,
  },
  input: {
    fontSize: 15,
    color: Colors.text,
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  textArea: {
    minHeight: 80,
  },
  charCount: {
    fontSize: 11,
    color: Colors.textTertiary,
    textAlign: 'right',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: 4,
  },
  chipRow: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  chipTextSelected: {
    color: Colors.white,
    fontWeight: '600' as const,
  },
  dynamicFieldsTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: Colors.primary,
    marginTop: 8,
    marginBottom: 12,
  },
  selectInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  selectText: {
    fontSize: 15,
    color: Colors.text,
  },
  selectPlaceholder: {
    fontSize: 15,
    color: Colors.textTertiary,
  },
  optionsList: {
    backgroundColor: Colors.background,
    borderRadius: 10,
    marginTop: 4,
    padding: 4,
  },
  optionItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  optionItemSelected: {
    backgroundColor: Colors.primaryLight,
  },
  optionText: {
    fontSize: 14,
    color: Colors.text,
  },
  optionTextSelected: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  photoItem: {
    width: 96,
    height: 96,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  photoTouchable: {
    width: '100%',
    height: '100%',
  },
  photoImage: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.borderLight,
  },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  coverLabel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.primary,
    paddingVertical: 2,
    alignItems: 'center',
  },
  coverLabelText: {
    fontSize: 8,
    fontWeight: '700' as const,
    color: Colors.white,
    letterSpacing: 0.5,
  },
  removePhoto: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addPhoto: {
    width: 96,
    height: 96,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
  },
  addPhotoText: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: '500' as const,
  },
  photoCount: {
    fontSize: 10,
    color: Colors.textTertiary,
  },
  previewCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 16,
    gap: 12,
  },
  previewTitle: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewLabel: {
    fontSize: 13,
    color: Colors.textTertiary,
  },
  previewValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500' as const,
    maxWidth: '80%',
    textAlign: 'left',
  },
  previewValueBold: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '800' as const,
  },
  bottomBar: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    paddingTop: 12,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  backBtnText: {
    fontSize: 15,
    color: Colors.text,
    fontWeight: '600' as const,
  },
  nextBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 14,
  },
  nextBtnDisabled: {
    opacity: 0.5,
  },
  nextBtnText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  loginPrompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loginTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 6,
  },
  loginSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  loginButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 14,
  },
  loginButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  // Modern styles for Step 1
  stepHeader: {
    marginBottom: 24,
  },
  modernFormCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  inputContainer: {
    position: 'relative',
  },
  modernInput: {
    fontSize: 16,
    color: Colors.text,
    paddingVertical: 16,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    borderRadius: 0,
  },
  modernDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: 16,
  },
  priceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  currencySymbol: {
    fontSize: 18,
    color: Colors.textSecondary,
    marginRight: 8,
    fontWeight: '600',
  },
  priceInput: {
    flex: 1,
  },
  textAreaContainer: {
    position: 'relative',
  },
  modernTextArea: {
    minHeight: 100,
    paddingTop: 12,
  },
  modernChipRow: {
    gap: 10,
    paddingVertical: 8,
  },
  modernChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modernChipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  modernChipText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  modernChipTextSelected: {
    color: Colors.white,
    fontWeight: '600',
  },
  dynamicFieldsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dynamicFieldsIcon: {
    padding: 4,
    backgroundColor: Colors.primaryLight,
    borderRadius: 8,
  },
  modernSelectInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  modernOptionsList: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    marginTop: 8,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  modernOptionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  modernOptionItemSelected: {
    backgroundColor: Colors.primaryLight,
  },
  // Modern styles for Step 2
  modernPhotoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  modernPhotoItem: {
    width: 102,
    height: 102,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  modernPhotoTouchable: {
    width: '100%',
    height: '100%',
  },
  modernPhotoImage: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.borderLight,
  },
  photoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderRadius: 16,
  },
  modernCoverLabel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.primary,
    paddingVertical: 4,
    alignItems: 'center',
  },
  modernRemovePhoto: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modernAddPhoto: {
    width: 104,
    height: 104,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primaryLight + '10',
  },
  addPhotoIcon: {
    marginBottom: 4,
  },
  modernAddPhotoText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
  modernPreviewCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modernPreviewTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  previewBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  previewBadgeText: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: '600',
  },
  previewContent: {
    gap: 12,
  },
  previewLeft: {
    flex: 1,
  },
  previewRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  previewDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: 8,
  },
  modernPreviewValueBold: {
    fontSize: 18,
    color: Colors.primary,
    fontWeight: '800',
  },
  photoCountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  photoCountText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  statusBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    color: Colors.white,
    fontWeight: '600',
  },
});
