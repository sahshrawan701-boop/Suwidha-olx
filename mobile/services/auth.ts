import type { Seller } from '@/types';
import { storageService } from './storage';

export interface AuthService {
  login(): Promise<Seller | null>;
  logout(): Promise<void>;
  updateProfile(updates: Partial<Seller>): Promise<Seller>;
  getCurrentUser(): Promise<Seller | null>;
}

export class AuthServiceImpl implements AuthService {
  private readonly AUTH_KEY = 'marketplace_auth';

  async login(): Promise<Seller | null> {
    try {
      const mod = await import('@/mocks/data');
      const currentUser = (mod as any).currentUser;
      
      if (currentUser) {
        await storageService.setItem(this.AUTH_KEY, currentUser);
        return currentUser;
      }
      return null;
    } catch {
      return null;
    }
  }

  async logout(): Promise<void> {
    await storageService.removeItem(this.AUTH_KEY);
  }

  async updateProfile(updates: Partial<Seller>): Promise<Seller> {
    const currentUser = await this.getCurrentUser();
    if (!currentUser) {
      throw new Error('No user logged in');
    }
    
    const updatedUser = { ...currentUser, ...updates };
    await storageService.setItem(this.AUTH_KEY, updatedUser);
    return updatedUser;
  }

  async getCurrentUser(): Promise<Seller | null> {
    return storageService.getItem<Seller>(this.AUTH_KEY);
  }
}

export const authService = new AuthServiceImpl();
