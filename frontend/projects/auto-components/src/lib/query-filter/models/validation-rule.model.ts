/**
 * ValidationRule - Defines validation rules for filter fields
 *
 * Supports common validation types plus custom validators
 *
 * @example
 * ```typescript
 * // Required field
 * { type: 'required', message: 'This field is required' }
 *
 * // Minimum value
 * { type: 'min', value: 1900, message: 'Year must be 1900 or later' }
 *
 * // Custom validation
 * {
 *   type: 'custom',
 *   message: 'From Year cannot be greater than To Year',
 *   validator: (value, allFilters) => {
 *     return !allFilters.year_min || !allFilters.year_max ||
 *            allFilters.year_min <= allFilters.year_max;
 *   }
 * }
 * ```
 */
export interface ValidationRule {
  /**
   * Type of validation to perform
   */
  type: 'required' | 'min' | 'max' | 'pattern' | 'custom';

  /**
   * Value for min/max/pattern validators
   */
  value?: any;

  /**
   * Error message to display when validation fails
   */
  message: string;

  /**
   * Custom validator function
   * @param value - Current field value
   * @param allFilters - All current filter values
   * @returns true if valid, false if invalid
   */
  validator?: (value: any, allFilters: Record<string, any>) => boolean;
}
