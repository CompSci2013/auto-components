import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ColumnConfig, ColumnDataType, ColumnAlignment } from './models/column-config.model';
import { TableConfig, SelectionMode } from './models/table-config.model';
import { SortState, SortDirection } from './models/sort-state.model';
import { FilterState } from './models/filter-state.model';

@Component({
  selector: 'ac-data-table',
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.css']
})
export class DataTableComponent implements OnInit, OnChanges {
  /**
   * Table data array
   */
  @Input() data: any[] = [];

  /**
   * Column configuration array
   */
  @Input() columns: ColumnConfig[] = [];

  /**
   * Table configuration
   */
  @Input() config: TableConfig = {};

  /**
   * Total record count (for backend pagination)
   */
  @Input() totalRecords?: number;

  /**
   * Emits when row selection changes
   */
  @Output() selectionChange = new EventEmitter<any[]>();

  /**
   * Emits when sort state changes
   */
  @Output() sortChange = new EventEmitter<SortState[]>();

  /**
   * Emits when filter state changes
   */
  @Output() filterChange = new EventEmitter<FilterState[]>();

  /**
   * Emits when page changes
   */
  @Output() pageChange = new EventEmitter<number>();

  /**
   * Emits when page size changes
   */
  @Output() pageSizeChange = new EventEmitter<number>();

  // Internal state
  displayData: any[] = [];
  visibleColumns: ColumnConfig[] = [];
  selectedRows: any[] = [];
  selectAllChecked = false;
  isLoading = false;

  // Sort state
  private sortState$ = new BehaviorSubject<SortState[]>([]);
  currentSortState: SortState[] = [];

  // Filter state
  private filterState$ = new BehaviorSubject<FilterState[]>([]);
  currentFilterState: FilterState[] = [];
  filterDropdownVisible: { [key: string]: boolean } = {};
  filterInputValues: { [key: string]: any } = {};

  // Pagination state
  currentPage = 1;
  currentPageSize = 20;
  totalFilteredRecords = 0;

  // Column management state
  originalColumns: ColumnConfig[] = [];
  columnManagerVisible = false;
  resizingColumn: ColumnConfig | null = null;
  resizeStartX = 0;
  resizeStartWidth = 0;

  // Default configuration values
  private defaultConfig: TableConfig = {
    showTitle: true,
    showSearch: true,
    searchPlaceholder: 'Search...',
    searchDebounce: 300,
    showColumnManager: true,
    showExport: true,
    exportFormats: ['csv', 'excel', 'pdf'],
    selectionMode: SelectionMode.NONE,
    showRowIndex: false,
    pagination: true,
    page: 1,
    pageSize: 20,
    pageSizeOptions: [10, 20, 50, 100],
    frontendPagination: true,
    frontendSorting: true,
    frontendFiltering: true,
    multiSort: false,
    virtualScroll: false,
    rowHeight: 48,
    loading: false,
    loadingText: 'Loading...',
    bordered: true,
    hoverable: true,
    striped: false,
    size: 'default',
    responsive: true,
    emptyMessage: 'No data available',
    columnReordering: true,
    columnResizing: true,
    persistState: false,
    stateStorageKey: 'ac-datatable-state',
    showRowActions: false,
    rowActionsPosition: 'right'
  };

  constructor() { }

  ngOnInit(): void {
    this.initializeComponent();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] || changes['columns'] || changes['config']) {
      this.processData();
    }
  }

  /**
   * Initialize component with default configuration
   */
  private initializeComponent(): void {
    // Merge user config with defaults
    this.config = { ...this.defaultConfig, ...this.config };

    // Apply default column settings
    this.columns = this.columns.map(col => ({
      dataType: ColumnDataType.TEXT,
      width: 'auto',
      minWidth: '50px',
      align: ColumnAlignment.LEFT,
      sortable: true,
      filterable: true,
      visible: true,
      hideable: true,
      resizable: true,
      ellipsis: true,
      ...col
    }));

    // Save original column configuration for reset
    this.originalColumns = JSON.parse(JSON.stringify(this.columns));

    this.processData();
  }

  /**
   * Process data and update display
   */
  private processData(): void {
    // Filter visible columns
    this.visibleColumns = this.columns.filter(col => col.visible !== false);

    // Sort columns by order if specified
    this.visibleColumns.sort((a, b) => {
      const orderA = a.order ?? 999;
      const orderB = b.order ?? 999;
      return orderA - orderB;
    });

    // Initialize pagination from config
    this.currentPage = this.config.page ?? 1;
    this.currentPageSize = this.config.pageSize ?? 20;

    // Start with raw data
    let processedData = [...this.data];

    // Apply filtering (if frontend filtering is enabled)
    if (this.config.frontendFiltering && this.currentFilterState.length > 0) {
      processedData = this.applyFiltering(processedData);
    }

    // Apply sorting (if frontend sorting is enabled)
    if (this.config.frontendSorting && this.currentSortState.length > 0) {
      processedData = this.applySorting(processedData);
    }

    // Track total filtered records (before pagination)
    this.totalFilteredRecords = processedData.length;

    // Apply pagination (if frontend pagination is enabled)
    if (this.config.frontendPagination) {
      processedData = this.applyPagination(processedData);
    }

    // Set display data
    this.displayData = processedData;

    // Update loading state
    this.isLoading = this.config.loading ?? false;
  }

  /**
   * TrackBy function for *ngFor performance
   */
  trackByIndex(index: number, item: any): any {
    return index;
  }

  /**
   * Get cell value from row data
   */
  getCellValue(row: any, column: ColumnConfig): any {
    const value = row[column.key];

    // Use custom cell renderer if provided
    if (column.cellRenderer) {
      return column.cellRenderer(value, row);
    }

    return value ?? '';
  }

  /**
   * Get column width style
   */
  getColumnWidth(column: ColumnConfig): string {
    return column.width ?? 'auto';
  }

  /**
   * Get column alignment class
   */
  getColumnAlign(column: ColumnConfig): 'left' | 'center' | 'right' {
    const align = column.align ?? ColumnAlignment.LEFT;
    return align as 'left' | 'center' | 'right';
  }

  /**
   * Get table size for nz-table
   */
  getTableSize(): 'small' | 'middle' | 'default' {
    return (this.config.size || 'default') as 'small' | 'middle' | 'default';
  }

  /**
   * Get table scroll configuration
   */
  getTableScroll(): { x?: string | null; y?: string | null } {
    if (this.config.tableHeight) {
      return { y: this.config.tableHeight };
    }
    return {};
  }

  /**
   * Get row CSS classes
   */
  getRowClass(row: any, index: number): string {
    if (this.config.rowClass) {
      return this.config.rowClass(row, index);
    }
    return '';
  }

  /**
   * Handle row click
   */
  onRowClick(row: any, index: number): void {
    if (this.config.onRowClick) {
      this.config.onRowClick(row, index);
    }
  }

  /**
   * Handle row double click
   */
  onRowDoubleClick(row: any, index: number): void {
    if (this.config.onRowDoubleClick) {
      this.config.onRowDoubleClick(row, index);
    }
  }

  // ============================================================================
  // SORTING
  // ============================================================================

  /**
   * Handle column header click for sorting
   */
  onColumnHeaderClick(column: ColumnConfig, event: MouseEvent): void {
    // Only process if column is sortable
    if (column.sortable === false) {
      return;
    }

    const shiftKey = event.shiftKey;
    const columnKey = column.key;

    // Find existing sort for this column
    const existingSort = this.currentSortState.find(s => s.column === columnKey);

    if (shiftKey && this.config.multiSort) {
      // Multi-column sorting (Shift+Click)
      if (existingSort) {
        // Cycle through: asc -> desc -> null
        if (existingSort.direction === 'asc') {
          existingSort.direction = 'desc';
        } else if (existingSort.direction === 'desc') {
          // Remove this sort
          this.currentSortState = this.currentSortState.filter(s => s.column !== columnKey);
        }
      } else {
        // Add new sort with next priority
        const maxPriority = this.currentSortState.reduce((max, s) => Math.max(max, s.priority ?? 0), -1);
        this.currentSortState.push({
          column: columnKey,
          direction: 'asc',
          priority: maxPriority + 1
        });
      }
    } else {
      // Single column sorting
      if (existingSort && this.currentSortState.length === 1) {
        // Cycle through: asc -> desc -> null
        if (existingSort.direction === 'asc') {
          existingSort.direction = 'desc';
        } else if (existingSort.direction === 'desc') {
          this.currentSortState = [];
        }
      } else {
        // Replace all sorts with this column
        this.currentSortState = [{
          column: columnKey,
          direction: 'asc',
          priority: 0
        }];
      }
    }

    // Update sort state and emit change
    this.sortState$.next(this.currentSortState);
    this.sortChange.emit([...this.currentSortState]);

    // Reprocess data if frontend sorting is enabled
    if (this.config.frontendSorting) {
      this.processData();
    }
  }

  /**
   * Get sort direction for a column
   */
  getColumnSortDirection(column: ColumnConfig): SortDirection {
    const sort = this.currentSortState.find(s => s.column === column.key);
    return sort?.direction ?? null;
  }

  /**
   * Get sort priority for a column (for multi-sort display)
   */
  getColumnSortPriority(column: ColumnConfig): number | undefined {
    const sort = this.currentSortState.find(s => s.column === column.key);
    return sort?.priority;
  }

  /**
   * Check if column is currently sorted
   */
  isColumnSorted(column: ColumnConfig): boolean {
    return this.currentSortState.some(s => s.column === column.key);
  }

  /**
   * Apply sorting to data array
   */
  private applySorting(data: any[]): any[] {
    if (this.currentSortState.length === 0) {
      return data;
    }

    return [...data].sort((a, b) => {
      // Sort by each sort state in priority order
      for (const sortState of this.currentSortState) {
        const column = this.columns.find(c => c.key === sortState.column);
        if (!column) continue;

        const aValue = a[sortState.column];
        const bValue = b[sortState.column];

        let comparison = 0;

        // Use custom comparator if provided
        if (column.sortComparator) {
          comparison = column.sortComparator(aValue, bValue, sortState.direction!);
        } else {
          // Default comparison by data type
          comparison = this.defaultCompare(aValue, bValue, column.dataType);
        }

        // Apply sort direction
        if (sortState.direction === 'desc') {
          comparison = -comparison;
        }

        // If not equal, return comparison result
        if (comparison !== 0) {
          return comparison;
        }

        // If equal, continue to next sort level
      }

      return 0;
    });
  }

  /**
   * Default comparison function
   */
  private defaultCompare(a: any, b: any, dataType?: ColumnDataType): number {
    // Handle null/undefined
    if (a == null && b == null) return 0;
    if (a == null) return -1;
    if (b == null) return 1;

    switch (dataType) {
      case ColumnDataType.NUMBER:
        return Number(a) - Number(b);

      case ColumnDataType.DATE:
        const dateA = new Date(a).getTime();
        const dateB = new Date(b).getTime();
        return dateA - dateB;

      case ColumnDataType.BOOLEAN:
        return (a === b) ? 0 : a ? 1 : -1;

      case ColumnDataType.TEXT:
      default:
        // String comparison (case-insensitive)
        const strA = String(a).toLowerCase();
        const strB = String(b).toLowerCase();
        return strA.localeCompare(strB);
    }
  }

  /**
   * Clear all sorts
   */
  clearSorts(): void {
    this.currentSortState = [];
    this.sortState$.next([]);
    this.sortChange.emit([]);
    this.processData();
  }

  // ============================================================================
  // FILTERING
  // ============================================================================

  /**
   * Apply column filter
   */
  applyColumnFilter(column: ColumnConfig, value: any, operator?: string): void {
    const columnKey = column.key;

    // Remove existing filter for this column
    this.currentFilterState = this.currentFilterState.filter(f => f.column !== columnKey);

    // Add new filter if value is not empty
    if (value !== null && value !== undefined && value !== '') {
      this.currentFilterState.push({
        column: columnKey,
        value: value,
        operator: operator as any
      });
    }

    // Update filter state and emit change
    this.filterState$.next(this.currentFilterState);
    this.filterChange.emit([...this.currentFilterState]);

    // Reprocess data if frontend filtering is enabled
    if (this.config.frontendFiltering) {
      this.processData();
    }

    // Close filter dropdown
    this.filterDropdownVisible[columnKey] = false;
  }

  /**
   * Clear filter for a column
   */
  clearColumnFilter(column: ColumnConfig): void {
    const columnKey = column.key;
    this.currentFilterState = this.currentFilterState.filter(f => f.column !== columnKey);
    this.filterState$.next(this.currentFilterState);
    this.filterChange.emit([...this.currentFilterState]);

    if (this.config.frontendFiltering) {
      this.processData();
    }

    this.filterDropdownVisible[columnKey] = false;
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.currentFilterState = [];
    this.filterState$.next([]);
    this.filterChange.emit([]);
    this.filterDropdownVisible = {};
    this.processData();
  }

  /**
   * Get filter value for a column
   */
  getColumnFilterValue(column: ColumnConfig): any {
    const filter = this.currentFilterState.find(f => f.column === column.key);
    return filter?.value;
  }

  /**
   * Check if column has active filter
   */
  isColumnFiltered(column: ColumnConfig): boolean {
    return this.currentFilterState.some(f => f.column === column.key);
  }

  /**
   * Toggle filter dropdown visibility
   */
  toggleFilterDropdown(column: ColumnConfig, event: Event): void {
    event.stopPropagation();
    const columnKey = column.key;
    this.filterDropdownVisible[columnKey] = !this.filterDropdownVisible[columnKey];
  }

  /**
   * Apply filtering to data array
   */
  private applyFiltering(data: any[]): any[] {
    if (this.currentFilterState.length === 0) {
      return data;
    }

    return data.filter(row => {
      // Row must pass all filters (AND logic)
      for (const filterState of this.currentFilterState) {
        const column = this.columns.find(c => c.key === filterState.column);
        if (!column) continue;

        const cellValue = row[filterState.column];
        const filterValue = filterState.value;

        // Use custom filter predicate if provided
        if (column.filterPredicate) {
          if (!column.filterPredicate(cellValue, filterValue, row)) {
            return false;
          }
          continue;
        }

        // Default filtering by operator
        if (!this.defaultFilter(cellValue, filterValue, filterState.operator, column.dataType)) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Default filter function
   */
  private defaultFilter(cellValue: any, filterValue: any, operator?: string, dataType?: ColumnDataType): boolean {
    // Handle null/undefined cell values
    if (cellValue == null) {
      return operator === 'is-null';
    }

    if (operator === 'is-not-null') {
      return cellValue != null;
    }

    // Convert to strings for text comparison
    const cellStr = String(cellValue).toLowerCase();
    const filterStr = String(filterValue).toLowerCase();

    switch (operator) {
      // Text operators
      case 'contains':
        return cellStr.includes(filterStr);

      case 'not-contains':
        return !cellStr.includes(filterStr);

      case 'equals':
        return cellStr === filterStr;

      case 'not-equals':
        return cellStr !== filterStr;

      case 'starts-with':
        return cellStr.startsWith(filterStr);

      case 'ends-with':
        return cellStr.endsWith(filterStr);

      // Number operators
      case 'greater-than':
        return Number(cellValue) > Number(filterValue);

      case 'greater-than-or-equal':
        return Number(cellValue) >= Number(filterValue);

      case 'less-than':
        return Number(cellValue) < Number(filterValue);

      case 'less-than-or-equal':
        return Number(cellValue) <= Number(filterValue);

      // Default: contains for text, equals for numbers
      default:
        if (dataType === ColumnDataType.NUMBER) {
          return Number(cellValue) === Number(filterValue);
        }
        return cellStr.includes(filterStr);
    }
  }

  // ============================================================================
  // PAGINATION
  // ============================================================================

  /**
   * Handle page index change
   */
  onPageIndexChange(pageIndex: number): void {
    this.currentPage = pageIndex;
    this.config.page = pageIndex;
    this.pageChange.emit(pageIndex);

    // Reprocess data if frontend pagination is enabled
    if (this.config.frontendPagination) {
      this.processData();
    }
  }

  /**
   * Handle page size change
   */
  onPageSizeChange(pageSize: number): void {
    this.currentPageSize = pageSize;
    this.currentPage = 1; // Reset to first page
    this.config.pageSize = pageSize;
    this.config.page = 1;
    this.pageSizeChange.emit(pageSize);
    this.pageChange.emit(1);

    // Reprocess data if frontend pagination is enabled
    if (this.config.frontendPagination) {
      this.processData();
    }
  }

  /**
   * Apply pagination to data array
   */
  private applyPagination(data: any[]): any[] {
    const startIndex = (this.currentPage - 1) * this.currentPageSize;
    const endIndex = startIndex + this.currentPageSize;
    return data.slice(startIndex, endIndex);
  }

  /**
   * Get total record count (for pagination display)
   */
  getTotalRecords(): number {
    // Use totalRecords input for backend pagination, or calculated total for frontend
    if (!this.config.frontendPagination && this.totalRecords !== undefined) {
      return this.totalRecords;
    }
    return this.totalFilteredRecords;
  }

  // ============================================================================
  // ROW SELECTION (Step 5)
  // ============================================================================

  /**
   * Check if a row is selected
   */
  isRowSelected(row: any): boolean {
    return this.selectedRows.includes(row);
  }

  /**
   * Toggle selection of a single row
   */
  toggleRowSelection(row: any, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }

    const selectionMode = this.config.selectionMode ?? SelectionMode.NONE;

    if (selectionMode === SelectionMode.NONE) {
      return;
    }

    if (selectionMode === SelectionMode.SINGLE) {
      // Single selection: replace selection
      if (this.isRowSelected(row)) {
        this.selectedRows = [];
      } else {
        this.selectedRows = [row];
      }
    } else if (selectionMode === SelectionMode.MULTIPLE) {
      // Multiple selection: toggle row
      const index = this.selectedRows.indexOf(row);
      if (index > -1) {
        this.selectedRows.splice(index, 1);
      } else {
        this.selectedRows.push(row);
      }
    }

    this.selectionChange.emit([...this.selectedRows]);
  }

  /**
   * Select all visible rows (respects pagination)
   */
  selectAllRows(): void {
    if (this.config.selectionMode !== SelectionMode.MULTIPLE) {
      return;
    }

    // Select all currently displayed rows
    this.displayData.forEach(row => {
      if (!this.isRowSelected(row)) {
        this.selectedRows.push(row);
      }
    });

    this.selectionChange.emit([...this.selectedRows]);
  }

  /**
   * Clear all selections
   */
  clearSelection(): void {
    this.selectedRows = [];
    this.selectionChange.emit([...this.selectedRows]);
  }

  /**
   * Check if all visible rows are selected
   */
  isAllSelected(): boolean {
    if (this.displayData.length === 0) {
      return false;
    }
    return this.displayData.every(row => this.isRowSelected(row));
  }

  /**
   * Check if some (but not all) visible rows are selected
   */
  isSomeSelected(): boolean {
    const selectedCount = this.displayData.filter(row => this.isRowSelected(row)).length;
    return selectedCount > 0 && selectedCount < this.displayData.length;
  }

  /**
   * Toggle select all / deselect all
   */
  toggleSelectAll(): void {
    if (this.selectAllChecked) {
      // Select all visible rows
      this.selectAllRows();
      this.selectAllChecked = true;
    } else {
      // Deselect all visible rows
      this.displayData.forEach(row => {
        const index = this.selectedRows.indexOf(row);
        if (index > -1) {
          this.selectedRows.splice(index, 1);
        }
      });
      this.selectionChange.emit([...this.selectedRows]);
    }
  }

  /**
   * Get SelectionMode enum for template
   */
  get SelectionMode() {
    return SelectionMode;
  }

  // ============================================================================
  // COLUMN MANAGEMENT (Step 6)
  // ============================================================================

  /**
   * Toggle column manager dropdown visibility
   */
  toggleColumnManager(): void {
    this.columnManagerVisible = !this.columnManagerVisible;
  }

  /**
   * Toggle column visibility
   */
  toggleColumnVisibility(column: ColumnConfig): void {
    if (column.hideable === false) {
      return; // Cannot hide non-hideable columns
    }

    column.visible = !column.visible;
    this.processData();
  }

  /**
   * Check if all hideable columns are visible
   */
  areAllColumnsVisible(): boolean {
    return this.columns
      .filter(col => col.hideable !== false)
      .every(col => col.visible !== false);
  }

  /**
   * Show all columns
   */
  showAllColumns(): void {
    this.columns.forEach(col => {
      if (col.hideable !== false) {
        col.visible = true;
      }
    });
    this.processData();
  }

  /**
   * Hide all columns (except non-hideable)
   */
  hideAllColumns(): void {
    this.columns.forEach(col => {
      if (col.hideable !== false) {
        col.visible = false;
      }
    });
    this.processData();
  }

  /**
   * Move column to new position
   */
  moveColumn(fromIndex: number, toIndex: number): void {
    if (fromIndex === toIndex) {
      return;
    }

    const column = this.columns.splice(fromIndex, 1)[0];
    this.columns.splice(toIndex, 0, column);
    this.processData();
  }

  /**
   * Reset columns to original configuration
   */
  resetColumns(): void {
    // Deep clone original columns
    this.columns = JSON.parse(JSON.stringify(this.originalColumns));

    // Clear any column-specific state
    this.currentSortState = [];
    this.sortState$.next([]);
    this.currentFilterState = [];
    this.filterState$.next([]);
    this.filterInputValues = {};

    this.processData();
  }

  /**
   * Get visible column count
   */
  getVisibleColumnCount(): number {
    return this.columns.filter(col => col.visible !== false).length;
  }

  /**
   * Start column resize
   */
  onResizeStart(column: ColumnConfig, event: MouseEvent): void {
    if (column.resizable === false || this.config.columnResizing === false) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    this.resizingColumn = column;
    this.resizeStartX = event.clientX;

    // Parse current width
    const currentWidth = column.width || 'auto';
    this.resizeStartWidth = currentWidth === 'auto' ? 150 : parseInt(currentWidth, 10);

    // Add event listeners for resize
    document.addEventListener('mousemove', this.onResizeMove);
    document.addEventListener('mouseup', this.onResizeEnd);
  }

  /**
   * Handle column resize move
   */
  private onResizeMove = (event: MouseEvent): void => {
    if (!this.resizingColumn) {
      return;
    }

    const deltaX = event.clientX - this.resizeStartX;
    const newWidth = Math.max(50, this.resizeStartWidth + deltaX); // Min width 50px

    this.resizingColumn.width = `${newWidth}px`;
  };

  /**
   * End column resize
   */
  private onResizeEnd = (): void => {
    this.resizingColumn = null;
    document.removeEventListener('mousemove', this.onResizeMove);
    document.removeEventListener('mouseup', this.onResizeEnd);
  };

  /**
   * Track by for columns
   */
  trackByColumn(index: number, column: ColumnConfig): string {
    return column.key;
  }
}
