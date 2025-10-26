import { Injectable } from '@angular/core';

/**
 * UserPreferencesService - Centralized service for managing user preferences
 *
 * Stores user preferences in localStorage with versioning and expiration support.
 * Used across all AutoComponents to persist user settings like:
 * - Column visibility and order
 * - Panel layouts
 * - Filter presets
 * - Display preferences
 *
 * @example
 * ```typescript
 * // Save a preference
 * userPrefs.savePreference('discover.columns', ['id', 'year', 'manufacturer']);
 *
 * // Load a preference
 * const columns = userPrefs.loadPreference<string[]>('discover.columns');
 *
 * // Clear a preference
 * userPrefs.clearPreference('discover.columns');
 * ```
 */
@Injectable({
  providedIn: 'root'
})
export class UserPreferencesService {
  private readonly STORAGE_KEY = 'ac.user.preferences';
  private readonly VERSION = '1.0';

  /**
   * Save user preference
   *
   * @param key - Preference key (use dot notation for namespacing, e.g., 'discover.columns')
   * @param value - Preference value (any JSON-serializable type)
   *
   * @example
   * ```typescript
   * userPrefs.savePreference('table.pageSize', 50);
   * userPrefs.savePreference('discover.hiddenRows', new Set(['id1', 'id2']));
   * ```
   */
  savePreference<T>(key: string, value: T): void {
    try {
      const prefs = this.loadAllPreferences();
      prefs[key] = {
        value: this.serialize(value),
        timestamp: Date.now()
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
        version: this.VERSION,
        preferences: prefs
      }));
    } catch (error) {
      console.warn(`Failed to save preference "${key}":`, error);
    }
  }

  /**
   * Load user preference
   *
   * @param key - Preference key
   * @returns The preference value, or null if not found
   *
   * @example
   * ```typescript
   * const pageSize = userPrefs.loadPreference<number>('table.pageSize') || 20;
   * ```
   */
  loadPreference<T>(key: string): T | null {
    try {
      const prefs = this.loadAllPreferences();
      const pref = prefs[key];
      return pref ? this.deserialize(pref.value) : null;
    } catch (error) {
      console.warn(`Failed to load preference "${key}":`, error);
      return null;
    }
  }

  /**
   * Clear user preference
   *
   * @param key - Preference key to clear
   */
  clearPreference(key: string): void {
    try {
      const prefs = this.loadAllPreferences();
      delete prefs[key];
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
        version: this.VERSION,
        preferences: prefs
      }));
    } catch (error) {
      console.warn(`Failed to clear preference "${key}":`, error);
    }
  }

  /**
   * Clear all preferences
   *
   * Use with caution! This removes ALL user preferences across all components.
   */
  clearAllPreferences(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.warn('Failed to clear all preferences:', error);
    }
  }

  /**
   * Get all preference keys
   *
   * @returns Array of all preference keys currently stored
   */
  getAllKeys(): string[] {
    try {
      const prefs = this.loadAllPreferences();
      return Object.keys(prefs);
    } catch (error) {
      console.warn('Failed to get all preference keys:', error);
      return [];
    }
  }

  /**
   * Check if a preference exists
   *
   * @param key - Preference key
   * @returns true if preference exists, false otherwise
   */
  hasPreference(key: string): boolean {
    try {
      const prefs = this.loadAllPreferences();
      return key in prefs;
    } catch (error) {
      return false;
    }
  }

  /**
   * Load all preferences from localStorage
   * @private
   */
  private loadAllPreferences(): Record<string, { value: any; timestamp: number }> {
    try {
      const json = localStorage.getItem(this.STORAGE_KEY);
      if (!json) return {};

      const stored = JSON.parse(json);

      // Version migration support
      if (stored.version !== this.VERSION) {
        console.info(`Migrating preferences from version ${stored.version} to ${this.VERSION}`);
        // Future: Add migration logic here
        return {};
      }

      return stored.preferences || {};
    } catch (error) {
      console.warn('Failed to load preferences from localStorage:', error);
      return {};
    }
  }

  /**
   * Serialize value for storage (handles Sets, Maps, Dates)
   * @private
   */
  private serialize(value: any): any {
    // Handle Set
    if (value instanceof Set) {
      return {
        __type: 'Set',
        __value: Array.from(value)
      };
    }

    // Handle Map
    if (value instanceof Map) {
      return {
        __type: 'Map',
        __value: Array.from(value.entries())
      };
    }

    // Handle Date
    if (value instanceof Date) {
      return {
        __type: 'Date',
        __value: value.toISOString()
      };
    }

    // Handle arrays and objects recursively
    if (Array.isArray(value)) {
      return value.map(item => this.serialize(item));
    }

    if (value && typeof value === 'object') {
      const serialized: any = {};
      for (const key in value) {
        if (value.hasOwnProperty(key)) {
          serialized[key] = this.serialize(value[key]);
        }
      }
      return serialized;
    }

    // Primitives: string, number, boolean, null
    return value;
  }

  /**
   * Deserialize value from storage (handles Sets, Maps, Dates)
   * @private
   */
  private deserialize(value: any): any {
    // Handle special types
    if (value && typeof value === 'object' && value.__type) {
      switch (value.__type) {
        case 'Set':
          return new Set(value.__value);
        case 'Map':
          return new Map(value.__value);
        case 'Date':
          return new Date(value.__value);
      }
    }

    // Handle arrays and objects recursively
    if (Array.isArray(value)) {
      return value.map(item => this.deserialize(item));
    }

    if (value && typeof value === 'object') {
      const deserialized: any = {};
      for (const key in value) {
        if (value.hasOwnProperty(key)) {
          deserialized[key] = this.deserialize(value[key]);
        }
      }
      return deserialized;
    }

    // Primitives
    return value;
  }
}
