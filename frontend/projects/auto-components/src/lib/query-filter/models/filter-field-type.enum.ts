/**
 * FilterFieldType - Supported field types for QueryFilterControl
 *
 * Each type renders a different UI control:
 * - TEXT: Simple text input
 * - NUMBER: Number input
 * - SELECT: Single-select dropdown
 * - MULTI_SELECT: Multi-select dropdown with checkboxes
 * - DATE: Date picker
 * - DATE_RANGE: Date range picker (from/to)
 * - NUMBER_RANGE: Number range (from/to) - useful for year ranges, price ranges, etc.
 * - CHECKBOX: Single checkbox
 * - RADIO: Radio button group
 */
export enum FilterFieldType {
  TEXT = 'text',
  NUMBER = 'number',
  SELECT = 'select',
  MULTI_SELECT = 'multi-select',
  DATE = 'date',
  DATE_RANGE = 'date-range',
  NUMBER_RANGE = 'number-range',
  CHECKBOX = 'checkbox',
  RADIO = 'radio'
}
