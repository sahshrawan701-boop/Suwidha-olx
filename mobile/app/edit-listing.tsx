import React, { useState, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, KeyboardAvoidingView, Platform, ActionSheetIOS,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';
import { listings, cities } from '@/mocks/data';

interface CategoryFields {
  [key: string]: { label: string; placeholder: string; type: 'text' | 'number' | 'select'; options?: string[] }[];
}

const CATEGORY_FIELDS: CategoryFields = {
  Property: [
    { label: 'Property Type', placeholder: 'Select type', type: 'select', options: ['House', 'Land', 'Flat', 'Room', 'Office', 'Shop'] },
    { label: 'Area', placeholder: 'e.g. 1200 sq.ft', type: 'text' },
    { label: 'Bedrooms', placeholder: 'Number of bedrooms', type: 'select', options: ['1', '2', '3', '4', '5+'] },
    { label: 'Furnished', placeholder: 'Select', type: 'select', options: ['Furnished', 'Semi-Furnished', 'Unfurnished'] },
  ],
  Phones: [
    { label: 'Brand', placeholder: 'e.g. Apple, Samsung', type: 'text' },
    { label: 'Model', placeholder: 'e.g. iPhone 15 Pro', type: 'text' },
    { label: 'Storage', placeholder: 'Select storage', type: 'select', options: ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB'] },
    { label: 'Condition', placeholder: 'Select condition', type: 'select', options: ['New', 'Like New', 'Good', 'Fair'] },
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
  ],
  Furniture: [
    { label: 'Condition', placeholder: 'Select condition', type: 'select', options: ['New', 'Like New', 'Good', 'Fair'] },
  ],
  Fashion: [
    { label: 'Brand', placeholder: 'e.g. Nike, Adidas', type: 'text' },
    { label: 'Condition', placeholder: 'Select condition', type: 'select', options: ['New', 'Like New', 'Good', 'Fair'] },
  ],
};

export default function EditListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const listing = listings.find(l => l.id === id);

  const [title, setTitle] = useState(listing?.title ?? '');
  const [description, setDescription] = useState(listing?.description ?? '');
  const [price, setPrice] = useState(listing?.price?.toString() ?? '');
  const [city, setCity] = useState(listing?.city ?? '');
  const [images, setImages] = useState<string[]>(listing?.images ?? []);
  const [categoryFields, setCategoryFields] = useState<Record<string, string>>(() => {
    const fields: Record<string, string> = {};
    if (listing?.attributes) {
      Object.entries(listing.attributes).forEach(([key, value]) => {
        fields[key] = String(value);
      });
    }
    return fields;
  });
  const [expandedField, setExpandedField] = useState<string | null>(null);

  const dynamicFields = useMemo(() => {
    if (!listing?.category) return [];
    return CATEGORY_FIELDS[listing.category] || [];
  }, [listing?.category]);

  const handleSave = useCallback(() => {
    if (!title.trim() || !price.trim()) {
      Alert.alert('Missing Info', 'Title and Price are required.');
      return;
    }
    Alert.alert('Saved!', 'Your listing has been updated successfully.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  }, [title, price, router]);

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

  const handleTakePhoto = useCallback(async () => {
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
          return updated.slice(0, 10);
        });
      }
    } catch {
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  }, []);

  const handleChooseMultipleImages = useCallback(async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsMultipleSelection: true,
        selectionLimit: 10 - images.length,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newImages = result.assets.map(asset => asset.uri);
        setImages(prev => {
          const updated = [...prev, ...newImages];
          return updated.slice(0, 10);
        });
      }
    } catch {
      Alert.alert('Error', 'Failed to select images. Please try again.');
    }
  }, [images.length]);

  const showImagePickerOptions = useCallback(() => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Take Photo', 'Choose Multiple Photos'],
          cancelButtonIndex: 0,
          userInterfaceStyle: 'light',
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
  }, [handleTakePhoto, handleChooseMultipleImages]);

  const handleAddPhoto = useCallback(() => {
    if (images.length >= 10) {
      Alert.alert('Maximum Reached', 'You can add up to 10 images only.');
      return;
    }
    showImagePickerOptions();
  }, [images.length, showImagePickerOptions]);

  if (!listing) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.background} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Listing</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.notFound}>
          <Ionicons name="alert-circle-outline" size={48} color={Colors.textTertiary} />
          <Text style={styles.notFoundText}>Listing not found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.background} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Listing</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* Category Pill */}
          <View style={styles.categoryPill}>
            <Ionicons name="pricetag-outline" size={16} color={Colors.primary} />
            <Text style={styles.categoryPillText}>
              {listing.category}{listing.subcategory ? ` • ${listing.subcategory}` : ''}
            </Text>
          </View>

          {/* Photos Section */}
          <View style={styles.photoSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Photos</Text>
              <Text style={styles.photoCount}>{images.length}/10</Text>
            </View>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photoScroll}
            >
              {images.map((uri, index) => (
                <View key={`img-${index}`} style={styles.photoItem}>
                  <Image
                    source={uri}
                    style={styles.photoImage}
                    contentFit="cover"
                    transition={200}
                  />
                  {index === 0 && (
                    <View style={styles.coverBadge}>
                      <Text style={styles.coverText}>COVER</Text>
                    </View>
                  )}
                  <TouchableOpacity
                    style={styles.removePhoto}
                    onPress={() => setImages(images.filter((_, i) => i !== index))}
                  >
                    <Ionicons name="close" size={12} color="#FFF" />
                  </TouchableOpacity>
                </View>
              ))}
              
              {images.length < 10 && (
                <TouchableOpacity style={styles.addPhotoCard} onPress={handleAddPhoto} activeOpacity={0.7}>
                  <View style={styles.addPhotoIcon}>
                    <Ionicons name="camera-outline" size={24} color={Colors.primary} />
                  </View>
                  <Text style={styles.addPhotoText}>Add Photo</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          </View>

          {/* Main Form Card */}
          <View style={styles.formCard}>
            {/* Title Input */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>Title <Text style={styles.required}>*</Text></Text>
              <View style={styles.inputContainer}>
                <Ionicons name="create-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="What are you selling?"
                  placeholderTextColor={Colors.textTertiary}
                  value={title}
                  onChangeText={setTitle}
                  maxLength={70}
                />
              </View>
              <Text style={styles.charCount}>{title.length}/70</Text>
            </View>

            {/* Price Input */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>Price <Text style={styles.required}>*</Text></Text>
              <View style={styles.inputContainer}>
                <Ionicons name="cash-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter price"
                  placeholderTextColor={Colors.textTertiary}
                  value={price}
                  onChangeText={setPrice}
                  keyboardType="numeric"
                />
                <Text style={styles.currencySymbol}>₹</Text>
              </View>
            </View>

            {/* Description Input */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>Description</Text>
              <View style={[styles.inputContainer, styles.textAreaContainer]}>
                <Ionicons name="document-text-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Describe your item in detail..."
                  placeholderTextColor={Colors.textTertiary}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
              <Text style={styles.charCount}>{description.length}/500</Text>
            </View>

            {/* City Selection */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>City <Text style={styles.required}>*</Text></Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                contentContainerStyle={styles.cityRow}
              >
                {cities.map(c => (
                  <TouchableOpacity
                    key={c.id}
                    style={[styles.cityChip, city === c.name && styles.cityChipSelected]}
                    onPress={() => setCity(c.name)}
                  >
                    <Text style={[styles.cityChipText, city === c.name && styles.cityChipTextSelected]}>
                      {c.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          {/* Category Specific Fields */}
          {dynamicFields.length > 0 && (
            <View style={styles.formCard}>
              <View style={styles.categoryHeader}>
                <Ionicons name="options-outline" size={20} color={Colors.primary} />
                <Text style={styles.categoryTitle}>{listing.category} Details</Text>
              </View>
              
              {dynamicFields.map((field, index) => (
                <View key={field.label} style={[styles.inputWrapper, index > 0 && styles.fieldBorder]}>
                  <Text style={styles.inputLabel}>{field.label}</Text>
                  
                  {field.type === 'select' && field.options ? (
                    <View>
                      <TouchableOpacity
                        style={styles.selectTrigger}
                        onPress={() => setExpandedField(expandedField === field.label ? null : field.label)}
                        activeOpacity={0.7}
                      >
                        <Text style={categoryFields[field.label] ? styles.selectValue : styles.selectPlaceholder}>
                          {categoryFields[field.label] || field.placeholder}
                        </Text>
                        <Ionicons 
                          name={expandedField === field.label ? "chevron-up" : "chevron-down"} 
                          size={18} 
                          color={Colors.textSecondary} 
                        />
                      </TouchableOpacity>
                      
                      {expandedField === field.label && (
                        <View style={styles.optionsDropdown}>
                          {field.options.map(opt => (
                            <TouchableOpacity
                              key={opt}
                              style={[
                                styles.dropdownOption,
                                categoryFields[field.label] === opt && styles.dropdownOptionSelected
                              ]}
                              onPress={() => {
                                setCategoryFields(prev => ({ ...prev, [field.label]: opt }));
                                setExpandedField(null);
                              }}
                            >
                              <Text style={[
                                styles.dropdownOptionText,
                                categoryFields[field.label] === opt && styles.dropdownOptionTextSelected
                              ]}>
                                {opt}
                              </Text>
                              {categoryFields[field.label] === opt && (
                                <Ionicons name="checkmark" size={16} color={Colors.primary} />
                              )}
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                    </View>
                  ) : (
                    <View style={styles.inputContainer}>
                      <Ionicons name="information-circle-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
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
            </View>
          )}
          
          {/* Bottom Spacing */}
          <View style={{ height: 20 }} />
        </ScrollView>

        {/* Bottom Actions */}
        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.8}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.white} />
            <Text style={styles.saveBtnText}>Save Changes</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primaryDark,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: Colors.primary,
    shadowColor: "#1E40AF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 4,
    zIndex: 10,
  },
  backButton: {
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: Colors.background,
    letterSpacing: -0.3,
  },
  flex: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 20,
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  notFoundText: {
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(79, 70, 229, 0.1)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 30,
    marginBottom: 20,
    gap: 6,
  },
  categoryPillText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  photoSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1E2B',
    letterSpacing: -0.3,
  },
  photoCount: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  photoScroll: {
    gap: 12,
  },
  photoItem: {
    width: 100,
    height: 100,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  photoImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F0F2F5',
  },
  coverBadge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 4,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  coverText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  removePhoto: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  addPhotoCard: {
    width: 100,
    height: 100,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: 'rgba(79, 70, 229, 0.2)',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  addPhotoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(79, 70, 229, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addPhotoText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  inputWrapper: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1E2B',
    marginBottom: 8,
    letterSpacing: -0.2,
  },
  required: {
    color: '#EF4444',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FC',
    borderRadius: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#1A1E2B',
    paddingVertical: 14,
  },
  textAreaContainer: {
    alignItems: 'flex-start',
    minHeight: 100,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 14,
  },
  charCount: {
    fontSize: 12,
    color: Colors.textTertiary,
    textAlign: 'right',
    marginTop: 6,
  },
  currencySymbol: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
    marginLeft: 8,
  },
  cityRow: {
    gap: 10,
  },
  cityChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 30,
    backgroundColor: '#F8F9FC',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  cityChipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  cityChipText: {
    fontSize: 14,
    color: '#1A1E2B',
    fontWeight: '500',
  },
  cityChipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1E2B',
  },
  fieldBorder: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    paddingTop: 16,
  },
  selectTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FC',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  selectValue: {
    fontSize: 15,
    color: '#1A1E2B',
  },
  selectPlaceholder: {
    fontSize: 15,
    color: Colors.textTertiary,
  },
  optionsDropdown: {
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  dropdownOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  dropdownOptionSelected: {
    backgroundColor: 'rgba(79, 70, 229, 0.08)',
  },
  dropdownOptionText: {
    fontSize: 15,
    color: '#1A1E2B',
  },
  dropdownOptionTextSelected: {
    color: Colors.primary,
    fontWeight: '600',
  },
  bottomBar: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 20,
    backgroundColor: '#F8F9FC',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  cancelBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1E2B',
  },
  saveBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
});