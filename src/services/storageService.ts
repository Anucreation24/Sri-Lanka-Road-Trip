import { DEFAULT_VEHICLE_ID } from '../config/vehicles';

export interface GameSaveData {
  totalCoins: number;
  highScore: number;
  bestDistanceKm: number;
  completedTrips: number;
  selectedVehicleId: string;
  unlockedVehicleIds: string[];
  tutorialSeen: boolean;
  settings: {
    music: boolean;
    sfx: boolean;
    vibration: boolean;
    graphics: 'auto' | 'low' | 'high';
  };
  lastPlayedTimestamp: number;
}

const DEFAULT_SAVE_DATA: GameSaveData = {
  totalCoins: 0,
  highScore: 0,
  bestDistanceKm: 0,
  completedTrips: 0,
  selectedVehicleId: DEFAULT_VEHICLE_ID,
  unlockedVehicleIds: [DEFAULT_VEHICLE_ID],
  tutorialSeen: false,
  settings: {
    music: true,
    sfx: true,
    vibration: true,
    graphics: 'auto'
  },
  lastPlayedTimestamp: Date.now()
};

const DB_NAME = 'ThennakoonRoadTripDB';
const DB_VERSION = 1;
const STORE_NAME = 'gameState';
const STORAGE_KEY = 'tt_road_trip_save_v1';

class StorageService {
  private dbPromise: Promise<IDBDatabase | null>;
  private memoryCache: GameSaveData = { ...DEFAULT_SAVE_DATA };
  private isInitialized = false;

  constructor() {
    this.dbPromise = this.initIndexedDB();
  }

  private async initIndexedDB(): Promise<IDBDatabase | null> {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return null;
    }

    return new Promise((resolve) => {
      try {
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };

        request.onsuccess = () => {
          resolve(request.result);
        };

        request.onerror = () => {
          console.warn('[StorageService] IndexedDB failed to open, falling back to localStorage');
          resolve(null);
        };
      } catch (err) {
        console.warn('[StorageService] IndexedDB init exception:', err);
        resolve(null);
      }
    });
  }

  public async init(): Promise<GameSaveData> {
    if (this.isInitialized) {
      return this.memoryCache;
    }

    try {
      const db = await this.dbPromise;
      let loadedData: GameSaveData | null = null;

      if (db) {
        loadedData = await new Promise<GameSaveData | null>((resolve) => {
          try {
            const transaction = db.transaction(STORE_NAME, 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const getReq = store.get('save_data');
            getReq.onsuccess = () => resolve(getReq.result || null);
            getReq.onerror = () => resolve(null);
          } catch {
            resolve(null);
          }
        });
      }

      // Fallback to localStorage if not found in IndexedDB
      if (!loadedData && typeof window !== 'undefined' && window.localStorage) {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          try {
            loadedData = JSON.parse(raw);
          } catch (e) {
            console.warn('[StorageService] Failed to parse localStorage save:', e);
          }
        }
      }

      if (loadedData) {
        // Merge with defaults in case new fields were added
        this.memoryCache = {
          ...DEFAULT_SAVE_DATA,
          ...loadedData,
          settings: {
            ...DEFAULT_SAVE_DATA.settings,
            ...(loadedData.settings || {})
          },
          unlockedVehicleIds: Array.isArray(loadedData.unlockedVehicleIds)
            ? Array.from(new Set([DEFAULT_VEHICLE_ID, ...loadedData.unlockedVehicleIds]))
            : [DEFAULT_VEHICLE_ID]
        };
      } else {
        this.memoryCache = { ...DEFAULT_SAVE_DATA };
      }
    } catch (e) {
      console.warn('[StorageService] Error loading save data:', e);
      this.memoryCache = { ...DEFAULT_SAVE_DATA };
    }

    this.isInitialized = true;
    return this.memoryCache;
  }

  public getData(): GameSaveData {
    return this.memoryCache;
  }

  public async save(dataPartial: Partial<GameSaveData>): Promise<GameSaveData> {
    this.memoryCache = {
      ...this.memoryCache,
      ...dataPartial,
      lastPlayedTimestamp: Date.now()
    };

    // Save to localStorage as quick mirror
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.memoryCache));
      } catch (e) {
        console.warn('[StorageService] localStorage save failed:', e);
      }
    }

    // Save to IndexedDB
    try {
      const db = await this.dbPromise;
      if (db) {
        await new Promise<void>((resolve, reject) => {
          try {
            const transaction = db.transaction(STORE_NAME, 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const putReq = store.put(this.memoryCache, 'save_data');
            putReq.onsuccess = () => resolve();
            putReq.onerror = () => reject(putReq.error);
          } catch (err) {
            reject(err);
          }
        });
      }
    } catch (e) {
      console.warn('[StorageService] IndexedDB save failed:', e);
    }

    return this.memoryCache;
  }

  public async addCoins(amount: number): Promise<number> {
    const newTotal = (this.memoryCache.totalCoins || 0) + amount;
    await this.save({ totalCoins: newTotal });
    return newTotal;
  }

  public async unlockVehicle(vehicleId: string, price: number): Promise<boolean> {
    if (this.memoryCache.totalCoins < price) {
      return false;
    }

    const currentUnlocked = new Set(this.memoryCache.unlockedVehicleIds || [DEFAULT_VEHICLE_ID]);
    if (currentUnlocked.has(vehicleId)) {
      return true;
    }

    currentUnlocked.add(vehicleId);
    await this.save({
      totalCoins: this.memoryCache.totalCoins - price,
      unlockedVehicleIds: Array.from(currentUnlocked),
      selectedVehicleId: vehicleId
    });

    return true;
  }

  public async selectVehicle(vehicleId: string): Promise<boolean> {
    if (this.memoryCache.unlockedVehicleIds.includes(vehicleId)) {
      await this.save({ selectedVehicleId: vehicleId });
      return true;
    }
    return false;
  }

  public async recordTripFinished(score: number, distanceKm: number, coinsEarned: number): Promise<void> {
    const isNewHigh = score > this.memoryCache.highScore;
    const isNewDist = distanceKm > this.memoryCache.bestDistanceKm;

    await this.save({
      highScore: isNewHigh ? score : this.memoryCache.highScore,
      bestDistanceKm: isNewDist ? distanceKm : this.memoryCache.bestDistanceKm,
      totalCoins: (this.memoryCache.totalCoins || 0) + coinsEarned,
      completedTrips: (this.memoryCache.completedTrips || 0) + (distanceKm >= 120 ? 1 : 0)
    });
  }

  public async updateSettings(settingsPartial: Partial<GameSaveData['settings']>): Promise<void> {
    const newSettings = {
      ...this.memoryCache.settings,
      ...settingsPartial
    };
    await this.save({ settings: newSettings });
  }

  public async resetAllData(): Promise<void> {
    this.memoryCache = { ...DEFAULT_SAVE_DATA };
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(STORAGE_KEY);
    }
    const db = await this.dbPromise;
    if (db) {
      try {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        transaction.objectStore(STORE_NAME).clear();
      } catch (e) {
        console.warn('[StorageService] reset clear error:', e);
      }
    }
  }
}

export const storageService = new StorageService();
