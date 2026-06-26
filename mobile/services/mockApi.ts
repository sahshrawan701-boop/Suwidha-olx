import AsyncStorage from '@react-native-async-storage/async-storage';
import { listings, sellers } from '@/mocks/data';
import type { Listing, Seller } from '@/types';

// Store JWT token (mock)
const TOKEN_KEY = 'suwidha_jwt_token';

class MockApiService {
  // Mock token storage
  async getToken() {
    try {
      return await AsyncStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  async setToken(token: string) {
    try {
      await AsyncStorage.setItem(TOKEN_KEY, token);
    } catch (error) {
      console.error('Error setting token:', error);
    }
  }

  async removeToken() {
    try {
      await AsyncStorage.removeItem(TOKEN_KEY);
    } catch (error) {
      console.error('Error removing token:', error);
    }
  }

  // Mock authentication
  async login(email: string, password: string) {
    console.log('🔐 Mock login attempt:', email);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Find user in mock data
    const user = sellers.find(s => s.email === email);
    
    if (!user) {
      throw new Error('Invalid email or password');
    }
    
    // Mock password validation (in real app, this would be properly hashed)
    if (password !== 'User123!') {
      throw new Error('Invalid email or password');
    }
    
    // Generate mock token
    const mockToken = `mock_token_${Date.now()}_${user.id}`;
    await this.setToken(mockToken);
    
    return {
      success: true,
      message: 'Login successful',
      data: {
        user,
        token: mockToken
      }
    };
  }

  async register(email: string, password: string, name: string) {
    console.log('🔐 Mock registration:', email);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check if user already exists
    const existingUser = sellers.find(s => s.email === email);
    if (existingUser) {
      throw new Error('User already exists with this email');
    }
    
    // Create new user
    const newUser: Seller = {
      id: `user_${Date.now()}`,
      name,
      email,
      role: 'user',
      isBlocked: false,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
      isVerified: false,
      trustScore: 50,
      responseRate: 0,
      accountAge: '0 days',
      reportsCount: 0,
      totalListings: 0,
      isDealer: false,
      phone: '',
      location: null,
      joinedDate: new Date().toISOString(),
      lastActive: new Date().toISOString()
    };
    
    // Generate mock token
    const mockToken = `mock_token_${Date.now()}_${newUser.id}`;
    await this.setToken(mockToken);
    
    return {
      success: true,
      message: 'Registration successful',
      data: {
        user: newUser,
        token: mockToken
      }
    };
  }

  // Mock listings API
  async getListings(params: any = {}) {
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let filteredListings = [...listings];
    
    // Apply filters
    if (params.category) {
      filteredListings = filteredListings.filter(listing => listing.category === params.category);
    }
    
    if (params.city) {
      filteredListings = filteredListings.filter(listing => listing.city === params.city);
    }
    
    if (params.search) {
      const searchTerm = params.search.toLowerCase();
      filteredListings = filteredListings.filter(listing => 
        listing.title.toLowerCase().includes(searchTerm) ||
        listing.description.toLowerCase().includes(searchTerm)
      );
    }
    
    return {
      success: true,
      data: filteredListings
    };
  }

  async getMyListings() {
    console.log('📋 Mock get my listings');
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Return listings for current user (mock data)
    return {
      success: true,
      data: listings.slice(0, 3) // Return first 3 as user's listings
    };
  }

  async createListing(listingData: any) {
    console.log('📝 Mock create listing:', listingData.title);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newListing: Listing = {
      id: `listing_${Date.now()}`,
      ...listingData,
      status: 'pending',
      createdAt: new Date().toISOString(),
      viewCount: 0,
      favoriteCount: 0,
      reportsCount: 0
    };
    
    return {
      success: true,
      message: 'Listing created successfully',
      data: newListing
    };
  }

  async updateListing(id: string, updates: any) {
    console.log('📝 Mock update listing:', id);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const listing = listings.find(l => l.id === id);
    if (!listing) {
      throw new Error('Listing not found');
    }
    
    const updatedListing = { ...listing, ...updates };
    return {
      success: true,
      message: 'Listing updated successfully',
      data: updatedListing
    };
  }

  async deleteListing(id: string) {
    console.log('🗑️ Mock delete listing:', id);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      success: true,
      message: 'Listing deleted successfully'
    };
  }

  async reportAd(id: string, reason: string) {
    console.log('🚨 Mock report ad:', id, reason);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      success: true,
      message: 'Ad reported successfully'
    };
  }

  async toggleFavorite(listingId: string) {
    console.log('❤️ Mock toggle favorite:', listingId);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return {
      success: true,
      message: 'Favorite updated successfully'
    };
  }

  // Health check
  async healthCheck() {
    return { 
      success: true, 
      data: { 
        message: 'Mock API is running',
        timestamp: new Date().toISOString()
      } 
    };
  }

  // Test connection
  async testConnection() {
    console.log('🔍 Testing connection to mock API');
    return { 
      success: true, 
      message: 'Mock API is reachable',
      data: { url: 'mock://api' }
    };
  }
}

export default new MockApiService();
