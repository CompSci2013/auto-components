/**
 * Sort direction
 */
export type SortDirection = 'asc' | 'desc' | null;

/**
 * SortState - Tracks sorting state for a single column
 *
 * @example
 * ```typescript
 * const sort: SortState = {
 *   column: 'lastName',
 *   direction: 'asc',
 *   priority: 0
 * };
 * ```
 */
export interface SortState {
  /**
   * Column key being sorted
   */
  column: string;

  /**
   * Sort direction
   * null means no sort applied
   */
  direction: SortDirection;

  /**
   * Sort priority for multi-column sorting
   * Lower number = higher priority
   * @default 0
   */
  priority?: number;
}
