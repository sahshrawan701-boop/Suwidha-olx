import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createApiClient, ApiResponse } from './apiClient';
import type { Listing, Category, FilterState } from '@/types';

const LISTINGS_QUERY_KEY = ['listings'];
const CATEGORIES_QUERY_KEY = ['categories'];

export const useListings = (filters?: {
  category?: string;
  city?: string;
  subcategory?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  verifiedOnly?: boolean;
  postedBy?: string;
}) => {
  const queryClient = useQueryClient();
  const apiClient = createApiClient(queryClient);

  return useQuery({
    queryKey: [...LISTINGS_QUERY_KEY, filters],
    queryFn: () => apiClient.get<Listing[]>('/listings', filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 3,
  });
};

export const useCategories = () => {
  const queryClient = useQueryClient();
  const apiClient = createApiClient(queryClient);

  return useQuery({
    queryKey: CATEGORIES_QUERY_KEY,
    queryFn: () => apiClient.get<Category[]>('/categories'),
    staleTime: 30 * 60 * 1000, // 30 minutes
    retry: 2,
  });
};

export const useCreateListing = () => {
  const queryClient = useQueryClient();
  const apiClient = createApiClient(queryClient);

  return useMutation({
    mutationFn: (listingData: Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>) =>
      apiClient.post<Listing>('/listings', listingData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LISTINGS_QUERY_KEY });
    },
  });
};

export const useUpdateListing = () => {
  const queryClient = useQueryClient();
  const apiClient = createApiClient(queryClient);

  return useMutation({
    mutationFn: ({ id, ...listingData }: Partial<Listing> & { id: string }) =>
      apiClient.put<Listing>(`/listings/${id}`, listingData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: LISTINGS_QUERY_KEY });
      queryClient.setQueryData(['listing', data.data?.id], data);
    },
  });
};

export const useDeleteListing = () => {
  const queryClient = useQueryClient();
  const apiClient = createApiClient(queryClient);

  return useMutation({
    mutationFn: (id: string) => apiClient.delete<Listing>(`/listings/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LISTINGS_QUERY_KEY });
    },
  });
};

export const useListing = (id: string) => {
  const queryClient = useQueryClient();
  const apiClient = createApiClient(queryClient);

  return useQuery({
    queryKey: ['listing', id],
    queryFn: () => apiClient.get<Listing>(`/listings/${id}`),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useSearchListings = (query: string, filters?: any) => {
  const queryClient = useQueryClient();
  const apiClient = createApiClient(queryClient);

  return useQuery({
    queryKey: ['search', query, filters],
    queryFn: () => apiClient.get<Listing[]>('/search', { q: query, ...filters }),
    enabled: !!query,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};
