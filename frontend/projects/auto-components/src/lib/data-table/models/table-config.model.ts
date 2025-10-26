/**
 * Selection mode for row selection
 */
export enum SelectionMode {
  NONE = 'none',
  SINGLE = 'single',
  MULTIPLE = 'multiple'
}

/**
 * Pagination position
 */
export enum PaginationPosition {
  TOP = 'top',
  BOTTOM = 'bottom',
  BOTH = 'both'
}

/**
 * TableConfig - Overall configuration for the DataTable component
 *
 * Controls table-wide behavior, features, and appearance.
 *
 * @example
 * ```typescript
 * const config: TableConfig = {
 *   title: 'Vehicle Inventory',
 *   showSearch: true,
 *   showColumnManager: true,
 *   showExport: true,
 *   selectionMode: SelectionMode.MULTIPLE,
 *   pageSize: 20,
 *   pageSizeOptions: [10, 20, 50, 100]
 * };
 * ```
 */
export interface TableConfig {
  /**
   * Table title displayed in header
   */
  title?: string;

  /**
   * Whether to show table title
   * @default true
   */
  showTitle?: boolean;

  /**
   * Whether to show global search input
   * @default true
   */
  showSearch?: boolean;

  /**
   * Global search placeholder text
   * @default 'Search...'
   */
  searchPlaceholder?: string;

  /**
   * Debounce time for search input (ms)
   * @default 300
   */
  searchDebounce?: number;

  /**
   * Whether to show column manager (show/hide columns)
   * @default true
   */
  showColumnManager?: boolean;

  /**
   * Whether to show export button
   * @default true
   */
  showExport?: boolean;

  /**
   * Export formats to enable
   * @default ['csv', 'excel', 'pdf']
   */
  exportFormats?: Array<'csv' | 'excel' | 'pdf' | 'json'>;

  /**
   * Row selection mode
   * @default SelectionMode.NONE
   */
  selectionMode?: SelectionMode;

  /**
   * Whether to show row index column
   * @default false
   */
  showRowIndex?: boolean;

  /**
   * Whether to enable pagination
   * @default true
   */
  pagination?: boolean;

  /**
   * Pagination position
   * @default PaginationPosition.BOTTOM
   */
  paginationPosition?: PaginationPosition;

  /**
   * Current page number (1-indexed)
   * @default 1
   */
  page?: number;

  /**
   * Number of rows per page
   * @default 20
   */
  pageSize?: number;

  /**
   * Page size options for dropdown
   * @default [10, 20, 50, 100]
   */
  pageSizeOptions?: number[];

  /**
   * Whether to use frontend pagination (vs backend)
   * @default true
   */
  frontendPagination?: boolean;

  /**
   * Whether to use frontend sorting (vs backend)
   * @default true
   */
  frontendSorting?: boolean;

  /**
   * Whether to use frontend filtering (vs backend)
   * @default true
   */
  frontendFiltering?: boolean;

  /**
   * Whether to enable multi-column sorting
   * Hold Shift + click column header
   * @default false
   */
  multiSort?: boolean;

  /**
   * Whether to enable virtual scrolling
   * Improves performance for large datasets
   * @default false
   */
  virtualScroll?: boolean;

  /**
   * Row height for virtual scroll (px)
   * @default 48
   */
  rowHeight?: number;

  /**
   * Table height for virtual scroll
   * @example '500px', '70vh'
   */
  tableHeight?: string;

  /**
   * Whether to show loading indicator
   * @default false
   */
  loading?: boolean;

  /**
   * Loading text to display
   * @default 'Loading...'
   */
  loadingText?: string;

  /**
   * Whether to show borders
   * @default true
   */
  bordered?: boolean;

  /**
   * Whether to show row hover effect
   * @default true
   */
  hoverable?: boolean;

  /**
   * Whether rows are striped (alternating colors)
   * @default false
   */
  striped?: boolean;

  /**
   * Table size (affects padding and font size)
   * @default 'default'
   */
  size?: 'small' | 'default' | 'large';

  /**
   * Whether table is responsive (horizontal scroll on small screens)
   * @default true
   */
  responsive?: boolean;

  /**
   * Custom CSS class for table container
   */
  customClass?: string;

  /**
   * Empty state message when no data
   * @default 'No data available'
   */
  emptyMessage?: string;

  /**
   * Whether to enable column reordering via drag-and-drop
   * @default true
   */
  columnReordering?: boolean;

  /**
   * Whether to enable column resizing
   * @default true
   */
  columnResizing?: boolean;

  /**
   * Whether to persist table state to localStorage
   * Persists: column visibility, order, widths, sorting, filters
   * @default false
   */
  persistState?: boolean;

  /**
   * Storage key for persisted state
   * @default 'ac-datatable-state'
   */
  stateStorageKey?: string;

  /**
   * Whether to show row actions column
   * @default false
   */
  showRowActions?: boolean;

  /**
   * Position of row actions column
   * @default 'right'
   */
  rowActionsPosition?: 'left' | 'right';

  /**
   * Custom row CSS class function
   * @param row - Row data
   * @param index - Row index
   * @returns CSS class string
   */
  rowClass?: (row: any, index: number) => string;

  /**
   * Custom row click handler
   * @param row - Clicked row data
   * @param index - Row index
   */
  onRowClick?: (row: any, index: number) => void;

  /**
   * Custom row double-click handler
   * @param row - Double-clicked row data
   * @param index - Row index
   */
  onRowDoubleClick?: (row: any, index: number) => void;
}
