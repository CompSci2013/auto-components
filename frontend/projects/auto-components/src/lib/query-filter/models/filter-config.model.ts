import { FilterField } from './filter-field.model';

/**
 * FilterConfig - Configuration for the QueryFilterControl component
 *
 * Defines the overall layout and behavior of the filter control
 *
 * @example
 * ```typescript
 * const filterConfig: FilterConfig = {
 *   title: 'Search Filters',
 *   layout: 'horizontal',
 *   showClearButton: true,
 *   clearButtonText: 'Clear Filters',
 *   fields: [
 *     {
 *       key: 'manufacturer',
 *       label: 'Manufacturer',
 *       type: FilterFieldType.SELECT,
 *       placeholder: 'Select manufacturer',
 *       span: 8
 *     },
 *     {
 *       key: 'model',
 *       label: 'Model',
 *       type: FilterFieldType.SELECT,
 *       placeholder: 'Select model',
 *       span: 8,
 *       dependsOn: 'manufacturer'
 *     },
 *     {
 *       key: 'year_range',
 *       label: 'Year Range',
 *       type: FilterFieldType.NUMBER_RANGE,
 *       span: 8,
 *       rangeFromKey: 'year_min',
 *       rangeToKey: 'year_max'
 *     }
 *   ]
 * };
 * ```
 */
export interface FilterConfig {
  /**
   * Card title (displayed at top of filter section)
   * @default 'Filters'
   */
  title?: string;

  /**
   * Show the card title?
   * @default true
   */
  showTitle?: boolean;

  /**
   * Layout direction for fields
   * - horizontal: Fields flow left-to-right, wrapping to new rows
   * - vertical: Fields stack vertically
   * @default 'horizontal'
   */
  layout?: 'horizontal' | 'vertical';

  /**
   * Gutter size (spacing) between fields in pixels
   * @default 16
   */
  gutter?: number;

  /**
   * Show a "Clear Filters" button?
   * @default true
   */
  showClearButton?: boolean;

  /**
   * Text for the clear button
   * @default 'Clear Filters'
   */
  clearButtonText?: string;

  /**
   * Field definitions (what fields to show and how to configure them)
   */
  fields: FilterField[];

  /**
   * Apply filters on every change?
   * - true: Emit filtersChange immediately when any field changes
   * - false: Only emit when user clicks an "Apply" button
   * @default true (auto-apply)
   */
  autoApply?: boolean;

  /**
   * Show an "Apply" button?
   * Only relevant if autoApply is false
   * @default false
   */
  showApplyButton?: boolean;

  /**
   * Text for the apply button
   * @default 'Apply'
   */
  applyButtonText?: string;
}
