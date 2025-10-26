import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  OnChanges,
  SimpleChanges
} from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import {
  PickerConfig,
  PickerNode,
  PickerOption,
  PickerSelectionMode
} from './models';

/**
 * PickerComponent - Hierarchical multi-select picker
 *
 * A flexible picker component that supports:
 * - Hierarchical data (parent-child relationships)
 * - Multiple selection modes (single, multiple, hierarchical)
 * - Search/filter functionality
 * - Expandable/collapsible tree nodes
 * - Optional virtualization for large datasets
 * - Customizable display options
 *
 * @example
 * ```html
 * <ac-picker
 *   [config]="pickerConfig"
 *   [data]="manufacturerData"
 *   [selectedValues]="selectedManufacturers"
 *   (selectionChange)="onSelectionChange($event)">
 * </ac-picker>
 * ```
 */
@Component({
  selector: 'ac-picker',
  templateUrl: './picker.component.html',
  styleUrls: ['./picker.component.css']
})
export class PickerComponent implements OnInit, OnChanges {
  /**
   * Picker configuration
   */
  @Input() config: PickerConfig = {};

  /**
   * Data to display in the picker
   * Can be flat array or hierarchical tree
   */
  @Input() data: any[] = [];

  /**
   * Currently selected values
   * Array of values matching option.value
   */
  @Input() selectedValues: any[] = [];

  /**
   * Emits when selection changes
   * Returns array of selected option values
   */
  @Output() selectionChange = new EventEmitter<any[]>();

  /**
   * Emits when selection changes (full node objects)
   * Returns array of selected PickerNode objects
   */
  @Output() nodesChange = new EventEmitter<PickerNode[]>();

  /**
   * Search query
   */
  searchQuery = '';

  /**
   * Search subject for debouncing
   */
  private searchSubject = new Subject<string>();

  /**
   * Built tree nodes
   */
  nodes: PickerNode[] = [];

  /**
   * Flattened list of all nodes (for rendering)
   */
  flatNodes: PickerNode[] = [];

  /**
   * Visible nodes after search filtering
   */
  visibleNodes: PickerNode[] = [];

  /**
   * Expose PickerSelectionMode enum to template
   */
  PickerSelectionMode = PickerSelectionMode;

  ngOnInit(): void {
    // Initialize defaults
    this.initializeDefaults();

    // Setup search debouncing
    this.searchSubject
      .pipe(
        debounceTime(this.config.searchDebounce || 300),
        distinctUntilChanged()
      )
      .subscribe(query => {
        this.searchQuery = query;
        this.filterNodes();
      });

    // Build initial tree
    this.buildTree();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.buildTree();
    }

    if (changes['selectedValues']) {
      this.updateSelectionState();
    }
  }

  /**
   * Initialize default configuration values
   */
  private initializeDefaults(): void {
    this.config = {
      showTitle: this.config.showTitle !== false,
      showSearch: this.config.showSearch !== false,
      searchPlaceholder: this.config.searchPlaceholder || 'Search...',
      selectionMode: this.config.selectionMode || PickerSelectionMode.MULTIPLE,
      showCounts: this.config.showCounts !== false,
      maxHeight: this.config.maxHeight || '400px',
      expandable: this.config.expandable !== false,
      autoExpandLevel: this.config.autoExpandLevel ?? 0,
      virtualScroll: this.config.virtualScroll || false,
      itemHeight: this.config.itemHeight || 32,
      showSelectAllButtons: this.config.showSelectAllButtons !== false,
      showSelectedCount: this.config.showSelectedCount !== false,
      labelKey: this.config.labelKey || 'label',
      valueKey: this.config.valueKey || 'value',
      countKey: this.config.countKey || 'count',
      childrenKey: this.config.childrenKey || 'children',
      highlightMatches: this.config.highlightMatches !== false,
      searchDebounce: this.config.searchDebounce || 300,
      caseSensitiveSearch: this.config.caseSensitiveSearch || false,
      allowDeselect: this.config.allowDeselect || false,
      ...this.config
    };
  }

  /**
   * Build tree structure from input data
   */
  private buildTree(): void {
    if (!this.data || this.data.length === 0) {
      this.nodes = [];
      this.flatNodes = [];
      this.visibleNodes = [];
      return;
    }

    // Convert data to PickerNodes
    this.nodes = this.buildNodesFromData(this.data, null, 0);

    // Flatten tree for rendering
    this.flattenTree();

    // Apply initial selection
    this.updateSelectionState();

    // Apply search filter if active
    if (this.searchQuery) {
      this.filterNodes();
    } else {
      this.visibleNodes = [...this.flatNodes];
    }
  }

  /**
   * Recursively build PickerNode tree from data
   */
  private buildNodesFromData(
    items: any[],
    parent: PickerNode | null,
    level: number
  ): PickerNode[] {
    return items.map(item => {
      const option: PickerOption = {
        label: item[this.config.labelKey!] || item.label,
        value: item[this.config.valueKey!] || item.value,
        count: item[this.config.countKey!] || item.count,
        disabled: item.disabled,
        data: item
      };

      const node: PickerNode = {
        option,
        parent,
        level,
        expanded: level <= (this.config.autoExpandLevel ?? 0),
        selected: false,
        indeterminate: false,
        visible: true,
        hasVisibleChildren: false
      };

      // Build children if they exist
      const children = item[this.config.childrenKey!] || item.children;
      if (children && Array.isArray(children) && children.length > 0) {
        node.children = this.buildNodesFromData(children, node, level + 1);
      }

      return node;
    });
  }

  /**
   * Flatten tree into array for rendering
   */
  private flattenTree(): void {
    this.flatNodes = [];
    this.flattenNodes(this.nodes);
  }

  /**
   * Recursively flatten nodes
   */
  private flattenNodes(nodes: PickerNode[]): void {
    for (const node of nodes) {
      this.flatNodes.push(node);
      if (node.children && node.expanded) {
        this.flattenNodes(node.children);
      }
    }
  }

  /**
   * Update selection state based on selectedValues input
   */
  private updateSelectionState(): void {
    if (!this.selectedValues) {
      return;
    }

    const selectedSet = new Set(this.selectedValues);

    // Reset all selections
    this.flatNodes.forEach(node => {
      node.selected = selectedSet.has(node.option.value);
      node.indeterminate = false;
    });

    // Update indeterminate states for hierarchical mode
    if (this.config.selectionMode === PickerSelectionMode.HIERARCHICAL) {
      this.updateIndeterminateStates(this.nodes);
    }
  }

  /**
   * Update indeterminate states for parent nodes
   */
  private updateIndeterminateStates(nodes: PickerNode[]): void {
    for (const node of nodes) {
      if (node.children && node.children.length > 0) {
        // Recursively update children first
        this.updateIndeterminateStates(node.children);

        // Count selected and indeterminate children
        const childStates = node.children.map(child => ({
          selected: child.selected,
          indeterminate: child.indeterminate
        }));

        const allSelected = childStates.every(s => s.selected);
        const someSelected = childStates.some(s => s.selected || s.indeterminate);

        if (allSelected) {
          node.selected = true;
          node.indeterminate = false;
        } else if (someSelected) {
          node.selected = false;
          node.indeterminate = true;
        } else {
          node.selected = false;
          node.indeterminate = false;
        }
      }
    }
  }

  /**
   * Handle search input
   */
  onSearchInput(query: string): void {
    this.searchSubject.next(query);
  }

  /**
   * Filter nodes based on search query
   */
  private filterNodes(): void {
    if (!this.searchQuery || this.searchQuery.trim() === '') {
      // No search query - show all nodes
      this.flatNodes.forEach(node => {
        node.visible = true;
        node.hasVisibleChildren = false;
      });
      this.visibleNodes = [...this.flatNodes];
      this.flattenTree();
      return;
    }

    const query = this.config.caseSensitiveSearch
      ? this.searchQuery
      : this.searchQuery.toLowerCase();

    // Mark nodes as visible if they match search
    this.flatNodes.forEach(node => {
      const label = this.config.caseSensitiveSearch
        ? node.option.label
        : node.option.label.toLowerCase();

      node.visible = label.includes(query);
    });

    // Mark parent nodes as having visible children
    this.markParentsWithVisibleChildren(this.nodes);

    // Expand all nodes that have visible children
    this.flatNodes.forEach(node => {
      if (node.hasVisibleChildren) {
        node.expanded = true;
      }
    });

    // Rebuild flat list and filter
    this.flattenTree();
    this.visibleNodes = this.flatNodes.filter(
      node => node.visible || node.hasVisibleChildren
    );
  }

  /**
   * Mark parent nodes that have visible children
   */
  private markParentsWithVisibleChildren(nodes: PickerNode[]): boolean {
    let hasVisible = false;

    for (const node of nodes) {
      if (node.children && node.children.length > 0) {
        const childrenVisible = this.markParentsWithVisibleChildren(node.children);
        node.hasVisibleChildren = childrenVisible;
        hasVisible = hasVisible || childrenVisible;
      }

      if (node.visible) {
        hasVisible = true;
      }
    }

    return hasVisible;
  }

  /**
   * Toggle node expansion
   */
  toggleExpand(node: PickerNode): void {
    if (!node.children || node.children.length === 0) {
      return;
    }

    node.expanded = !node.expanded;
    this.flattenTree();

    if (this.searchQuery) {
      this.filterNodes();
    } else {
      this.visibleNodes = [...this.flatNodes];
    }
  }

  /**
   * Handle node selection
   */
  toggleSelection(node: PickerNode): void {
    if (node.option.disabled) {
      return;
    }

    const mode = this.config.selectionMode;

    if (mode === PickerSelectionMode.SINGLE) {
      this.handleSingleSelection(node);
    } else if (mode === PickerSelectionMode.MULTIPLE) {
      this.handleMultipleSelection(node);
    } else if (mode === PickerSelectionMode.HIERARCHICAL) {
      this.handleHierarchicalSelection(node);
    }

    this.emitSelection();
  }

  /**
   * Handle single selection mode
   */
  private handleSingleSelection(node: PickerNode): void {
    if (node.selected && this.config.allowDeselect) {
      // Deselect current
      node.selected = false;
    } else {
      // Deselect all others, select this one
      this.flatNodes.forEach(n => (n.selected = false));
      node.selected = true;
    }
  }

  /**
   * Handle multiple selection mode
   */
  private handleMultipleSelection(node: PickerNode): void {
    node.selected = !node.selected;
  }

  /**
   * Handle hierarchical selection mode
   */
  private handleHierarchicalSelection(node: PickerNode): void {
    // Toggle selection
    const newState = !node.selected && !node.indeterminate;
    node.selected = newState;
    node.indeterminate = false;

    // Update all children
    if (node.children) {
      this.selectChildren(node.children, newState);
    }

    // Update parents
    this.updateParentSelection(node);
  }

  /**
   * Recursively select/deselect children
   */
  private selectChildren(nodes: PickerNode[], selected: boolean): void {
    for (const node of nodes) {
      if (!node.option.disabled) {
        node.selected = selected;
        node.indeterminate = false;

        if (node.children) {
          this.selectChildren(node.children, selected);
        }
      }
    }
  }

  /**
   * Update parent selection state based on children
   */
  private updateParentSelection(node: PickerNode): void {
    let current = node.parent;

    while (current) {
      if (!current.children) {
        break;
      }

      const childStates = current.children.map(child => ({
        selected: child.selected,
        indeterminate: child.indeterminate
      }));

      const allSelected = childStates.every(s => s.selected);
      const someSelected = childStates.some(s => s.selected || s.indeterminate);

      if (allSelected) {
        current.selected = true;
        current.indeterminate = false;
      } else if (someSelected) {
        current.selected = false;
        current.indeterminate = true;
      } else {
        current.selected = false;
        current.indeterminate = false;
      }

      current = current.parent;
    }
  }

  /**
   * Emit selection change events
   */
  private emitSelection(): void {
    const selectedNodes = this.flatNodes.filter(node => node.selected);
    const selectedValues = selectedNodes.map(node => node.option.value);

    this.selectionChange.emit(selectedValues);
    this.nodesChange.emit(selectedNodes);
  }

  /**
   * Select all nodes
   */
  selectAll(): void {
    this.flatNodes.forEach(node => {
      if (!node.option.disabled) {
        node.selected = true;
        node.indeterminate = false;
      }
    });
    this.emitSelection();
  }

  /**
   * Clear all selections
   */
  clearAll(): void {
    this.flatNodes.forEach(node => {
      node.selected = false;
      node.indeterminate = false;
    });
    this.emitSelection();
  }

  /**
   * Get count of selected items
   */
  getSelectedCount(): number {
    return this.flatNodes.filter(node => node.selected).length;
  }

  /**
   * Get label for a node (with highlighting if enabled)
   */
  getNodeLabel(node: PickerNode): string {
    let label = node.option.label;

    if (this.config.showCounts && node.option.count !== undefined) {
      label += ` (${node.option.count})`;
    }

    return label;
  }

  /**
   * Get display label with HTML highlighting
   */
  getHighlightedLabel(node: PickerNode): string {
    const label = this.getNodeLabel(node);

    if (!this.config.highlightMatches || !this.searchQuery) {
      return label;
    }

    const query = this.config.caseSensitiveSearch
      ? this.searchQuery
      : this.searchQuery.toLowerCase();
    const searchLabel = this.config.caseSensitiveSearch
      ? label
      : label.toLowerCase();

    const index = searchLabel.indexOf(query);
    if (index === -1) {
      return label;
    }

    const before = label.substring(0, index);
    const match = label.substring(index, index + query.length);
    const after = label.substring(index + query.length);

    return `${before}<mark>${match}</mark>${after}`;
  }

  /**
   * Expand all nodes
   */
  expandAll(): void {
    this.flatNodes.forEach(node => {
      if (node.children && node.children.length > 0) {
        node.expanded = true;
      }
    });
    this.flattenTree();
    this.visibleNodes = [...this.flatNodes];
  }

  /**
   * Collapse all nodes
   */
  collapseAll(): void {
    this.flatNodes.forEach(node => {
      if (node.children && node.children.length > 0) {
        node.expanded = false;
      }
    });
    this.flattenTree();
    this.visibleNodes = [...this.flatNodes];
  }

  /**
   * TrackBy function for *ngFor optimization
   */
  trackByValue(index: number, node: PickerNode): any {
    return node.option.value;
  }
}
