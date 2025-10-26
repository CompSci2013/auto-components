import { TestBed } from '@angular/core/testing';
import { UserPreferencesService } from './user-preferences.service';

describe('UserPreferencesService', () => {
  let service: UserPreferencesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserPreferencesService);

    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    // Clean up after each test
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Basic Operations', () => {
    it('should save and load a simple preference', () => {
      service.savePreference('test.key', 'test value');
      const loaded = service.loadPreference<string>('test.key');
      expect(loaded).toBe('test value');
    });

    it('should return null for non-existent preference', () => {
      const loaded = service.loadPreference<string>('nonexistent');
      expect(loaded).toBeNull();
    });

    it('should clear a specific preference', () => {
      service.savePreference('test.key', 'test value');
      service.clearPreference('test.key');
      const loaded = service.loadPreference<string>('test.key');
      expect(loaded).toBeNull();
    });

    it('should clear all preferences', () => {
      service.savePreference('key1', 'value1');
      service.savePreference('key2', 'value2');
      service.clearAllPreferences();

      expect(service.loadPreference('key1')).toBeNull();
      expect(service.loadPreference('key2')).toBeNull();
    });
  });

  describe('Data Types', () => {
    it('should handle numbers', () => {
      service.savePreference('number', 42);
      expect(service.loadPreference<number>('number')).toBe(42);
    });

    it('should handle booleans', () => {
      service.savePreference('boolean', true);
      expect(service.loadPreference<boolean>('boolean')).toBe(true);
    });

    it('should handle arrays', () => {
      const arr = [1, 2, 3, 'four'];
      service.savePreference('array', arr);
      expect(service.loadPreference<any[]>('array')).toEqual(arr);
    });

    it('should handle objects', () => {
      const obj = { name: 'John', age: 30, active: true };
      service.savePreference('object', obj);
      expect(service.loadPreference<any>('object')).toEqual(obj);
    });

    it('should handle Sets', () => {
      const set = new Set(['a', 'b', 'c']);
      service.savePreference('set', set);
      const loaded = service.loadPreference<Set<string>>('set');
      expect(loaded).toBeInstanceOf(Set);
      expect(loaded?.size).toBe(3);
      expect(loaded?.has('a')).toBe(true);
      expect(loaded?.has('b')).toBe(true);
      expect(loaded?.has('c')).toBe(true);
    });

    it('should handle Maps', () => {
      const map = new Map([['key1', 'value1'], ['key2', 'value2']]);
      service.savePreference('map', map);
      const loaded = service.loadPreference<Map<string, string>>('map');
      expect(loaded).toBeInstanceOf(Map);
      expect(loaded?.size).toBe(2);
      expect(loaded?.get('key1')).toBe('value1');
      expect(loaded?.get('key2')).toBe('value2');
    });

    it('should handle Dates', () => {
      const date = new Date('2025-10-26T12:00:00Z');
      service.savePreference('date', date);
      const loaded = service.loadPreference<Date>('date');
      expect(loaded).toBeInstanceOf(Date);
      expect(loaded?.toISOString()).toBe(date.toISOString());
    });

    it('should handle nested objects with Sets', () => {
      const nested = {
        hiddenRows: new Set(['id1', 'id2']),
        columns: ['col1', 'col2'],
        pageSize: 20
      };
      service.savePreference('nested', nested);
      const loaded = service.loadPreference<any>('nested');

      expect(loaded.hiddenRows).toBeInstanceOf(Set);
      expect(loaded.hiddenRows.has('id1')).toBe(true);
      expect(loaded.columns).toEqual(['col1', 'col2']);
      expect(loaded.pageSize).toBe(20);
    });
  });

  describe('Utility Methods', () => {
    it('should return all preference keys', () => {
      service.savePreference('key1', 'value1');
      service.savePreference('key2', 'value2');
      service.savePreference('key3', 'value3');

      const keys = service.getAllKeys();
      expect(keys.length).toBe(3);
      expect(keys).toContain('key1');
      expect(keys).toContain('key2');
      expect(keys).toContain('key3');
    });

    it('should check if preference exists', () => {
      service.savePreference('exists', 'value');

      expect(service.hasPreference('exists')).toBe(true);
      expect(service.hasPreference('notExists')).toBe(false);
    });

    it('should include timestamp when saving', () => {
      const beforeSave = Date.now();
      service.savePreference('test', 'value');
      const afterSave = Date.now();

      const json = localStorage.getItem('ac.user.preferences');
      expect(json).toBeTruthy();

      const stored = JSON.parse(json!);
      const timestamp = stored.preferences['test'].timestamp;

      expect(timestamp).toBeGreaterThanOrEqual(beforeSave);
      expect(timestamp).toBeLessThanOrEqual(afterSave);
    });
  });

  describe('Error Handling', () => {
    it('should handle localStorage quota exceeded gracefully', () => {
      // Mock localStorage.setItem to throw quota exceeded error
      spyOn(localStorage, 'setItem').and.throwError('QuotaExceededError');

      // Should not throw error
      expect(() => service.savePreference('key', 'value')).not.toThrow();
    });

    it('should handle corrupted localStorage data', () => {
      // Set invalid JSON
      localStorage.setItem('ac.user.preferences', 'invalid json');

      // Should return null instead of throwing
      expect(service.loadPreference('any')).toBeNull();
    });

    it('should handle missing version gracefully', () => {
      // Set data without version
      localStorage.setItem('ac.user.preferences', JSON.stringify({
        preferences: { key: { value: 'test', timestamp: Date.now() } }
      }));

      // Should return empty object (version migration)
      expect(service.loadPreference('key')).toBeNull();
    });
  });

  describe('Namespacing', () => {
    it('should support dot notation for namespacing', () => {
      service.savePreference('discover.columns', ['id', 'year']);
      service.savePreference('discover.hiddenRows', new Set(['row1']));
      service.savePreference('table.pageSize', 50);

      expect(service.loadPreference<string[]>('discover.columns')).toEqual(['id', 'year']);
      expect(service.loadPreference<Set<string>>('discover.hiddenRows')?.has('row1')).toBe(true);
      expect(service.loadPreference<number>('table.pageSize')).toBe(50);
    });

    it('should clear preferences within a namespace', () => {
      service.savePreference('discover.columns', ['id']);
      service.savePreference('discover.sort', 'year');
      service.savePreference('table.pageSize', 20);

      // Clear all discover.* preferences
      const allKeys = service.getAllKeys();
      allKeys.filter(key => key.startsWith('discover.')).forEach(key => {
        service.clearPreference(key);
      });

      expect(service.loadPreference<string[]>('discover.columns')).toBeNull();
      expect(service.loadPreference<string>('discover.sort')).toBeNull();
      expect(service.loadPreference<number>('table.pageSize')).toBe(20); // Should remain
    });
  });
});
