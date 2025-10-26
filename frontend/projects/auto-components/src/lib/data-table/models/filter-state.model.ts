/**
 * FilterState - Tracks filtering state for a single column
 *
 * @example
 * ```typescript
 * const filter: FilterState = {
 *   column: 'status',
 *   value: 'active',
 *   operator: 'equals'
 * };
 * ```
 */
export interface FilterState {
  /**
   * Column key being filtered
   */
  column: string;

  /**
   * Filter value
   * Can be string, number, date, array, or range object
   */
  value: any;

  /**
   * Filter operator
   * @default 'contains'
   */
  operator?: FilterOperator;
}

/**
 * Filter operators for different data types
 */
export enum FilterOperator {
  // Text operators
  CONTAINS = 'contains',
  NOT_CONTAINS = 'not-contains',
  EQUALS = 'equals',
  NOT_EQUALS = 'not-equals',
  STARTS_WITH = 'starts-with',
  ENDS_WITH = 'ends-with',

  // Number operators
  GREATER_THAN = 'greater-than',
  GREATER_THAN_OR_EQUAL = 'greater-than-or-equal',
  LESS_THAN = 'less-than',
  LESS_THAN_OR_EQUAL = 'less-than-or-equal',
  BETWEEN = 'between',

  // Date operators
  BEFORE = 'before',
  AFTER = 'after',
  BETWEEN_DATES = 'between-dates',

  // Array operators
  IN = 'in',
  NOT_IN = 'not-in',

  // Boolean operators
  IS_TRUE = 'is-true',
  IS_FALSE = 'is-false',

  // Null operators
  IS_NULL = 'is-null',
  IS_NOT_NULL = 'is-not-null'
}
