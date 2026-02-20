/**
 * Valid modes for the time machine.
 * - 'flowing': Time continues to advance normally but from a specified offset.
 * - 'frozen': Time remains fixed at the specify timestamp.
 */
type TimeMachineMode = 'flowing' | 'frozen';
/**
 * Monkey-patches Date.now() to simulate a different point in time.
 *
 * @param timestamp - The Unix timestamp in milliseconds to travel to.
 * @param mode - The mode of travel: 'flowing' or 'frozen'.
 *
 * @example
 * travel(new Date('2025-01-01').getTime(), 'frozen');
 */
declare function travel(timestamp: number, mode: TimeMachineMode): void;
/**
 * Restores the original Date.now and clears the internal state.
 */
declare function returnToPresent(): void;
/**
 * Returns the current offset in milliseconds when in 'flowing' mode,
 * the frozen timestamp when in 'frozen' mode, or null if inactive.
 *
 * @returns The offset, frozen timestamp, or null.
 */
declare function getOffset(): number | null;
/**
 * Returns whether the time machine is currently active.
 *
 * @returns True if active, false otherwise.
 */
declare function isActive(): boolean;
/**
 * Returns the current mode of the time machine.
 *
 * @returns 'flowing', 'frozen', or null if inactive.
 */
declare function getMode(): TimeMachineMode | null;
/**
 * Saves the current time machine state to localStorage (browser only).
 *
 * @param storageKey - The key to use in localStorage. Defaults to '__timeMachine__'.
 */
declare function save(storageKey?: string): void;
/**
 * Restores the time machine state from localStorage (browser only).
 *
 * @param storageKey - The key to search for in localStorage. Defaults to '__timeMachine__'.
 * @returns True if state was found and restored, false otherwise.
 */
declare function restore(storageKey?: string): boolean;

export { type TimeMachineMode, getMode, getOffset, isActive, restore, returnToPresent, save, travel };
