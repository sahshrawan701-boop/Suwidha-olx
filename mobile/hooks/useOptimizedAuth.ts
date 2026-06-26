import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Seller } from '@/types';
import { authService } from '@/services/auth';
import { savedItemsService } from '@/services/saved-items';
import { storageService } from '@/services/storage';

const CITY_KEY = 'marketplace_city';
const RADIUS_KEY = 'marketplace_radius';

export function useOptimizedAuth() {
  const [savedItems, setSavedItems] = useState<{ id: string; listingId: string; savedAt: string }[]>([]);
  const [selectedCity, setSelectedCityState] = useState('Janakpur');
  const [selectedRadius, setSelectedRadiusState] = useState(10);
  const queryClient = useQueryClient();

  // Auth query
  const authQuery = useQuery({
    queryKey: ['auth'],
    queryFn: () => authService.getCurrentUser(),
  });

  // Saved items query
  const savedItemsQuery = useQuery({
    queryKey: ['savedItems'],
    queryFn: () => savedItemsService.getSavedItems(),
  });

  // Location settings query
  const locationQuery = useQuery({
    queryKey: ['locationSettings'],
    queryFn: async () => {
      const [city, radius] = await Promise.all([
        storageService.getItem<string>(CITY_KEY),
        storageService.getItem<number>(RADIUS_KEY),
      ]);
      return { city: city || 'Janakpur', radius: radius || 10 };
    },
  });

  useEffect(() => {
    if (locationQuery.data) {
      setSelectedCityState(locationQuery.data.city);
      setSelectedRadiusState(locationQuery.data.radius);
    }
  }, [locationQuery.data]);

  useEffect(() => {
    if (savedItemsQuery.data) {
      setSavedItems(savedItemsQuery.data);
    }
  }, [savedItemsQuery.data]);

  const loginMutation = useMutation({
    mutationFn: () => authService.login(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: (updates: Partial<Seller>) => authService.updateProfile(updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });

  const toggleSavedMutation = useMutation({
    mutationFn: (listingId: string) => savedItemsService.toggleSaved(listingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedItems'] });
    },
  });

  const isSaved = useCallback((listingId: string) => {
    return savedItems.findIndex(item => item.listingId === listingId) !== -1;
  }, [savedItems]);

  const setSelectedCity = useCallback((city: string) => {
    setSelectedCityState(city);
    storageService.setItem(CITY_KEY, city);
  }, []);

  const setSelectedRadius = useCallback((radius: number) => {
    setSelectedRadiusState(radius);
    storageService.setItem(RADIUS_KEY, radius);
  }, []);

  return {
    user: authQuery.data,
    isLoggedIn: !!authQuery.data,
    isLoading: authQuery.isLoading || locationQuery.isLoading,
    login: () => loginMutation.mutate(),
    logout: () => logoutMutation.mutate(),
    updateProfile: (updates: Partial<Seller>) => updateProfileMutation.mutate(updates),
    savedItems,
    isSaved,
    toggleSaved: (listingId: string) => toggleSavedMutation.mutate(listingId),
    selectedCity,
    setSelectedCity,
    selectedRadius,
    setSelectedRadius,
  };
}
