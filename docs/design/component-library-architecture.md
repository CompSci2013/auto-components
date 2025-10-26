# AutoComponents - Reusable Component Library Architecture

**Version:** 1.0.0
**Date:** 2025-10-26
**Author:** Claude Code
**Status:** Design Phase

---

## 1. Executive Summary

This document outlines the architecture for extracting reusable components from the Autos2 application into a standalone component library called **AutoComponents**. The goal is to create a set of generic, model-driven components that can be dropped into any Angular application for data exploration, filtering, and visualization.

### Key Components

1. **QueryFilterControl** - Model-driven filter builder with dynamic field types
2. **PickerControl** - Multi-select table with Set<> tracking and Apply button
3. **DataTable** - Advanced table with sortable/hideable/reorderable columns, row hiding, text filter
4. **Histogram** - PlotlyJS histogram component for data visualization

---

## 2. Architecture Overview

### 2.1 Component Library Structure

```
frontend/
├── projects/
│   └── auto-components/           # Angular library (ng generate library)
│       ├── src/
│       │   ├── lib/
│       │   │   ├── query-filter/
│       │   │   │   ├── query-filter.component.ts
│       │   │   │   ├── query-filter.component.html
│       │   │   │   ├── query-filter.component.scss
│       │   │   │   ├── models/
│       │   │   │   │   ├── filter-field.model.ts
│       │   │   │   │   └── filter-config.model.ts
│       │   │   │   └── query-filter.module.ts
│       │   │   │
│       │   │   ├── picker/
│       │   │   │   ├── picker.component.ts
│       │   │   │   ├── picker.component.html
│       │   │   │   ├── picker.component.scss
│       │   │   │   ├── models/
│       │   │   │   │   └── picker-config.model.ts
│       │   │   │   └── picker.module.ts
│       │   │   │
│       │   │   ├── data-table/
│       │   │   │   ├── data-table.component.ts
│       │   │   │   ├── data-table.component.html
│       │   │   │   ├── data-table.component.scss
│       │   │   │   ├── models/
│       │   │   │   │   ├── column-config.model.ts
│       │   │   │   │   └── table-config.model.ts
│       │   │   │   ├── services/
│       │   │   │   │   └── column-preferences.service.ts
│       │   │   │   └── data-table.module.ts
│       │   │   │
│       │   │   ├── histogram/
│       │   │   │   ├── histogram.component.ts
│       │   │   │   ├── histogram.component.html
│       │   │   │   ├── histogram.component.scss
│       │   │   │   ├── models/
│       │   │   │   │   └── histogram-config.model.ts
│       │   │   │   └── histogram.module.ts
│       │   │   │
│       │   │   ├── services/
│       │   │   │   └── user-preferences.service.ts
│       │   │   │
│       │   │   └── auto-components.module.ts  # Public API
│       │   │
│       │   └── public-api.ts                  # Library exports
│       │
│       ├── package.json
│       └── ng-package.json
│
└── src/
    └── app/
        └── pages/
            └── discover/
                ├── discover.component.ts      # Now uses library components
                └── discover.component.html
```

### 2.2 Library Creation

```bash
# Create Angular library
cd /home/odin/projects/auto-components/frontend
ng generate library auto-components --prefix=ac

# Build library
ng build auto-components

# Use in application
import { AutoComponentsModule } from 'auto-components';
```

---

## 3. Component Specifications

### 3.1 QueryFilterControl Component

**Purpose:** Generic, model-driven filter builder that reads field configuration and generates appropriate UI controls.

#### API

```typescript
@Component({
  selector: 'ac-query-filter',
  templateUrl: './query-filter.component.html'
})
export class QueryFilterComponent {
  // INPUT: Filter configuration (what fields to show)
  @Input() config!: FilterConfig;

  // INPUT: Current filter values
  @Input() filters: Record<string, any> = {};

  // INPUT: Available options for each field (for dropdowns)
  @Input() fieldOptions: Record<string, any[]> = {};

  // OUTPUT: Emits when filters change
  @Output() filtersChange = new EventEmitter<Record<string, any>>();

  // OUTPUT: Emits when "Clear Filters" clicked
  @Output() clearFilters = new EventEmitter<void>();
}
```

#### Configuration Model

```typescript
// filter-config.model.ts
export interface FilterConfig {
  title?: string;                    // Card title (default: "Filters")
  layout?: 'horizontal' | 'vertical'; // Layout direction
  fields: FilterField[];              // Field definitions
}

export interface FilterField {
  key: string;                        // Field name (e.g., 'manufacturer')
  label: string;                      // Display label
  type: FilterFieldType;              // Field type
  placeholder?: string;               // Placeholder text
  span?: number;                      // Column span (1-24)
  required?: boolean;                 // Is field required?
  disabled?: boolean;                 // Is field disabled?
  dependsOn?: string;                 // Depends on another field (e.g., model depends on manufacturer)
  validation?: ValidationRule[];      // Validation rules
}

export enum FilterFieldType {
  TEXT = 'text',                      // Text input
  NUMBER = 'number',                  // Number input
  SELECT = 'select',                  // Single-select dropdown
  MULTI_SELECT = 'multi-select',      // Multi-select dropdown
  DATE = 'date',                      // Date picker
  DATE_RANGE = 'date-range',          // Date range picker
  NUMBER_RANGE = 'number-range',      // Number range (e.g., year_min/year_max)
  CHECKBOX = 'checkbox',              // Checkbox
  RADIO = 'radio'                     // Radio buttons
}

export interface ValidationRule {
  type: 'required' | 'min' | 'max' | 'pattern' | 'custom';
  value?: any;
  message: string;
  validator?: (value: any, allFilters: Record<string, any>) => boolean;
}
```

#### Usage Example

```typescript
// In discover.component.ts
filterConfig: FilterConfig = {
  title: 'Search Filters',
  layout: 'horizontal',
  fields: [
    {
      key: 'manufacturer',
      label: 'Manufacturer',
      type: FilterFieldType.SELECT,
      placeholder: 'Select manufacturer',
      span: 8
    },
    {
      key: 'model',
      label: 'Model',
      type: FilterFieldType.SELECT,
      placeholder: 'Select model',
      span: 8,
      dependsOn: 'manufacturer'  // Disabled until manufacturer selected
    },
    {
      key: 'year_range',
      label: 'Year Range',
      type: FilterFieldType.NUMBER_RANGE,
      span: 8,
      validation: [
        {
          type: 'custom',
          message: 'From Year cannot be greater than To Year',
          validator: (value, filters) => {
            return !filters.year_min || !filters.year_max ||
                   filters.year_min <= filters.year_max;
          }
        }
      ]
    },
    {
      key: 'body_class',
      label: 'Body Class',
      type: FilterFieldType.SELECT,
      placeholder: 'Select body class',
      span: 8
    }
  ]
};

// Field options (loaded from API)
fieldOptions = {
  manufacturer: this.manufacturers$ | async,  // Array of { name, vehicle_count }
  model: this.models$ | async,
  body_class: this.bodyClasses$ | async
};

// Template
<ac-query-filter
  [config]="filterConfig"
  [filters]="searchFilters"
  [fieldOptions]="fieldOptions"
  (filtersChange)="onFiltersChange($event)"
  (clearFilters)="onClearFilters()">
</ac-query-filter>
```

---

### 3.2 PickerControl Component

**Purpose:** Multi-select hierarchical picker with expand/collapse, checkboxes, and Apply button. Used for batch selection of items.

#### API

```typescript
@Component({
  selector: 'ac-picker',
  templateUrl: './picker.component.html'
})
export class PickerComponent<T> {
  // INPUT: Picker configuration
  @Input() config!: PickerConfig;

  // INPUT: Data source (hierarchical structure)
  @Input() data: PickerNode<T>[] = [];

  // INPUT: Currently selected items
  @Input() selected: Set<T> = new Set();

  // INPUT: Loading state
  @Input() loading: boolean = false;

  // OUTPUT: Emits when Apply button clicked
  @Output() apply = new EventEmitter<Set<T>>();

  // OUTPUT: Emits when selection changes (before Apply)
  @Output() selectionChange = new EventEmitter<Set<T>>();
}
```

#### Configuration Model

```typescript
// picker-config.model.ts
export interface PickerConfig {
  title?: string;                     // Card title
  searchPlaceholder?: string;         // Search box placeholder
  showSearch?: boolean;               // Show search box
  showExpandCollapse?: boolean;       // Show Expand All / Collapse All buttons
  pageSize?: number;                  // Items per page (default: 10)
  pageSizeOptions?: number[];         // Page size options
  applyButtonText?: string;           // Apply button text (default: "Apply")
  clearButtonText?: string;           // Clear button text (default: "Clear")
}

export interface PickerNode<T> {
  id: string | number;                // Unique identifier
  label: string;                      // Display text
  count?: number;                     // Item count (shown in parentheses)
  children?: PickerNode<T>[];         // Child nodes (for hierarchy)
  data: T;                            // Original data object
  expanded?: boolean;                 // Is node expanded?
  indeterminate?: boolean;            // Partial selection (some children selected)
}
```

#### Usage Example

```typescript
// In discover.component.ts
pickerConfig: PickerConfig = {
  title: 'Manufacturer + Model',
  searchPlaceholder: 'Search manufacturer or model...',
  showSearch: true,
  showExpandCollapse: true,
  pageSize: 10,
  applyButtonText: 'Apply (2)',  // Show count
  clearButtonText: 'Clear'
};

// Transform manufacturers/models into PickerNode structure
pickerData: PickerNode<any>[] = this.manufacturers$.pipe(
  map(manufacturers => manufacturers.map(mfr => ({
    id: mfr.name,
    label: mfr.name,
    count: mfr.vehicle_count,
    children: mfr.models?.map(model => ({
      id: `${mfr.name}::${model.name}`,
      label: model.name,
      count: model.vehicle_count,
      data: { manufacturer: mfr.name, model: model.name }
    })),
    data: { manufacturer: mfr.name }
  })))
);

selectedModels: Set<string> = new Set();

// Template
<ac-picker
  [config]="pickerConfig"
  [data]="pickerData | async"
  [selected]="selectedModels"
  [loading]="loading$ | async"
  (apply)="onPickerApply($event)"
  (selectionChange)="onSelectionChange($event)">
</ac-picker>

// On Apply - update URL with selected items
onPickerApply(selected: Set<string>): void {
  const models = Array.from(selected);
  this.router.navigate([], {
    queryParams: { models: models.join(',') }
  });
}
```

---

### 3.3 DataTable Component

**Purpose:** Advanced data table with sortable columns, hideable columns, drag-drop column reordering, row hiding, text filter, and pagination.

#### API

```typescript
@Component({
  selector: 'ac-data-table',
  templateUrl: './data-table.component.html'
})
export class DataTableComponent<T> {
  // INPUT: Table configuration
  @Input() config!: TableConfig;

  // INPUT: Column definitions
  @Input() columns!: ColumnConfig[];

  // INPUT: Data rows
  @Input() data: T[] = [];

  // INPUT: Loading state
  @Input() loading: boolean = false;

  // INPUT: Pagination config
  @Input() pagination?: PaginationConfig;

  // INPUT: Hidden row IDs
  @Input() hiddenRows: Set<string | number> = new Set();

  // OUTPUT: Column sort changed
  @Output() sortChange = new EventEmitter<SortEvent>();

  // OUTPUT: Page changed
  @Output() pageChange = new EventEmitter<number>();

  // OUTPUT: Page size changed
  @Output() pageSizeChange = new EventEmitter<number>();

  // OUTPUT: Row hide/unhide
  @Output() rowHideChange = new EventEmitter<{ id: string | number; hidden: boolean }>();

  // OUTPUT: Column visibility changed
  @Output() columnVisibilityChange = new EventEmitter<string[]>();  // Visible column keys

  // OUTPUT: Column order changed
  @Output() columnOrderChange = new EventEmitter<string[]>;  // New column order (keys)
}
```

#### Configuration Models

```typescript
// table-config.model.ts
export interface TableConfig {
  title?: string;                     // Card title
  showTitle?: boolean;                // Show title (default: true)
  showTextFilter?: boolean;           // Show text filter at top
  textFilterPlaceholder?: string;     // Text filter placeholder
  showHideButton?: boolean;           // Show hide button on rows
  showManageColumns?: boolean;        // Show "Manage Columns" button
  enableColumnReorder?: boolean;      // Enable drag-drop column reordering
  rowKey: string;                     // Field name for unique row ID
  showPagination?: boolean;           // Show pagination
  trackBy?: (index: number, item: T) => any;  // TrackBy function
}

export interface ColumnConfig {
  key: string;                        // Field key (e.g., 'vehicle_id')
  label: string;                      // Column header label
  sortable?: boolean;                 // Is column sortable?
  filterable?: boolean;               // Show filter icon in header?
  width?: string;                     // Column width (e.g., '150px', '20%')
  align?: 'left' | 'center' | 'right';  // Text alignment
  visible?: boolean;                  // Is column visible? (default: true)
  pinned?: boolean;                   // Cannot be hidden (e.g., ID column)
  render?: (value: any, row: T) => string;  // Custom renderer
  type?: 'text' | 'number' | 'date' | 'boolean';  // Data type (for formatting)
}

export interface SortEvent {
  column: string;
  order: 'asc' | 'desc' | null;
}

export interface PaginationConfig {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  pageSizeOptions?: number[];         // Default: [10, 20, 50, 100]
  showSizeChanger?: boolean;          // Show page size dropdown
}
```

#### Column Preferences Service

```typescript
// column-preferences.service.ts
@Injectable({ providedIn: 'root' })
export class ColumnPreferencesService {
  private readonly STORAGE_PREFIX = 'ac.table.columns.';

  /**
   * Save column preferences (visibility + order) to localStorage
   */
  saveColumnPreferences(tableId: string, preferences: ColumnPreferences): void {
    try {
      localStorage.setItem(
        `${this.STORAGE_PREFIX}${tableId}`,
        JSON.stringify(preferences)
      );
    } catch (error) {
      console.warn('Failed to save column preferences:', error);
    }
  }

  /**
   * Load column preferences from localStorage
   */
  loadColumnPreferences(tableId: string): ColumnPreferences | null {
    try {
      const json = localStorage.getItem(`${this.STORAGE_PREFIX}${tableId}`);
      return json ? JSON.parse(json) : null;
    } catch (error) {
      console.warn('Failed to load column preferences:', error);
      return null;
    }
  }

  /**
   * Clear column preferences for a table
   */
  clearColumnPreferences(tableId: string): void {
    try {
      localStorage.removeItem(`${this.STORAGE_PREFIX}${tableId}`);
    } catch (error) {
      console.warn('Failed to clear column preferences:', error);
    }
  }
}

export interface ColumnPreferences {
  visibleColumns: string[];           // Array of visible column keys
  columnOrder: string[];              // Array of column keys in display order
}
```

#### Usage Example

```typescript
// In discover.component.ts
tableConfig: TableConfig = {
  title: 'Search Results',
  showTextFilter: true,
  textFilterPlaceholder: 'Filter results...',
  showHideButton: true,
  showManageColumns: true,
  enableColumnReorder: true,
  rowKey: 'vehicle_id',
  showPagination: true,
  trackBy: this.trackByVehicleId
};

columns: ColumnConfig[] = [
  {
    key: 'vehicle_id',
    label: 'Vehicle ID',
    sortable: true,
    pinned: true,  // Cannot be hidden
    width: '150px'
  },
  {
    key: 'year',
    label: 'Year',
    sortable: true,
    filterable: true,
    type: 'number',
    width: '100px'
  },
  {
    key: 'manufacturer',
    label: 'Manufacturer',
    sortable: true,
    filterable: true
  },
  {
    key: 'model',
    label: 'Model',
    sortable: true,
    filterable: true
  },
  {
    key: 'body_class',
    label: 'Body Class',
    sortable: true,
    filterable: true,
    render: (value) => value || '-'  // Custom render for null values
  }
];

paginationConfig: PaginationConfig = {
  page: 1,
  pageSize: 20,
  total: 793,
  totalPages: 40,
  pageSizeOptions: [10, 20, 50, 100],
  showSizeChanger: true
};

hiddenRows: Set<string> = new Set();

// Template
<ac-data-table
  [config]="tableConfig"
  [columns]="columns"
  [data]="vehicles$ | async"
  [loading]="loading$ | async"
  [pagination]="paginationConfig"
  [hiddenRows]="hiddenRows"
  (sortChange)="onSortChange($event)"
  (pageChange)="onPageChange($event)"
  (pageSizeChange)="onPageSizeChange($event)"
  (rowHideChange)="onRowHideChange($event)"
  (columnVisibilityChange)="onColumnVisibilityChange($event)"
  (columnOrderChange)="onColumnOrderChange($event)">
</ac-data-table>
```

---

### 3.4 Histogram Component

**Purpose:** PlotlyJS histogram for visualizing data distributions with click-to-filter interaction.

#### API

```typescript
@Component({
  selector: 'ac-histogram',
  templateUrl: './histogram.component.html'
})
export class HistogramComponent {
  // INPUT: Histogram configuration
  @Input() config!: HistogramConfig;

  // INPUT: Data for histogram
  @Input() data: HistogramData[] = [];

  // INPUT: Loading state
  @Input() loading: boolean = false;

  // OUTPUT: Bar clicked (for filtering)
  @Output() barClick = new EventEmitter<string | number>();
}
```

#### Configuration Model

```typescript
// histogram-config.model.ts
export interface HistogramConfig {
  title: string;                      // Chart title
  xAxisLabel?: string;                // X-axis label
  yAxisLabel?: string;                // Y-axis label (default: "Count")
  orientation?: 'horizontal' | 'vertical';  // Bar orientation (default: vertical)
  maxBars?: number;                   // Max bars to show (default: 10)
  showValues?: boolean;               // Show values on bars (default: true)
  color?: string;                     // Bar color (default: primary theme color)
  clickable?: boolean;                // Enable click-to-filter (default: true)
  height?: number;                    // Chart height in pixels (default: 400)
}

export interface HistogramData {
  label: string;                      // Bar label (e.g., "Buick")
  value: number;                      // Bar value (e.g., 27)
  color?: string;                     // Override color for this bar
}
```

#### PlotlyJS Integration

```bash
# Install PlotlyJS
npm install plotly.js-dist-min
npm install --save-dev @types/plotly.js
```

#### Usage Example

```typescript
// In discover.component.ts
manufacturerHistogramConfig: HistogramConfig = {
  title: 'Vehicles by Manufacturer',
  xAxisLabel: 'Manufacturer',
  yAxisLabel: 'Vehicle Count',
  orientation: 'horizontal',  // Horizontal bars for long labels
  maxBars: 10,                // Top 10 manufacturers
  showValues: true,
  clickable: true,
  height: 400
};

manufacturerHistogramData: HistogramData[] = this.manufacturers$.pipe(
  map(manufacturers =>
    manufacturers
      .sort((a, b) => b.vehicle_count - a.vehicle_count)
      .slice(0, 10)
      .map(mfr => ({
        label: mfr.name,
        value: mfr.vehicle_count
      }))
  )
);

// Template
<ac-histogram
  [config]="manufacturerHistogramConfig"
  [data]="manufacturerHistogramData | async"
  [loading]="loading$ | async"
  (barClick)="onManufacturerClick($event)">
</ac-histogram>

// Click-to-filter implementation
onManufacturerClick(manufacturer: string): void {
  this.searchFilters.manufacturer = manufacturer;
  this.state.selectManufacturer(manufacturer);
}
```

---

## 4. User Preferences Service

**Purpose:** Centralized service for managing user preferences across all components (column visibility, column order, panel layouts, etc.).

```typescript
// user-preferences.service.ts
@Injectable({ providedIn: 'root' })
export class UserPreferencesService {
  private readonly STORAGE_KEY = 'ac.user.preferences';
  private readonly VERSION = '1.0';

  /**
   * Save user preference
   */
  savePreference<T>(key: string, value: T): void {
    try {
      const prefs = this.loadAllPreferences();
      prefs[key] = {
        value,
        timestamp: Date.now()
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
        version: this.VERSION,
        preferences: prefs
      }));
    } catch (error) {
      console.warn('Failed to save preference:', error);
    }
  }

  /**
   * Load user preference
   */
  loadPreference<T>(key: string): T | null {
    try {
      const prefs = this.loadAllPreferences();
      return prefs[key]?.value || null;
    } catch (error) {
      console.warn('Failed to load preference:', error);
      return null;
    }
  }

  /**
   * Clear user preference
   */
  clearPreference(key: string): void {
    try {
      const prefs = this.loadAllPreferences();
      delete prefs[key];
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
        version: this.VERSION,
        preferences: prefs
      }));
    } catch (error) {
      console.warn('Failed to clear preference:', error);
    }
  }

  /**
   * Clear all preferences
   */
  clearAllPreferences(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.warn('Failed to clear preferences:', error);
    }
  }

  private loadAllPreferences(): Record<string, { value: any; timestamp: number }> {
    const json = localStorage.getItem(this.STORAGE_KEY);
    if (!json) return {};

    const stored = JSON.parse(json);
    return stored.preferences || {};
  }
}
```

---

## 5. Integration Example: Discover Page Refactored

### Before (Current Implementation)

```html
<!-- 335 lines of template code -->
<div class="discover-container">
  <h1>Discover Vehicles</h1>

  <nz-card nzTitle="Search Filters">
    <!-- 142 lines of filter form code -->
  </nz-card>

  <nz-card nzTitle="Search Results">
    <!-- 74 lines of table code -->
  </nz-card>

  <!-- 112 lines of dropdown menu definitions -->
</div>
```

### After (Using Component Library)

```html
<!-- 50 lines of template code -->
<div class="discover-container">
  <h1>Discover Vehicles</h1>

  <!-- Filter Component -->
  <ac-query-filter
    [config]="filterConfig"
    [filters]="searchFilters"
    [fieldOptions]="fieldOptions"
    (filtersChange)="onFiltersChange($event)"
    (clearFilters)="onClearFilters()">
  </ac-query-filter>

  <!-- Results Table Component -->
  <ac-data-table
    [config]="tableConfig"
    [columns]="columns"
    [data]="vehicles$ | async"
    [loading]="loading$ | async"
    [pagination]="paginationConfig"
    (sortChange)="onSortChange($event)"
    (pageChange)="onPageChange($event)"
    (pageSizeChange)="onPageSizeChange($event)">
  </ac-data-table>

  <!-- Distribution Charts -->
  <div nz-row [nzGutter]="16">
    <div nz-col [nzSpan]="12">
      <ac-histogram
        [config]="manufacturerHistogramConfig"
        [data]="manufacturerHistogramData | async"
        (barClick)="onManufacturerClick($event)">
      </ac-histogram>
    </div>

    <div nz-col [nzSpan]="12">
      <ac-histogram
        [config]="bodyClassHistogramConfig"
        [data]="bodyClassHistogramData | async"
        (barClick)="onBodyClassClick($event)">
      </ac-histogram>
    </div>
  </div>
</div>
```

**Result:** 85% reduction in template code, complete reusability across projects.

---

## 6. Implementation Phases

### Phase 1: Library Setup (2 hours)
- [ ] Create Angular library with `ng generate library`
- [ ] Set up build configuration
- [ ] Create public API exports
- [ ] Set up library testing infrastructure

### Phase 2: QueryFilterControl (8 hours)
- [ ] Design filter configuration model
- [ ] Implement field type renderers (text, select, date, etc.)
- [ ] Implement dependency logic (dependsOn)
- [ ] Implement validation rules
- [ ] Add unit tests
- [ ] Create documentation and examples

### Phase 3: PickerControl (10 hours)
- [ ] Design picker configuration model
- [ ] Implement hierarchical node structure
- [ ] Implement expand/collapse all functionality
- [ ] Implement checkbox selection with Set<>
- [ ] Implement search functionality
- [ ] Implement pagination
- [ ] Add unit tests
- [ ] Create documentation and examples

### Phase 4: DataTable (15 hours)
- [ ] Design table and column configuration models
- [ ] Implement sortable columns
- [ ] Implement text filter (client-side)
- [ ] Implement row hiding functionality
- [ ] Implement column visibility management dialog
- [ ] Implement drag-drop column reordering
- [ ] Integrate ColumnPreferencesService
- [ ] Add unit tests
- [ ] Create documentation and examples

### Phase 5: Histogram (6 hours)
- [ ] Design histogram configuration model
- [ ] Integrate PlotlyJS
- [ ] Implement click-to-filter interaction
- [ ] Implement loading states
- [ ] Add unit tests
- [ ] Create documentation and examples

### Phase 6: User Preferences Service (3 hours)
- [ ] Implement centralized preferences service
- [ ] Add versioning and migration support
- [ ] Integrate with components
- [ ] Add unit tests

### Phase 7: Discover Page Refactoring (4 hours)
- [ ] Refactor Discover page to use library components
- [ ] Remove old inline implementations
- [ ] Verify all features working
- [ ] Update unit tests

### Phase 8: Documentation & Examples (4 hours)
- [ ] Write comprehensive README
- [ ] Create example applications
- [ ] Create Storybook stories
- [ ] Publish to npm (optional)

**Total Estimated Effort:** 52 hours

---

## 7. Technology Stack

- **Angular:** 14.x (current version)
- **NG-ZORRO:** 14.x (UI components)
- **PlotlyJS:** Latest (histogram visualization)
- **TypeScript:** 4.x
- **RxJS:** 7.x
- **CDK Drag-Drop:** For column reordering

---

## 8. Benefits

### Reusability
- Drop components into any Angular application
- Consistent UX patterns across projects
- Reduced development time (80%+ for new data exploration pages)

### Maintainability
- Single source of truth for component logic
- Easier to fix bugs (one place to fix)
- Easier to add features (benefits all projects)

### Testability
- Components tested in isolation
- Easier to achieve high test coverage
- Mock configurations for testing

### Performance
- OnPush change detection strategy
- TrackBy functions built-in
- Optimized for large datasets

---

## 9. Next Steps

1. **Review and approve this design document**
2. **Create library structure** with `ng generate library`
3. **Implement Phase 1: QueryFilterControl** (most critical, enables filtering)
4. **Implement Phase 4: DataTable** (most complex, highest value)
5. **Implement Phase 2: PickerControl** (new functionality)
6. **Implement Phase 3: Histogram** (nice-to-have visualization)
7. **Refactor Discover page** to use new components
8. **Document and publish library**

---

## 10. Open Questions

1. **Should we publish to npm?** Or keep as internal library?
2. **Theme customization?** Should components support custom themes?
3. **Backend service integration?** Should components have built-in HTTP service support?
4. **Accessibility?** What WCAG level should we target?
5. **Mobile responsiveness?** Should we optimize for mobile devices?

---

**Document Status:** Ready for Review
**Next Action:** Obtain approval to proceed with Phase 1 (Library Setup)
