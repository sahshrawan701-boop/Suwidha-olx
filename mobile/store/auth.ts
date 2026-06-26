import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import mockApiService from '@/services/mockApi';
// Lazily import heavy mock data at runtime to avoid increasing bundle parse time
// during app startup. We'll import `currentUser` and `cities` only when needed.
import type { Seller } from '@/types';

const AUTH_KEY = 'marketplace_auth';
const CITY_KEY = 'marketplace_city';
const RADIUS_KEY = 'marketplace_radius';
const SAVED_KEY = 'marketplace_saved';
const ALERTS_KEY = 'marketplace_alerts';
const SAVED_SEARCHES_KEY = 'marketplace_saved_searches';
const ALERTS_BY_SEARCH_KEY = 'marketplace_alerts_by_search';

export const [AuthProvider, useAuth] = createContextHook(() => {
  const [user, setUser] = useState<Seller | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [savedItems, setSavedItems] = useState<{ id: string; listingId: string; savedAt: string }[]>([]);
  const [alertsByListing, setAlertsByListing] = useState<Record<string, boolean>>({});
  const [savedSearches, setSavedSearches] = useState<string[]>([]);
  const [alertsBySearch, setAlertsBySearch] = useState<Record<string, boolean>>({});
  const [selectedCity, setSelectedCityState] = useState('Janakpur');
  const [selectedLocation, setSelectedLocationState] = useState<{ lat: number; lng: number } | null>(null);
  const [previousCity, setPreviousCity] = useState<string | null>(null);
  const [selectedRadius, setSelectedRadiusState] = useState(50);
  const queryClient = useQueryClient();

  const authQuery = useQuery({
    queryKey: ['auth'],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(AUTH_KEY);
      const city = await AsyncStorage.getItem(CITY_KEY);
      const radius = await AsyncStorage.getItem(RADIUS_KEY);
      const saved = await AsyncStorage.getItem(SAVED_KEY);
      const alerts = await AsyncStorage.getItem(ALERTS_KEY);
      const savedSearchesData = await AsyncStorage.getItem(SAVED_SEARCHES_KEY);
      const alertsBySearchData = await AsyncStorage.getItem(ALERTS_BY_SEARCH_KEY);
      
      // Default to Janakpur, but allow override if a valid city is stored
      if (city && city !== 'Los Angeles') {
        setSelectedCityState(city);
      } else {
        // Ensure Janakpur is set as default and store it
        setSelectedCityState('Janakpur');
        AsyncStorage.setItem(CITY_KEY, 'Janakpur');
      }
      
      if (radius) setSelectedRadiusState(parseInt(radius, 10));
      if (saved) {
        try { setSavedItems(JSON.parse(saved)); } catch {}
      }
      if (alerts) {
        try { setAlertsByListing(JSON.parse(alerts)); } catch {}
      }
      if (savedSearchesData) {
        try { setSavedSearches(JSON.parse(savedSearchesData)); } catch {}
      }
      if (alertsBySearchData) {
        try { setAlertsBySearch(JSON.parse(alertsBySearchData)); } catch {}
      }
      return stored ? JSON.parse(stored) as Seller : null;
    },
  });

  const cleanUpInvalidSavedItems = useCallback(async () => {
    // Get all listings to check which saved items are valid
    try {
      const mod = await import('@/mocks/data');
      const allListings = mod.listings;
      const validListingIds = new Set(allListings.map(l => l.id));
      
      setSavedItems(prev => {
        const validItems = prev.filter(item => validListingIds.has(item.listingId));
        if (validItems.length !== prev.length) {
          persistSaved(validItems);
        }
        return validItems;
      });
    } catch (error) {
      console.error('Error cleaning up saved items:', error);
    }
  }, []);

  useEffect(() => {
    if (authQuery.data) {
      setUser(authQuery.data);
      setIsLoggedIn(true);
      // Clean up any invalid saved items when user logs in
      cleanUpInvalidSavedItems();
    }
  }, [authQuery.data, cleanUpInvalidSavedItems]);

  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      try {
        const response = await mockApiService.login(email, password);
        if (response.success) {
          await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(response.data.user));
          return response.data.user as Seller;
        }
        throw new Error(response.message || 'Login failed');
      } catch (error) {
        throw error;
      }
    },
    onSuccess: (data) => {
      setUser(data);
      setIsLoggedIn(true);
      queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async ({ name, email, password }: { name: string; email: string; password: string }) => {
      try {
        const response = await mockApiService.register(email, password, name);
        if (response.success) {
          await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(response.data.user));
          return response.data.user as Seller;
        }
        throw new Error(response.message || 'Registration failed');
      } catch (error) {
        throw error;
      }
    },
    onSuccess: (data) => {
      setUser(data);
      setIsLoggedIn(true);
      queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await AsyncStorage.removeItem(AUTH_KEY);
      await mockApiService.removeToken();
    },
    onSuccess: () => {
      setUser(null);
      setIsLoggedIn(false);
      queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (updatedUser: Partial<Seller>) => {
      if (!user) throw new Error('No user logged in');
      const newUser = { ...user, ...updatedUser };
      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(newUser));
      return newUser as Seller;
    },
    onSuccess: (data) => {
      setUser(data);
      queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });

  // Saved items management
  const persistSaved = async (items: typeof savedItems) => {
    try {
      await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(items));
    } catch (e) {
      // ignore
    }
  };

  const persistAlerts = async (alerts: Record<string, boolean>) => {
    try {
      await AsyncStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
    } catch (e) {
      // ignore
    }
  };

  const persistSavedSearches = async (searches: string[]) => {
    try {
      await AsyncStorage.setItem(SAVED_SEARCHES_KEY, JSON.stringify(searches));
    } catch (e) {
      // ignore
    }
  };

  const persistAlertsBySearch = async (alerts: Record<string, boolean>) => {
    try {
      await AsyncStorage.setItem(ALERTS_BY_SEARCH_KEY, JSON.stringify(alerts));
    } catch (e) {
      // ignore
    }
  };

  const isSaved = useCallback((listingId: string) => {
    // Use simple array find for better performance than some()
    return savedItems.findIndex(p => p.listingId === listingId) !== -1;
  }, [savedItems]);

  const saveListing = useCallback((listingId: string) => {
    setSavedItems(prev => {
      if (prev.some(p => p.listingId === listingId)) return prev;
      const next = [{ id: `${Date.now()}`, listingId, savedAt: new Date().toISOString() }, ...prev];
      persistSaved(next);
      // enable alert by default for newly saved item
      setAlertsByListing(prevAlerts => {
        const copy = { ...(prevAlerts || {}) };
        if (!copy[listingId]) {
          copy[listingId] = true;
          persistAlerts(copy);
        }
        return copy;
      });
      return next;
    });
  }, []);

  const removeSaved = useCallback((listingId: string) => {
    setSavedItems(prev => {
      const next = prev.filter(p => p.listingId !== listingId);
      persistSaved(next);
      // also remove any alert preference for this listing
      setAlertsByListing(prevAlerts => {
        if (!prevAlerts || !prevAlerts[listingId]) return prevAlerts;
        const copy = { ...prevAlerts };
        delete copy[listingId];
        persistAlerts(copy);
        return copy;
      });
      return next;
    });
  }, []);

  const toggleSaved = useCallback((listingId: string) => {
    setSavedItems(prev => {
      if (prev.some(p => p.listingId === listingId)) {
        const next = prev.filter(p => p.listingId !== listingId);
        // Defer persistence to avoid blocking UI
        setTimeout(() => {
          persistSaved(next);
          // also remove alert preference
          setAlertsByListing(prevAlerts => {
            if (!prevAlerts || !prevAlerts[listingId]) return prevAlerts;
            const copy = { ...prevAlerts };
            delete copy[listingId];
            setTimeout(() => persistAlerts(copy), 0);
            return copy;
          });
        }, 0);
        return next;
      }
      const next = [{ id: `${Date.now()}`, listingId, savedAt: new Date().toISOString() }, ...prev];
      // Defer persistence to avoid blocking UI
      setTimeout(() => {
        persistSaved(next);
        // enable alert by default for newly saved item
        setAlertsByListing(prevAlerts => {
          const copy = { ...(prevAlerts || {}) };
          if (!copy[listingId]) {
            copy[listingId] = true;
            setTimeout(() => persistAlerts(copy), 0);
          }
          return copy;
        });
      }, 0);
      return next;
    });
  }, []);

  const isAlertEnabled = useCallback((listingId: string) => {
    // default to true for saved items when no explicit preference exists
    const val = alertsByListing?.[listingId];
    if (val === undefined) return true;
    return !!val;
  }, [alertsByListing]);

  const toggleAlert = useCallback((listingId: string) => {
    setAlertsByListing(prev => {
      const copy = { ...(prev || {}) };
      copy[listingId] = !copy[listingId];
      persistAlerts(copy);
      return copy;
    });
  }, []);

  const toggleSavedSearch = useCallback((searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setSavedSearches(prev => {
      if (prev.includes(searchQuery)) {
        const next = prev.filter(s => s !== searchQuery);
        persistSavedSearches(next);
        // Also remove alert when search is removed
        setAlertsBySearch(alerts => {
          const copy = { ...alerts };
          delete copy[searchQuery];
          persistAlertsBySearch(copy);
          return copy;
        });
        return next;
      }
      const next = [searchQuery, ...prev];
      persistSavedSearches(next);
      // Enable alert by default for new saved search
      setAlertsBySearch(alerts => {
        const copy = { ...alerts, [searchQuery]: true };
        persistAlertsBySearch(copy);
        return copy;
      });
      return next;
    });
  }, []);

  const toggleAlertForSearch = useCallback((searchQuery: string) => {
    setAlertsBySearch(prev => {
      const copy = { ...(prev || {}) };
      copy[searchQuery] = !copy[searchQuery];
      persistAlertsBySearch(copy);
      return copy;
    });
  }, []);

  const isAlertEnabledForSearch = useCallback((searchQuery: string) => {
    // default to true for saved searches when no explicit preference exists
    const val = alertsBySearch?.[searchQuery];
    if (val === undefined) return true;
    return !!val;
  }, [alertsBySearch]);

  const login = useCallback((email: string, password: string) => {
    loginMutation.mutate({ email, password });
  }, [loginMutation]);

  const loginAsGuest = useCallback(() => {
    // Create a guest user object
    const guestUser: Seller = {
      id: 'guest-user',
      name: 'Guest User',
      avatar: '',
      isVerified: false,
      isDealer: false,
      trustScore: 0,
      responseRate: 0,
      accountAge: '0 days',
      reportsCount: 0,
      totalListings: 0,
      lastActive: new Date().toISOString(),
      role: 'user',
    };
    
    setUser(guestUser);
    setIsLoggedIn(true);
    AsyncStorage.setItem(AUTH_KEY, JSON.stringify(guestUser));
    queryClient.invalidateQueries({ queryKey: ['auth'] });
  }, [queryClient]);

  const register = useCallback((name: string, email: string, password: string) => {
    registerMutation.mutate({ name, email, password });
  }, [registerMutation]);

  const logout = useCallback(() => {
    logoutMutation.mutate();
  }, [logoutMutation]);

  const updateProfile = useCallback((updatedUser: Partial<Seller>) => {
    updateProfileMutation.mutate(updatedUser);
  }, [updateProfileMutation]);

  const setSelectedCity = useCallback((city: string) => {
    setSelectedCityState(city);
    AsyncStorage.setItem(CITY_KEY, city);
  }, []);

  const setSelectedLocation = useCallback((loc: { lat: number; lng: number } | null) => {
    setSelectedLocationState(loc);
    // if selecting a device location, remember the previously-selected city so
    // we can restore it when the user clears device location selection.
    if (loc) {
      // only set previousCity if we don't already have one and the current
      // selectedCity isn't already the device label.
      setPreviousCity(prev => {
        if (prev) return prev;
        if (selectedCity && selectedCity !== 'Current location') return selectedCity;
        return prev;
      });
      // do not persist device location to storage (ephemeral)
      return;
    }
    // Clearing device location: restore remembered city if available.
    if (previousCity) {
      setSelectedCityState(previousCity);
      try { AsyncStorage.setItem(CITY_KEY, previousCity); } catch (e) {}
      setPreviousCity(null);
    }
  }, [selectedCity, previousCity]);

  const setSelectedRadius = useCallback((radius: number) => {
    setSelectedRadiusState(radius);
    AsyncStorage.setItem(RADIUS_KEY, radius.toString());
  }, []);

  const getCityLocation = useCallback(() => {
    // If user has selected a device location, return it first
    if (selectedLocation) return selectedLocation;
    
    // Static city coordinates as fallback when cache is not available
    const cityCoordinates: Record<string, { lat: number; lng: number }> = {
      'Pokhara': { lat: 19.076, lng: 72.8777 },
      'Janakpur': { lat: 28.7041, lng: 77.1025 },
      'Kathmandu': { lat: 27.7172, lng: 85.3240 },
      'Dhalkewar': { lat: 17.385, lng: 78.4867 },
      'Biratnagar': { lat: 13.0827, lng: 80.2707 },
      'Bandipur': { lat: 18.5204, lng: 73.8567 },
      'Bhaktapur': { lat: 22.5726, lng: 88.3639 },
      'Lalitpur': { lat: 23.0225, lng: 72.5714 },
    };
    
    // lazily load cities only when needed
    try {
      // Note: synchronous return expected, so we return a default if dynamic import
      // is not yet resolved. If the app needs the accurate location, callers can
      // be adapted to async. Keeping sync for minimal API changes.
      // We'll read from the already-imported module if available.
      // `globalThis` is available in both web and native runtimes
      const cached = (globalThis as any).__MOBILE_MOCKS__;
      if (cached && cached.cities) {
        const cityObj = (cached.cities as any[]).find((c) => c.name === selectedCity);
        return cityObj?.location ?? cityCoordinates[selectedCity] ?? { lat: 28.7041, lng: 77.1025 };
      }
    } catch (e) {
      // ignore
    }
    // Fallback to static coordinates or Janakpur as ultimate fallback
    return cityCoordinates[selectedCity] ?? { lat: 28.7041, lng: 77.1025 };
  }, [selectedCity]);

  return {
    user,
    isLoggedIn,
    isLoading: authQuery.isLoading,
    login,
    loginAsGuest,
    register,
    logout,
    updateProfile,
    savedItems,
    alertsByListing,
    savedSearches,
    alertsBySearch,
    isSaved,
    saveListing,
    removeSaved,
    toggleSaved,
    cleanUpInvalidSavedItems,
    isAlertEnabled,
    toggleAlert,
    toggleSavedSearch,
    toggleAlertForSearch,
    isAlertEnabledForSearch,
    selectedCity,
    setSelectedCity,
    selectedLocation,
    setSelectedLocation,
    selectedRadius,
    setSelectedRadius,
    getCityLocation,
  };
});
