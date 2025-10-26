import { PickerOption } from './picker-option.model';

/**
 * PickerNode - Tree node for hierarchical data structure
 *
 * Represents a node in the picker tree that can have children,
 * support expansion/collapse, and track selection state.
 *
 * @example
 * ```typescript
 * const manufacturerNode: PickerNode = {
 *   option: { label: 'Toyota', value: 'toyota', count: 145 },
 *   children: [
 *     { option: { label: 'Camry', value: 'camry', count: 45 } },
 *     { option: { label: 'Corolla', value: 'corolla', count: 52 } }
 *   ],
 *   expanded: true,
 *   level: 0
 * };
 * ```
 */
export interface PickerNode {
  /**
   * The option data for this node
   */
  option: PickerOption;

  /**
   * Child nodes (for hierarchical data)
   * Empty array or undefined for leaf nodes
   */
  children?: PickerNode[];

  /**
   * Parent node reference (set during tree building)
   * Null for root nodes
   */
  parent?: PickerNode | null;

  /**
   * Whether this node is expanded (showing children)
   * Only relevant if node has children
   */
  expanded?: boolean;

  /**
   * Whether this node is selected
   */
  selected?: boolean;

  /**
   * Partial selection state (some but not all children selected)
   * Used for tree selection with checkboxes
   */
  indeterminate?: boolean;

  /**
   * Tree depth level (0 for root)
   * Used for indentation and styling
   */
  level: number;

  /**
   * Whether this node matches current search filter
   * Used for search/filter functionality
   */
  visible?: boolean;

  /**
   * Whether this node has any visible descendants
   * Used during search to show parent nodes if children match
   */
  hasVisibleChildren?: boolean;
}

/**
 * Selection mode for the picker
 */
export enum PickerSelectionMode {
  /**
   * Allow only one selection at a time
   */
  SINGLE = 'single',

  /**
   * Allow multiple selections (independent)
   */
  MULTIPLE = 'multiple',

  /**
   * Allow multiple selections with parent-child relationship
   * Selecting parent selects all children, etc.
   */
  HIERARCHICAL = 'hierarchical'
}
