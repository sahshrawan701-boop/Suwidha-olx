import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback } from 'react';
import createContextHook from '@nkzw/create-context-hook';
import type { Listing } from '@/types';

const USER_LISTINGS_KEY = 'marketplace_user_listings';

export const [UserListingsProvider, useUserListings] = createContextHook(() => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load user listings from storage on mount
  useEffect(() => {
    const loadListings = async () => {
      try {
        const stored = await AsyncStorage.getItem(USER_LISTINGS_KEY);
        if (stored) {
          const parsedListings = JSON.parse(stored);
          setListings(parsedListings);
        }
      } catch (error) {
        console.error('Error loading user listings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadListings();
  }, []);

  const persistListings = async (newListings: Listing[]) => {
    try {
      await AsyncStorage.setItem(USER_LISTINGS_KEY, JSON.stringify(newListings));
    } catch (error) {
      console.error('Error persisting user listings:', error);
    }
  };

  const getListings = useCallback(() => {
    return listings;
  }, [listings]);

  const saveListing = useCallback((listing: Listing) => {
    setListings(prev => {
      const existingIndex = prev.findIndex(l => l.id === listing.id);
      let newListings: Listing[];
      
      if (existingIndex >= 0) {
        // Update existing listing
        newListings = prev.map((l, index) => 
          index === existingIndex ? listing : l
        );
      } else {
        // Add new listing at the beginning
        newListings = [listing, ...prev];
      }
      
      persistListings(newListings);
      return newListings;
    });
  }, []);

  const updateListing = useCallback((id: string, updates: Partial<Listing>) => {
    setListings(prev => {
      const newListings = prev.map(l => 
        l.id === id ? { ...l, ...updates } : l
      );
      persistListings(newListings);
      return newListings;
    });
  }, []);

  const deleteListing = useCallback((id: string) => {
    setListings(prev => {
      const newListings = prev.filter(l => l.id !== id);
      persistListings(newListings);
      return newListings;
    });
  }, []);

  const getListingById = useCallback((id: string) => {
    return listings.find(l => l.id === id) || null;
  }, [listings]);

  return {
    listings,
    isLoading,
    getListings,
    saveListing,
    updateListing,
    deleteListing,
    getListingById,
  };
});
