export interface Review {
  id: string;
  sellerId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar?: string;
  rating: number; // 1-5 stars
  comment: string;
  createdAt: string;
  listingId?: string; // The listing that was reviewed
  helpful: number; // Number of helpful votes
  isVerifiedPurchase: boolean;
}

export interface SellerStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export interface Seller {
  id: string;
  name: string;
  avatar: string;
  isVerified: boolean;
  isDealer: boolean;
  trustScore: number;
  responseRate: number;
  accountAge: string;
  reportsCount: number;
  totalListings: number;
  lastActive: string;
  role: 'user' | 'admin';
  shopName?: string;
  shopLogo?: string;
  email?: string;
  phone?: string;
  location?: Location | null;
  joinedDate?: string;
  isBlocked?: boolean;
  // Rating and review fields
  averageRating?: number;
  totalReviews?: number;
  ratingDistribution?: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export interface PricePoint {
  date: string;
  price: number;
}

export interface Location {
  lat: number;
  lng: number;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  city: string;
  location?: Location;
  images: string[];
  category: string;
  subcategory?: string;
  viewCount: number;
  isFeatured: boolean;
  lastActive: string;
  createdAt: string;
  expiresAt: string;
  seller: Seller;
  priceHistory: PricePoint[];
  spamWarning?: string;
  isExpired?: boolean;
  isOwn?: boolean;
  attributes?: Record<string, string | number | boolean>;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  color: string;
  bgColor: string;
  count: number;
  subcategories?: string[];
}

export interface City {
  id: string;
  name: string;
  location: Location;
}

export interface Chat {
  id: string;
  listing: {
    id: string;
    title: string;
    image: string;
    price: number;
  };
  otherUser: {
    id: string;
    name: string;
    avatar: string;
    isOnline: boolean;
    lastActive: string;
  };
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isBuyer: boolean;
}

export interface Message {
  id: string;
  text: string;
  senderId: string;
  timestamp: string;
  isRead: boolean;
  type?: 'text' | 'offer';
  offerAmount?: number;
  offerStatus?: 'pending' | 'accepted' | 'rejected' | 'countered';
  status?: 'sent' | 'delivered' | 'seen';
}

export interface Offer {
  id: string;
  amount: number;
  status: 'pending' | 'accepted' | 'rejected' | 'countered';
  senderId: string;
  timestamp: string;
  counterAmount?: number;
}

export interface SavedAlert {
  id: string;
  query: string;
  category?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  isActive: boolean;
  matchCount: number;
  lastNotified?: string;
}

export interface ReportedListing {
  id: string;
  listingTitle: string;
  reportReason: string;
  reportedBy: string;
  reportedAt: string;
  status: 'pending' | 'reviewed' | 'removed';
}

export interface Notification {
  id: string;
  type: 'price_drop' | 'expiry' | 'chat' | 'alert' | 'boost' | 'view';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  listingId?: string;
  chatId?: string;
  alertId?: string;
}

export interface FavoriteItem {
  id: string;
  listingId: string;
  savedAt: string;
}

export interface FilterState {
  category?: string;
  subcategory?: string;
  minPrice?: number;
  maxPrice?: number;
  verifiedOnly: boolean;
  postedBy?: 'all' | 'owner' | 'dealer';
  sortBy: 'recent' | 'price_low' | 'price_high' | 'distance';
  propertyType?: string;
  bedrooms?: number;
  furnished?: boolean;
  brand?: string;
  condition?: string;
  fuelType?: string;
  yearMin?: number;
  yearMax?: number;
}
