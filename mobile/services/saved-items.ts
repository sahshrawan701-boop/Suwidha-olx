import type { FavoriteItem } from '@/types';
import { storageService } from './storage';

export interface SavedItemsService {
  getSavedItems(): Promise<FavoriteItem[]>;
  saveListing(listingId: string): Promise<void>;
  removeSaved(listingId: string): Promise<void>;
  toggleSaved(listingId: string): Promise<boolean>;
  isSaved(listingId: string): Promise<boolean>;
}

export class SavedItemsServiceImpl implements SavedItemsService {
  private readonly SAVED_KEY = 'marketplace_saved';

  async getSavedItems(): Promise<FavoriteItem[]> {
    const items = await storageService.getItem<FavoriteItem[]>(this.SAVED_KEY);
    return items || [];
  }

  async saveListing(listingId: string): Promise<void> {
    const items = await this.getSavedItems();
    if (items.some(item => item.listingId === listingId)) {
      return; // Already saved
    }

    const newItem: FavoriteItem = {
      id: `${Date.now()}`,
      listingId,
      savedAt: new Date().toISOString(),
    };

    const updatedItems = [newItem, ...items];
    await storageService.setItem(this.SAVED_KEY, updatedItems);
  }

  async removeSaved(listingId: string): Promise<void> {
    const items = await this.getSavedItems();
    const updatedItems = items.filter(item => item.listingId !== listingId);
    await storageService.setItem(this.SAVED_KEY, updatedItems);
  }

  async toggleSaved(listingId: string): Promise<boolean> {
    const isCurrentlySaved = await this.isSaved(listingId);
    
    if (isCurrentlySaved) {
      await this.removeSaved(listingId);
      return false;
    } else {
      await this.saveListing(listingId);
      return true;
    }
  }

  async isSaved(listingId: string): Promise<boolean> {
    const items = await this.getSavedItems();
    return items.findIndex(item => item.listingId === listingId) !== -1;
  }
}

export const savedItemsService = new SavedItemsServiceImpl();
