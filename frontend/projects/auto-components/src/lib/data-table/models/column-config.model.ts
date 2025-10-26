/**
 * Column data types for appropriate filtering and formatting
 */
export enum ColumnDataType {
  TEXT = 'text',
  NUMBER = 'number',
  DATE = 'date',
  BOOLEAN = 'boolean',
  CUSTOM = 'custom'
}

/**
 * Column alignment options
 */
export enum ColumnAlignment {
  LEFT = 'left',
  CENTER = 'center',
  RIGHT = 'right'
}

/**
 * Filter type for column filtering
 */
export enum ColumnFilterType {
  TEXT = 'text',
  NUMBER = 'number',
  SELECT = 'select',
  DATE_RANGE = 'date-range',
  NUMBER_RANGE = 'number-range',
  CUSTOM = 'custom'
}

/**
 * ColumnConfig - Configuration for individual table columns
 *
 * Defines behavior, appearance, and capabilities of each column
 * in the DataTable component.
 *
 * @example
 * ```typescript
 * const column: ColumnConfig = {
 *   key: 'name',
 *   title: 'Name',
 *   dataType: ColumnDataType.TEXT,
 *   width: '200px',
 *   sortable: true,
 *   filterable: true,
 *   visible: true,
 *   resizable: true
 * };
 * ```
 */
export interface ColumnConfig {
  /**
   * Unique key for the column (maps to data property)
   * @example 'firstName', 'email', 'createdAt'
   */
  key: string;

  /**
   * Display title for column header
   * @example 'First Name', 'Email Address'
   */
  title: string;

  /**
   * Data type for appropriate filtering and formatting
   * @default ColumnDataType.TEXT
   */
  dataType?: ColumnDataType;

  /**
   * Column width (CSS width value)
   * @example '200px', '20%', 'auto'
   * @default 'auto'
   */
  width?: string;

  /**
   * Minimum width for resizable columns
   * @default '50px'
   */
  minWidth?: string;

  /**
   * Maximum width for resizable columns
   */
  maxWidth?: string;

  /**
   * Text alignment in column cells
   * @default ColumnAlignment.LEFT
   */
  align?: ColumnAlignment;

  /**
   * Whether column is sortable
   * @default true
   */
  sortable?: boolean;

  /**
   * Whether column is filterable
   * @default true
   */
  filterable?: boolean;

  /**
   * Filter type for this column
   * Auto-detected from dataType if not specified
   */
  filterType?: ColumnFilterType;

  /**
   * Filter options for SELECT filter type
   */
  filterOptions?: Array<{ label: string; value: any }>;

  /**
   * Whether column is visible
   * @default true
   */
  visible?: boolean;

  /**
   * Whether column can be hidden by user
   * @default true
   */
  hideable?: boolean;

  /**
   * Whether column is resizable
   * @default true
   */
  resizable?: boolean;

  /**
   * Whether column is pinned (left or right)
   * Pinned columns stay fixed during horizontal scroll
   */
  pinned?: 'left' | 'right';

  /**
   * Custom cell renderer function
   * Receives cell value and entire row data
   * @param value - The cell value
   * @param row - The entire row data object
   * @returns HTML string or display value
   */
  cellRenderer?: (value: any, row: any) => string | any;

  /**
   * Custom sort comparator function
   * @param a - First value to compare
   * @param b - Second value to compare
   * @param direction - Sort direction ('asc' or 'desc')
   * @returns Comparison result (-1, 0, 1)
   */
  sortComparator?: (a: any, b: any, direction: 'asc' | 'desc') => number;

  /**
   * Custom filter predicate function
   * @param value - Cell value
   * @param filterValue - Filter input value
   * @param row - Entire row data
   * @returns true if row should be included
   */
  filterPredicate?: (value: any, filterValue: any, row: any) => boolean;

  /**
   * CSS class to apply to column cells
   */
  cellClass?: string;

  /**
   * CSS class to apply to column header
   */
  headerClass?: string;

  /**
   * Tooltip text for column header
   */
  tooltip?: string;

  /**
   * Whether column is frozen (synonym for pinned)
   * @deprecated Use pinned instead
   */
  frozen?: boolean;

  /**
   * Column order/position
   * Used for column reordering
   */
  order?: number;

  /**
   * Whether to show ellipsis for overflow text
   * @default true
   */
  ellipsis?: boolean;
}
