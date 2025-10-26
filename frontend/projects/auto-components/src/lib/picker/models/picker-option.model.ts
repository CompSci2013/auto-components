/**
 * PickerOption - Individual selectable item in the picker
 *
 * Represents a single selectable item that can be displayed
 * with a label, value, and optional count.
 */
export interface PickerOption {
  /**
   * Display label for the option
   * @example 'Toyota', 'Sedan', 'Red'
   */
  label: string;

  /**
   * Value to be used when option is selected
   * Can be any type depending on use case
   * @example 'toyota', 'sedan', '#ff0000'
   */
  value: any;

  /**
   * Optional count to display next to the label
   * Useful for showing number of items in this category
   * @example 145 (for "Toyota (145)")
   */
  count?: number;

  /**
   * Optional disabled state
   * When true, option cannot be selected
   */
  disabled?: boolean;

  /**
   * Optional data payload
   * Can store additional metadata about the option
   */
  data?: any;
}
