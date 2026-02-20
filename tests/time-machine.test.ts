import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { travel, returnToPresent, getOffset, isActive, getMode, save, restore } from '../src/index';

describe('time-machine-js', () => {
  // Capture native Date.now behavior for comparison
  const isBound = (fn: Function) => fn.name.startsWith('bound ') || fn.toString().includes('[native code]');

  beforeEach(() => {
    returnToPresent();
  });

  afterEach(() => {
    returnToPresent();
  });

  it('should be inactive by default', () => {
    expect(isActive()).toBe(false);
    expect(getOffset()).toBe(null);
    expect(getMode()).toBe(null);
  });

  it('should travel to a frozen point in time', () => {
    const target = new Date('2025-01-01T00:00:00Z').getTime();
    travel(target, 'frozen');

    expect(isActive()).toBe(true);
    expect(Date.now()).toBe(target);
    expect(getOffset()).toBe(target);
    expect(getMode()).toBe('frozen');
  });

  it('should travel to a flowing point in time', async () => {
    const realNow = Date.now();
    const target = realNow + 100000;
    const expectedOffset = target - realNow;

    travel(target, 'flowing');

    expect(isActive()).toBe(true);
    expect(Math.abs(Date.now() - target)).toBeLessThan(100);
    expect(Math.abs((getOffset() as number) - expectedOffset)).toBeLessThan(100);
    expect(getMode()).toBe('flowing');

    // Flowing test: check that time advances
    const start = Date.now();
    await new Promise(r => setTimeout(r, 50));
    const end = Date.now();
    
    expect(end - start).toBeGreaterThanOrEqual(40);
  });

  it('should return to present', () => {
    const target = new Date('2025-01-01T00:00:00Z').getTime();
    travel(target, 'frozen');
    expect(isActive()).toBe(true);

    returnToPresent();
    expect(isActive()).toBe(false);
    expect(getOffset()).toBe(null);
    
    // We check if it returns something that looks like current time
    expect(Math.abs(Date.now() - new Date().getTime())).toBeLessThan(100);
  });

  describe('persistence', () => {
    const mockLocalStorage = (() => {
      let store: Record<string, string> = {};
      return {
        getItem: (key: string) => store[key] || null,
        setItem: (key: string, value: string) => { store[key] = value; },
        removeItem: (key: string) => { delete store[key]; },
        clear: () => { store = {}; }
      };
    })();

    beforeEach(() => {
      // @ts-ignore
      global.localStorage = mockLocalStorage;
      mockLocalStorage.clear();
    });

    afterEach(() => {
      // @ts-ignore
      delete global.localStorage;
    });

    it('should save and restore frozen state', () => {
      const target = Date.now() + 50000;
      travel(target, 'frozen');
      save('test-key');

      returnToPresent();
      expect(isActive()).toBe(false);

      const restored = restore('test-key');
      expect(restored).toBe(true);
      expect(isActive()).toBe(true);
      expect(Date.now()).toBe(target);
    });

    it('should save and restore flowing state', async () => {
      const target = Date.now() + 100000;
      
      travel(target, 'flowing');
      const originalOffset = getOffset() as number;
      save();

      returnToPresent();
      
      // Real time passes
      await new Promise(r => setTimeout(r, 50));
      
      const restored = restore();
      expect(restored).toBe(true);
      expect(isActive()).toBe(true);
      
      // Offset should be preserved
      expect(Math.abs((getOffset() as number) - originalOffset)).toBeLessThan(10);
    });

    it('should return false if no state found', () => {
      expect(restore('non-existent')).toBe(false);
    });
  });

  describe('Node.js compatibility', () => {
    it('should not throw when localStorage is undefined', () => {
      // @ts-ignore
      const oldLS = global.localStorage;
      // @ts-ignore
      delete global.localStorage;

      expect(() => save()).not.toThrow();
      expect(restore()).toBe(false);

      // Restore it
      // @ts-ignore
      global.localStorage = oldLS;
    });
  });
});
