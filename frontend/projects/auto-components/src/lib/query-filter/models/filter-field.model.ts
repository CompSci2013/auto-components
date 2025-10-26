import { FilterFieldType } from './filter-field-type.enum';
import { ValidationRule } from './validation-rule.model';

/**
 * FilterField - Configuration for a single filter field
 *
 * Defines how a filter field should render and behave
 *
 * @example
 * ```typescript
 * // Simple text field
 * {
 *   key: 'search',
 *   label: 'Search',
 *   type: FilterFieldType.TEXT,
 *   placeholder: 'Search vehicles...',
 *   span: 24
 * }
 *
 * // Dropdown with dependency
 * {
 *   key: 'model',
 *   label: 'Model',
 *   type: FilterFieldType.SELECT,
 *   placeholder: 'Select model',
 *   span: 8,
 *   dependsOn: 'manufacturer',  // Disabled until manufacturer is selected
 *   required: false
 * }
 *
 * // Number range with validation
 * {
 *   key: 'year_range',
 *   label: 'Year Range',
 *   type: FilterFieldType.NUMBER_RANGE,
 *   span: 8,
 *   validation: [
 *     {
 *       type: 'custom',
 *       message: 'From Year cannot be greater than To Year',
 *       validator: (value, filters) => {
 *         return !filters.year_min || !filters.year_max ||
 *                filters.year_min <= filters.year_max;
 *       }
 *     }
 *   ]
 * }
 * ```
 */
export interface FilterField {
  /**
   * Unique key for this field (used in filter object)
   * @example 'manufacturer', 'year_min', 'body_class'
   */
  key: string;

  /**
   * Display label for the field
   * @example 'Manufacturer', 'Year Range', 'Body Class'
   */
  label: string;

  /**
   * Field type (determines which UI control to render)
   */
  type: FilterFieldType;

  /**
   * Placeholder text for the input/select
   * @example 'Select manufacturer', 'Enter year'
   */
  placeholder?: string;

  /**
   * Column span (1-24) for responsive grid layout
   * @default 8 (3 fields per row on desktop)
   */
  span?: number;

  /**
   * Is this field required?
   * @default false
   */
  required?: boolean;

  /**
   * Is this field disabled?
   * @default false
   */
  disabled?: boolean;

  /**
   * Field key that this field depends on
   * If specified, this field will be disabled until the dependency field has a value
   * @example 'manufacturer' - model field depends on manufacturer being selected
   */
  dependsOn?: string;

  /**
   * Validation rules for this field
   */
  validation?: ValidationRule[];

  /**
   * For NUMBER_RANGE type: suffix text for "from" field
   * @example 'From Year' for year range
   */
  rangeFromLabel?: string;

  /**
   * For NUMBER_RANGE type: suffix text for "to" field
   * @example 'To Year' for year range
   */
  rangeToLabel?: string;

  /**
   * For NUMBER_RANGE type: the key for the "from" value
   * @example 'year_min' for year range
   */
  rangeFromKey?: string;

  /**
   * For NUMBER_RANGE type: the key for the "to" value
   * @example 'year_max' for year range
   */
  rangeToKey?: string;

  /**
   * Default value for this field
   */
  defaultValue?: any;

  /**
   * For SELECT/MULTI_SELECT: option label field name
   * @default 'label'
   */
  optionLabelKey?: string;

  /**
   * For SELECT/MULTI_SELECT: option value field name
   * @default 'value'
   */
  optionValueKey?: string;
}
