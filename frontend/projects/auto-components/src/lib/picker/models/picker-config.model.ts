import { PickerSelectionMode } from './picker-node.model';

/**
 * PickerConfig - Configuration for the PickerControl component
 *
 * Defines how the picker should behave, what features to enable,
 * and how to display the data.
 *
 * @example
 * ```typescript
 * const config: PickerConfig = {
 *   title: 'Select Manufacturer',
 *   showSearch: true,
 *   searchPlaceholder: 'Search manufacturers...',
 *   selectionMode: PickerSelectionMode.MULTIPLE,
 *   showCounts: true,
 *   maxHeight: '400px',
 *   expandable: true,
 *   autoExpandLevel: 0
 * };
 * ```
 */
export interface PickerConfig {
  /**
   * Title displayed at the top of the picker
   * If not provided or empty, no title is shown
   */
  title?: string;

  /**
   * Whether to show the title
   * @default true
   */
  showTitle?: boolean;

  /**
   * Whether to show search input
   * @default true
   */
  showSearch?: boolean;

  /**
   * Placeholder text for search input
   * @default 'Search...'
   */
  searchPlaceholder?: string;

  /**
   * Selection mode for the picker
   * @default PickerSelectionMode.MULTIPLE
   */
  selectionMode?: PickerSelectionMode;

  /**
   * Whether to show counts next to labels
   * @example 'Toyota (145)'
   * @default true
   */
  showCounts?: boolean;

  /**
   * Maximum height of the picker list
   * CSS height value (e.g., '400px', '50vh')
   * @default '400px'
   */
  maxHeight?: string;

  /**
   * Whether nodes are expandable/collapsible
   * Only relevant for hierarchical data
   * @default true
   */
  expandable?: boolean;

  /**
   * Auto-expand nodes up to this level
   * 0 = expand root nodes only
   * 1 = expand root and first level children
   * -1 = don't auto-expand any nodes
   * @default 0
   */
  autoExpandLevel?: number;

  /**
   * Whether to enable virtualization for large lists
   * Improves performance with thousands of items
   * @default false (enable when needed)
   */
  virtualScroll?: boolean;

  /**
   * Item height in pixels (required for virtual scroll)
   * @default 32
   */
  itemHeight?: number;

  /**
   * Whether to show "Select All" / "Clear All" buttons
   * Only relevant for MULTIPLE and HIERARCHICAL modes
   * @default true
   */
  showSelectAllButtons?: boolean;

  /**
   * Whether to show selected count summary
   * @example '3 items selected'
   * @default true
   */
  showSelectedCount?: boolean;

  /**
   * Custom CSS class to apply to the picker container
   */
  customClass?: string;

  /**
   * Key to use for option label
   * If your data uses a different property name
   * @default 'label'
   */
  labelKey?: string;

  /**
   * Key to use for option value
   * @default 'value'
   */
  valueKey?: string;

  /**
   * Key to use for option count
   * @default 'count'
   */
  countKey?: string;

  /**
   * Key to use for children array in hierarchical data
   * @default 'children'
   */
  childrenKey?: string;

  /**
   * Whether to highlight matching text during search
   * @default true
   */
  highlightMatches?: boolean;

  /**
   * Debounce time for search input (milliseconds)
   * @default 300
   */
  searchDebounce?: number;

  /**
   * Whether search is case sensitive
   * @default false
   */
  caseSensitiveSearch?: boolean;

  /**
   * Whether to allow deselection in SINGLE mode
   * If true, clicking selected item will deselect it
   * @default false
   */
  allowDeselect?: boolean;
}
