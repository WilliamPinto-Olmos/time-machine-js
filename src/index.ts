/**
 * The reference to the native Date.now method.
 * Captured at module import time to ensure we always have access to real time.
 */
const _realDateNow = Date.now.bind(Date);

/**
 * Valid modes for the time machine.
 * - 'flowing': Time continues to advance normally but from a specified offset.
 * - 'frozen': Time remains fixed at the specify timestamp.
 */
export type TimeMachineMode = 'flowing' | 'frozen';

/**
 * Internal state of the time machine.
 */
interface TimeMachineState {
  isActive: boolean;
  mode: TimeMachineMode | null;
  offset: number | null;
  frozenTimestamp: number | null;
}

const state: TimeMachineState = {
  isActive: false,
  mode: null,
  offset: null,
  frozenTimestamp: null,
};

/**
 * Monkey-patches Date.now() to simulate a different point in time.
 * 
 * @param timestamp - The Unix timestamp in milliseconds to travel to.
 * @param mode - The mode of travel: 'flowing' or 'frozen'.
 * 
 * @example
 * travel(new Date('2025-01-01').getTime(), 'frozen');
 */
export function travel(timestamp: number, mode: TimeMachineMode): void {
  state.isActive = true;
  state.mode = mode;

  if (mode === 'frozen') {
    state.frozenTimestamp = timestamp;
    state.offset = null;
    Date.now = () => state.frozenTimestamp as number;
  } else {
    state.frozenTimestamp = null;
    state.offset = timestamp - _realDateNow();
    Date.now = () => _realDateNow() + (state.offset as number);
  }
}

/**
 * Restores the original Date.now and clears the internal state.
 */
export function returnToPresent(): void {
  state.isActive = false;
  state.mode = null;
  state.offset = null;
  state.frozenTimestamp = null;
  Date.now = _realDateNow;
}

/**
 * Returns the current offset in milliseconds when in 'flowing' mode,
 * the frozen timestamp when in 'frozen' mode, or null if inactive.
 * 
 * @returns The offset, frozen timestamp, or null.
 */
export function getOffset(): number | null {
  if (!state.isActive) return null;
  return state.mode === 'frozen' ? state.frozenTimestamp : state.offset;
}

/**
 * Returns whether the time machine is currently active.
 * 
 * @returns True if active, false otherwise.
 */
export function isActive(): boolean {
  return state.isActive;
}

/**
 * Returns the current mode of the time machine.
 * 
 * @returns 'flowing', 'frozen', or null if inactive.
 */
export function getMode(): TimeMachineMode | null {
  return state.mode;
}

/**
 * Persistence state structure for browser storage.
 */
interface SavedState {
  mode: TimeMachineMode;
  value: number;
}

/**
 * Saves the current time machine state to localStorage (browser only).
 * 
 * @param storageKey - The key to use in localStorage. Defaults to '__timeMachine__'.
 */
export function save(storageKey: string = '__timeMachine__'): void {
  if (typeof localStorage === 'undefined' || !state.isActive) return;

  const savedState: SavedState = {
    mode: state.mode as TimeMachineMode,
    value: (state.mode === 'frozen' ? state.frozenTimestamp : state.offset) as number,
  };

  localStorage.setItem(storageKey, JSON.stringify(savedState));
}

/**
 * Restores the time machine state from localStorage (browser only).
 * 
 * @param storageKey - The key to search for in localStorage. Defaults to '__timeMachine__'.
 * @returns True if state was found and restored, false otherwise.
 */
export function restore(storageKey: string = '__timeMachine__'): boolean {
  if (typeof localStorage === 'undefined') return false;

  const data = localStorage.getItem(storageKey);
  if (!data) return false;

  try {
    const savedState: SavedState = JSON.parse(data);
    
    if (savedState.mode === 'frozen') {
      travel(savedState.value, 'frozen');
    } else {
      // Restore flowing mode using the saved offset
      // Target timestamp = current real time + offset
      const targetTimestamp = _realDateNow() + savedState.value;
      travel(targetTimestamp, 'flowing');
    }
    
    return true;
  } catch {
    return false;
  }
}
