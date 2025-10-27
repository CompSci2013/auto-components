# Auto Components Library - Refactoring Project Plan

**Version:** 1.0
**Date:** October 27, 2025
**Status:** In Progress
**Project:** Discover Page Refactoring using Auto Components Library

---

## Table of Contents

1. [Abstract](#abstract)
2. [Architecture Overview](#architecture-overview)
3. [Component Adapter Pattern](#component-adapter-pattern)
4. [Data Flow Architecture](#data-flow-architecture)
5. [Feature Parity Requirements](#feature-parity-requirements)
6. [Implementation Roadmap](#implementation-roadmap)
7. [Validation Checklist](#validation-checklist)
8. [Success Criteria](#success-criteria)
9. [Documentation Requirements](#documentation-requirements)

---

## Abstract

### Purpose

The **Auto Components Library** provides a suite of reusable, data-agnostic Angular components for building data-driven user interfaces. This project demonstrates refactoring the existing Discover page (a monolithic, tightly-coupled implementation) into a component-based architecture using three library components:

- **ac-picker** - Hierarchical selection component with search
- **ac-query-filter** - Dynamic form builder with validation
- **ac-data-table** - Feature-rich data table with sorting, pagination, and filtering

### Data Source Agnosticism

The library components are **data-agnostic** by design. They do not make assumptions about:
- Data source type (REST API, GraphQL, local data, WebSocket)
- Data schema structure
- Backend implementation
- Business domain

Instead, components accept **standardized configuration objects** and **transformed data arrays** that conform to expected interfaces. This allows the same components to work with:
- Vehicle catalogs
- User directories
- Product inventories
- Financial records
- Medical records
- Any tabular or hierarchical data

### The Adapter Pattern

To integrate library components with different data sources, applications must create **adapter layers** that:

1. **Fetch data** from the source (API, database, service)
2. **Transform data** from source schema to component schema
3. **Configure components** with appropriate settings
4. **Handle events** from components and update source state
5. **Synchronize state** between components and application state

**Example: Vehicle Discovery Use Case**

```
┌─────────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                            │
│                   (ComponentsComponent)                         │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │              DATA ADAPTER LAYER                           │ │
│  │                                                           │ │
│  │  ┌─────────────────────────────────────────────────────┐ │ │
│  │  │ Transform manufacturer[] → PickerData[]            │ │ │
│  │  │   Source: {name, vehicle_count}                    │ │ │
│  │  │   Target: {label, value, count}                    │ │ │
│  │  └─────────────────────────────────────────────────────┘ │ │
│  │                                                           │ │
│  │  ┌─────────────────────────────────────────────────────┐ │ │
│  │  │ Transform filters → FilterConfig + fieldOptions    │ │ │
│  │  │   Source: {body_classes: {value, count}[]}         │ │ │
│  │  │   Target: {key, label, type, options[]}            │ │ │
│  │  └─────────────────────────────────────────────────────┘ │ │
│  │                                                           │ │
│  │  ┌─────────────────────────────────────────────────────┐ │ │
│  │  │ Transform vehicles[] → TableData[] + ColumnConfig[]│ │ │
│  │  │   Source: {vehicle_id, year, manufacturer...}      │ │ │
│  │  │   Target: ColumnConfig[] with keys matching source │ │ │
│  │  └─────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │           LIBRARY COMPONENTS                              │ │
│  │   ac-picker | ac-query-filter | ac-data-table            │ │
│  └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      DATA SOURCE LAYER                          │
│                   (VehicleStateService)                         │
│                                                                 │
│  Observable Streams:                                            │
│    manufacturers$, models$, vehicles$, filters$, pagination$    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         API LAYER                               │
│                      (VehicleService)                           │
│                                                                 │
│  HTTP Endpoints:                                                │
│    GET /api/v1/manufacturers                                    │
│    GET /api/v1/models?manufacturer=X                            │
│    GET /api/v1/vehicles?filters...&page=1&limit=20             │
└─────────────────────────────────────────────────────────────────┘
```

### Key Adapter Responsibilities

#### 1. Data Transformation (Source → Component)

```typescript
// Adapter transforms API response to Picker format
manufacturers$.subscribe(manufacturers => {
  // Source schema: Manufacturer[]
  // { name: string, vehicle_count: number, ... }

  // Transform to component schema: PickerData[]
  this.pickerData = manufacturers.map(m => ({
    label: m.name,              // Required by ac-picker
    value: m.name,              // Required by ac-picker
    count: m.vehicle_count      // Optional display enhancement
  }));
});
```

#### 2. Event Handling (Component → Source)

```typescript
// Adapter translates component events to state service calls
onManufacturerChange(selectedValues: string[]): void {
  const manufacturer = selectedValues[0];

  // Component emits generic string[]
  // Adapter translates to domain-specific action
  this.vehicleState.selectManufacturer(manufacturer);
}
```

#### 3. Configuration Mapping

```typescript
// Adapter creates component configuration from domain requirements
filterConfig: FilterConfig = {
  fields: [
    {
      key: 'body_class',           // Maps to vehicle.body_class
      label: 'Body Class',          // User-facing label
      type: FilterFieldType.SELECT, // Component control type
      placeholder: 'Select body class'
    },
    {
      key: 'year_min',             // Maps to vehicle.year
      label: 'From Year',
      type: FilterFieldType.NUMBER,
      validation: [
        { type: 'min', value: 1900, message: 'Year must be 1900 or later' }
      ]
    }
  ]
};
```

### Benefits of Adapter Pattern

1. **Reusability** - Same components work across different applications and domains
2. **Decoupling** - Components don't depend on specific backend implementations
3. **Testability** - Adapters can be tested independently with mock data
4. **Flexibility** - Easy to switch data sources without changing components
5. **Maintainability** - Component bugs fixed once benefit all consumers
6. **Consistency** - UI/UX patterns consistent across application

### Adapter Implementation Checklist

For each new data source integration, developers must create:

- [ ] **Data Models** - TypeScript interfaces for source data
- [ ] **Transformation Functions** - Map source data → component data
- [ ] **Configuration Objects** - PickerConfig, FilterConfig, TableConfig
- [ ] **Event Handlers** - Translate component events → state updates
- [ ] **State Service** (if needed) - Manage data fetching and state
- [ ] **Validation Logic** - Ensure data integrity
- [ ] **Error Handling** - Handle API failures gracefully
- [ ] **Loading States** - Provide feedback during data operations

---

## Architecture Overview

### Component Hierarchy

```
ComponentsComponent (Page)
├── ac-picker (Manufacturer)
│   ├── Data: manufacturers mapped to {label, value, count}
│   ├── Config: single selection, search enabled
│   └── Events: selectionChange → selectManufacturer()
│
├── ac-picker (Model)
│   ├── Data: models filtered by manufacturer
│   ├── Config: single selection, search enabled
│   └── Events: selectionChange → updateFilters({model})
│
├── ac-query-filter (Additional Filters)
│   ├── Config: body_class (select), year_min/max (number)
│   ├── fieldOptions: body_classes from API
│   └── Events: filtersChange → updateFilters()
│
└── ac-data-table (Results)
    ├── Data: vehicles array
    ├── Columns: vehicle_id, year, manufacturer, model, body_class
    ├── Config: backend sorting/pagination
    └── Events: sortChange, pageChange, pageSizeChange
```

### State Management Flow

```
┌──────────────┐
│ User Action  │ (click manufacturer)
└──────┬───────┘
       │
       ↓
┌──────────────────────┐
│ Component Event      │ selectionChange(['Ford'])
└──────┬───────────────┘
       │
       ↓
┌──────────────────────────────────┐
│ Adapter Handler                  │ onManufacturerChange()
└──────┬───────────────────────────┘
       │
       ↓
┌──────────────────────────────────┐
│ State Service Action             │ selectManufacturer('Ford')
└──────┬───────────────────────────┘
       │
       ↓
┌──────────────────────────────────┐
│ State Service Updates            │
│  - filters$.next({manufacturer}) │
│  - Triggers API calls            │
│  - models$ updates               │
│  - vehicles$ updates             │
└──────┬───────────────────────────┘
       │
       ↓
┌──────────────────────────────────┐
│ Adapter Subscriptions            │
│  - Transform new models data     │
│  - Transform new vehicles data   │
│  - Update component inputs       │
└──────┬───────────────────────────┘
       │
       ↓
┌──────────────────────┐
│ Components Re-render │
└──────────────────────┘
```

---

## Component Adapter Pattern

### ac-picker Adapter

**Purpose:** Transform hierarchical or flat data sources into picker format.

**Input Requirements:**
```typescript
interface PickerData {
  label: string;      // Display text
  value: any;         // Selection value
  count?: number;     // Optional badge count
  children?: PickerData[]; // Optional hierarchy
}
```

**Configuration:**
```typescript
interface PickerConfig {
  title?: string;
  searchPlaceholder?: string;
  showSearch?: boolean;
  selectionMode?: 'single' | 'multiple' | 'hierarchical';
  maxHeight?: string;
  showCounts?: boolean;
  allowDeselect?: boolean;
}
```

**Adapter Implementation Pattern:**
```typescript
// 1. Subscribe to data source
dataSource$.subscribe(items => {
  // 2. Transform to picker format
  this.pickerData = items.map(item => ({
    label: item[labelField],
    value: item[valueField],
    count: item[countField]
  }));
});

// 3. Handle selection events
onSelectionChange(values: any[]): void {
  // 4. Translate to domain action
  this.stateService.updateSelection(values);
}
```

**Example Adapters:**

| Data Source | Label Field | Value Field | Count Field |
|-------------|-------------|-------------|-------------|
| Manufacturers | `name` | `name` | `vehicle_count` |
| Models | `name` | `name` | `vehicle_count` |
| Users | `displayName` | `userId` | `taskCount` |
| Products | `productName` | `sku` | `stockLevel` |
| Categories | `categoryName` | `id` | `itemCount` |

---

### ac-query-filter Adapter

**Purpose:** Generate dynamic filter forms from data source schema.

**Input Requirements:**
```typescript
interface FilterConfig {
  fields: FilterField[];
}

interface FilterField {
  key: string;                    // Property key to filter
  label: string;                  // Display label
  type: FilterFieldType;          // Control type
  placeholder?: string;
  validation?: ValidationRule[];
}

// Separate input for dropdown options
fieldOptions: Record<string, Array<{value: any, label: string}>>
```

**Field Types Available:**
- `TEXT` - Text input
- `NUMBER` - Number input
- `DATE` - Date picker
- `DATE_RANGE` - Start/end date
- `SELECT` - Dropdown (single)
- `MULTI_SELECT` - Dropdown (multiple)
- `BOOLEAN` - Checkbox/toggle
- `SLIDER` - Range slider
- `AUTOCOMPLETE` - Search with suggestions

**Adapter Implementation Pattern:**
```typescript
// 1. Define filter configuration
filterConfig: FilterConfig = {
  fields: [
    {
      key: 'sourceFieldName',
      label: 'User Label',
      type: FilterFieldType.SELECT,
      placeholder: 'Choose...'
    }
  ]
};

// 2. Populate dropdown options from API
availableOptions$.subscribe(options => {
  this.fieldOptions['sourceFieldName'] = options.map(opt => ({
    value: opt.id,
    label: `${opt.name} (${opt.count})`
  }));
});

// 3. Handle filter changes
onFiltersChange(filters: any): void {
  // 4. Update state with new filters
  this.stateService.updateFilters(filters);
}
```

**Validation Adapter:**
```typescript
// Map business rules to validation config
validation: [
  {
    type: 'required',
    message: 'Field is required'
  },
  {
    type: 'min',
    value: minValue,
    message: `Minimum is ${minValue}`
  },
  {
    type: 'max',
    value: maxValue,
    message: `Maximum is ${maxValue}`
  },
  {
    type: 'pattern',
    value: /regex/,
    message: 'Invalid format'
  }
]
```

---

### ac-data-table Adapter

**Purpose:** Display tabular data with sorting, filtering, pagination.

**Input Requirements:**
```typescript
interface ColumnConfig {
  key: string;           // Property key in data object
  title: string;         // Column header
  dataType?: ColumnDataType;
  width?: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  filterable?: boolean;
  visible?: boolean;
  cellRenderer?: (value: any) => string;
}

interface TableConfig {
  pagination?: boolean;
  pageSize?: number;
  frontendSorting?: boolean;    // Client-side vs server-side
  frontendPagination?: boolean;
  frontendFiltering?: boolean;
  multiSort?: boolean;
  selectionMode?: 'none' | 'single' | 'multiple';
  showColumnManager?: boolean;
  showExport?: boolean;
}
```

**Adapter Implementation Pattern:**
```typescript
// 1. Define columns matching data schema
columns: ColumnConfig[] = [
  {
    key: 'id',              // Must match property in data objects
    title: 'ID',
    dataType: ColumnDataType.TEXT,
    width: '100px',
    sortable: true
  },
  {
    key: 'name',
    title: 'Name',
    sortable: true,
    filterable: true
  }
];

// 2. Configure table behavior
config: TableConfig = {
  frontendSorting: false,    // Server handles sorting
  frontendPagination: false, // Server handles pagination
  pageSize: 20,
  multiSort: false
};

// 3. Subscribe to data source
dataSource$.subscribe(items => {
  this.tableData = items;  // Must have properties matching column keys
});

// 4. Subscribe to pagination
pagination$.subscribe(p => {
  this.totalRecords = p.total;
});

// 5. Handle table events
onSortChange(sortState: SortState[]): void {
  const sort = sortState[0];
  this.stateService.sortByColumn(sort.column, sort.direction);
}

onPageChange(page: number): void {
  this.stateService.changePage(page);
}
```

**Cell Renderer Adapter:**
```typescript
// Custom display logic per column
{
  key: 'status',
  title: 'Status',
  cellRenderer: (value: string) => {
    // Transform raw value for display
    const statusMap = {
      'active': '✓ Active',
      'inactive': '✗ Inactive'
    };
    return statusMap[value] || value;
  }
}
```

---

## Data Flow Architecture

### Request Flow (User Action → API)

```
1. User interacts with component
   ↓
2. Component emits event
   ↓
3. Adapter handler receives event
   ↓
4. Handler calls state service method
   ↓
5. State service updates internal state
   ↓
6. State service triggers API request
   ↓
7. API returns response
   ↓
8. State service emits new data via Observable
```

### Response Flow (API → Component Update)

```
1. Observable emits new data
   ↓
2. Adapter subscription receives data
   ↓
3. Adapter transforms data to component format
   ↓
4. Adapter updates component @Input properties
   ↓
5. Component detects input change (ngOnChanges)
   ↓
6. Component re-renders with new data
```

### Example: Manufacturer Selection Flow

```typescript
// 1. USER ACTION
<ac-picker (selectionChange)="onManufacturerChange($event)">

// 2. ADAPTER HANDLER
onManufacturerChange(values: string[]): void {
  const manufacturer = values[0];

  // 3. STATE SERVICE CALL
  this.vehicleState.selectManufacturer(manufacturer);
}

// Inside VehicleStateService:
selectManufacturer(manufacturer: string | null): void {
  // 4. EMIT ACTION
  this.selectManufacturerAction$.next(manufacturer);
}

// 5. STATE REDUCER
this.filters$ = merge(
  this.selectManufacturerAction$.pipe(
    map(mfr => ({ manufacturer: mfr, model: null })) // Reset model
  ),
  // ... other actions
).pipe(
  scan((filters, update) => ({ ...filters, ...update })),
  shareReplay(1)
);

// 6. TRIGGER API
this.vehicles$ = this.filters$.pipe(
  switchMap(filters => this.api.getVehicles(filters)),
  catchError(err => { /* handle */ })
);

// 7. ADAPTER SUBSCRIPTION
this.vehicles$.subscribe(vehicles => {
  // 8. UPDATE COMPONENT INPUT
  this.tableData = vehicles;
  this.cdr.markForCheck();
});
```

---

## Feature Parity Requirements

### Objective

The Components page must achieve **100% functional equivalence** with the Discover page while demonstrating the adapter pattern for library component integration.

### Comparison Matrix

| Feature | Discover Page | Components Page | Status |
|---------|--------------|-----------------|--------|
| Manufacturer selection | nz-select dropdown | ac-picker | ⏳ In Progress |
| Model selection | nz-select dropdown | ac-picker | ⏳ In Progress |
| Body class filter | nz-select dropdown | ac-query-filter | ⏳ In Progress |
| Year range filter | Two nz-select dropdowns | ac-query-filter | ⏳ In Progress |
| Clear filters button | Custom button | ac-query-filter + custom | ⏳ In Progress |
| Results table | nz-table | ac-data-table | ⏳ In Progress |
| Column sorting | nz-table built-in | ac-data-table | ⏳ In Progress |
| Pagination | nz-table built-in | ac-data-table | ⏳ In Progress |
| Page size selector | nz-table built-in | ac-data-table | ⏳ In Progress |
| Loading states | nz-spin | ac-data-table built-in | ⏳ In Progress |
| Empty states | nz-empty | ac-data-table built-in | ⏳ In Progress |
| URL synchronization | Custom service | Same service | ⏳ In Progress |
| Browser back/forward | Custom service | Same service | ⏳ In Progress |

---

## Implementation Roadmap

### Phase 1: Data Adapter Layer ✅ Complete

**Goal:** Create transformation layer between VehicleStateService and components.

**Tasks:**
- [x] Map manufacturers → PickerData format
- [x] Map models → PickerData format
- [x] Map body_classes → FilterField options
- [x] Map vehicles → TableData format
- [x] Create ColumnConfig for vehicle properties
- [x] Define PickerConfig for both pickers
- [x] Define FilterConfig for additional filters
- [x] Define TableConfig for results table

**Files:**
- `components.component.ts` - Main adapter implementation
- `components.component.html` - Component integration

---

### Phase 2: Event Handler Adapters ⏳ In Progress

**Goal:** Connect component events to VehicleStateService actions.

**Tasks:**
- [ ] Implement `onManufacturerSelectionChange()`
  - Extracts value from string[]
  - Calls `state.selectManufacturer()`
  - Validates selection
- [ ] Implement `onModelSelectionChange()`
  - Extracts value from string[]
  - Calls `state.updateFilters({model})`
- [ ] Implement `onFiltersChange()`
  - Merges filter changes with existing filters
  - Calls `state.updateFilters()`
- [ ] Implement `onTableSortChange()`
  - Extracts column and direction from SortState[]
  - Calls `state.sortByColumn()`
- [ ] Implement `onTablePageChange()`
  - Calls `state.changePage()`
- [ ] Implement `onTablePageSizeChange()`
  - Calls `state.changePageSize()`
- [ ] Implement `clearFilters()`
  - Calls `state.clearFilters()`
  - Resets component-level state

**Testing:**
- Verify each handler updates state correctly
- Verify state changes trigger API calls
- Verify API responses update components

---

### Phase 3: State Synchronization ⏳ In Progress

**Goal:** Bidirectional sync between state service and components.

**Tasks:**
- [ ] Subscribe to `filters$` → Update picker selectedValues
- [ ] Subscribe to `filters$` → Update query-filter values
- [ ] Subscribe to `vehicles$` → Update table data
- [ ] Subscribe to `pagination$` → Update table pagination
- [ ] Subscribe to `sortState$` → Update table sort indicators
- [ ] Subscribe to `loading$` → Update loading states
- [ ] Handle subscription lifecycle (OnDestroy cleanup)

**Testing:**
- Verify URL params load initial state
- Verify browser back/forward buttons work
- Verify state persists across page navigation
- Verify no memory leaks from subscriptions

---

### Phase 4: Visual & UX Polish 📋 Planned

**Goal:** Match Discover page aesthetics and user experience.

**Tasks:**
- [ ] Apply consistent spacing (margins, padding)
- [ ] Match card styles and borders
- [ ] Match font sizes and weights
- [ ] Implement loading spinners during data fetch
- [ ] Implement empty states with helpful messages
- [ ] Add validation error displays
- [ ] Add success/error notifications
- [ ] Ensure responsive layout
- [ ] Test keyboard navigation
- [ ] Test screen reader accessibility

---

### Phase 5: Edge Case Handling 📋 Planned

**Goal:** Robust error handling and edge cases.

**Tasks:**
- [ ] Handle API failures gracefully
- [ ] Handle network timeouts
- [ ] Handle invalid filter combinations
- [ ] Handle empty data sets
- [ ] Handle very large data sets
- [ ] Handle rapid filter changes (debouncing)
- [ ] Handle browser back during loading
- [ ] Handle concurrent API requests
- [ ] Validate year ranges (min ≤ max)
- [ ] Prevent invalid page numbers

---

### Phase 6: Documentation 📋 Planned

**Goal:** Comprehensive adapter pattern documentation.

**Deliverables:**
- [ ] Component Integration Guide
- [ ] Adapter Pattern Cookbook
- [ ] API Reference for each component
- [ ] Data Transformation Examples
- [ ] Configuration Examples
- [ ] Troubleshooting Guide
- [ ] Migration Guide (from monolithic to components)
- [ ] Best Practices Document

---

## Validation Checklist

### Phase 1: Data Loading ✅

#### 1.1 Observable Data Emission
- [ ] Open Components page → `manufacturers$` emits data
- [ ] Check manufacturer count > 0
- [ ] Verify manufacturer data structure: `{name, vehicle_count}`
- [ ] Open browser console → No errors
- [ ] Check `models$` emits empty array initially
- [ ] Check `vehicles$` emits data (all vehicles)
- [ ] Check `pagination$` emits `{page: 1, limit: 20, total: X}`
- [ ] Check `availableFilters$` emits `{body_classes: []}`

#### 1.2 Adapter Transformations
- [ ] Manufacturer picker displays manufacturer names
- [ ] Each item shows count badge: "Name (123)"
- [ ] Model picker shows "No items found"
- [ ] Table displays vehicle data
- [ ] Table shows correct column headers

---

### Phase 2: Manufacturer Picker

#### 2.1 Data Display
- [ ] All manufacturers render in list
- [ ] Counts display correctly
- [ ] Scrollbar appears if list overflows
- [ ] Radio buttons display (single selection mode)

#### 2.2 Search Functionality
- [ ] Type in search box → List filters
- [ ] Search is case-insensitive
- [ ] Clear search → Full list returns
- [ ] Search with no matches → "No items found"

#### 2.3 Selection
- [ ] Click manufacturer → Radio selected
- [ ] Click same manufacturer → Deselects (if allowDeselect: true)
- [ ] Click different manufacturer → Previous deselects
- [ ] Selection triggers `selectionChange` event
- [ ] Event handler called with `['ManufacturerName']`

#### 2.4 Integration
- [ ] Selection calls `state.selectManufacturer()`
- [ ] `filters$` updates with `{manufacturer: 'X'}`
- [ ] `models$` updates with filtered models
- [ ] Model picker populates with models
- [ ] `vehicles$` updates with filtered vehicles
- [ ] Table updates with filtered vehicles
- [ ] URL updates with `?manufacturer=X`

---

### Phase 3: Model Picker

#### 3.1 Initial State
- [ ] Shows "No items found" when no manufacturer selected
- [ ] Displays "Select a manufacturer first" hint

#### 3.2 After Manufacturer Selection
- [ ] Model list populates
- [ ] Shows models only for selected manufacturer
- [ ] Counts display correctly
- [ ] Search box functional

#### 3.3 Selection
- [ ] Click model → Radio selected
- [ ] Selection triggers `selectionChange` event
- [ ] Event handler called with `['ModelName']`

#### 3.4 Integration
- [ ] Selection calls `state.updateFilters({model})`
- [ ] `filters$` updates with `{manufacturer: 'X', model: 'Y'}`
- [ ] `vehicles$` updates with filtered vehicles
- [ ] Table updates with filtered vehicles
- [ ] URL updates with `?manufacturer=X&model=Y`

#### 3.5 Manufacturer Change
- [ ] Change manufacturer → Model selection clears
- [ ] Model list updates for new manufacturer
- [ ] Previous model removed from URL params

---

### Phase 4: Query Filter

#### 4.1 Body Class Filter
- [ ] Dropdown displays all body_classes
- [ ] Options show format: "Value (123)"
- [ ] Dropdown is searchable
- [ ] Clear button works
- [ ] Selection updates `filterValues.body_class`

#### 4.2 Year Min Filter
- [ ] Input accepts numbers only
- [ ] Placeholder: "From year"
- [ ] Min validation: >= 1900
- [ ] Max validation: <= 2025
- [ ] Invalid value → Error message displays
- [ ] Valid value → Error clears

#### 4.3 Year Max Filter
- [ ] Input accepts numbers only
- [ ] Placeholder: "To year"
- [ ] Min validation: >= 1900
- [ ] Max validation: <= 2025
- [ ] Cross validation: year_max >= year_min
- [ ] year_max < year_min → Warning displays

#### 4.4 Filter Integration
- [ ] Change body_class → `filtersChange` emits
- [ ] Change year_min → `filtersChange` emits
- [ ] Change year_max → `filtersChange` emits
- [ ] Event calls `state.updateFilters()`
- [ ] `vehicles$` updates with filtered results
- [ ] Table updates
- [ ] URL updates with all filter params

#### 4.5 Clear Filters
- [ ] Click "Clear All Filters" button
- [ ] Manufacturer picker clears
- [ ] Model picker clears
- [ ] Body class dropdown clears
- [ ] Year inputs clear
- [ ] `state.clearFilters()` called
- [ ] Table shows all vehicles
- [ ] URL params removed

---

### Phase 5: Data Table

#### 5.1 Column Display
- [ ] Vehicle ID column renders
- [ ] Year column renders
- [ ] Manufacturer column renders
- [ ] Model column renders
- [ ] Body Class column renders
- [ ] Body Class shows "-" for empty values

#### 5.2 Data Display
- [ ] All vehicle rows render
- [ ] Cell values display correctly
- [ ] No undefined or [object Object]
- [ ] Proper alignment (numbers right-aligned)

#### 5.3 Sorting
- [ ] Click Year header → Sorts ascending
- [ ] Click again → Sorts descending
- [ ] Click again → Clears sort
- [ ] Sort icon indicates direction
- [ ] Multiple clicks cycle correctly
- [ ] Only one column sorted (multiSort: false)

#### 5.4 Sort Integration
- [ ] Sort emits `sortChange` event
- [ ] Event includes `{column: 'year', direction: 'asc'}`
- [ ] Event calls `state.sortByColumn()`
- [ ] API request includes `?sortBy=year&sortOrder=asc`
- [ ] `vehicles$` emits sorted data
- [ ] Table re-renders with sorted data
- [ ] URL updates with sort params

#### 5.5 Pagination
- [ ] Page size dropdown shows [10, 20, 50, 100]
- [ ] Default page size: 20
- [ ] Current page indicator shows page 1
- [ ] Total records displays: "Showing 1-20 of 793 vehicles"
- [ ] Next page button enabled (if more pages)
- [ ] Previous page button disabled (on page 1)

#### 5.6 Pagination Integration
- [ ] Click next page → `pageChange` emits 2
- [ ] Event calls `state.changePage(2)`
- [ ] API request includes `?page=2`
- [ ] Table displays rows 21-40
- [ ] Total count unchanged
- [ ] URL updates: `?page=2`

#### 5.7 Page Size Change
- [ ] Change page size to 50
- [ ] Event emits `pageSizeChange` with 50
- [ ] Event calls `state.changePageSize(50)`
- [ ] API request includes `?limit=50`
- [ ] Table displays 50 rows
- [ ] Page resets to 1
- [ ] URL updates: `?limit=50`

#### 5.8 Loading States
- [ ] During API request → Spinner displays
- [ ] Spinner overlays table (doesn't block)
- [ ] Data arrives → Spinner disappears

#### 5.9 Empty States
- [ ] Filters produce 0 results → "No data available"
- [ ] Empty state includes icon
- [ ] Empty state message helpful

---

### Phase 6: URL Synchronization

#### 6.1 Filters → URL
- [ ] Select manufacturer → URL has `?manufacturer=Ford`
- [ ] Select model → URL has `?manufacturer=Ford&model=F-150`
- [ ] Select body_class → URL adds `&body_class=Truck`
- [ ] Set year_min → URL adds `&year_min=2000`
- [ ] Set year_max → URL adds `&year_max=2020`

#### 6.2 Pagination → URL
- [ ] Go to page 2 → URL has `&page=2`
- [ ] Page 1 → No page param (omitted)
- [ ] Change to 50 per page → URL has `&limit=50`
- [ ] 20 per page → No limit param (omitted)

#### 6.3 Sorting → URL
- [ ] Sort by year asc → URL has `&sortBy=year&sortOrder=asc`
- [ ] Sort desc → URL has `&sortOrder=desc`
- [ ] Clear sort → Sort params removed

#### 6.4 URL → State (Deep Linking)
- [ ] Paste URL with params → Page loads with filters applied
- [ ] URL: `?manufacturer=Ford` → Ford selected in picker
- [ ] URL: `?page=3` → Table shows page 3
- [ ] URL: `?sortBy=year&sortOrder=desc` → Table sorted desc

#### 6.5 Browser Navigation
- [ ] Apply filter → Click back → Filter clears
- [ ] Click forward → Filter re-applies
- [ ] Multiple filter changes → Back steps through each
- [ ] Back to empty URL → All filters cleared

---

### Phase 7: Visual & UX Parity

#### 7.1 Layout
- [ ] Page title: "Vehicle Discovery (Refactored with Auto Components)"
- [ ] Subtitle explains component usage
- [ ] Filter card displays above table
- [ ] Manufacturer and Model side-by-side
- [ ] Query filter below pickers
- [ ] Table below filters
- [ ] Info card explains benefits

#### 7.2 Spacing & Typography
- [ ] Card margins match Discover page
- [ ] Input padding consistent
- [ ] Font sizes match
- [ ] Font weights match
- [ ] Line heights comfortable

#### 7.3 Colors & Styles
- [ ] Primary color matches theme
- [ ] Border colors consistent
- [ ] Hover states indicate interactivity
- [ ] Selected states clearly visible
- [ ] Disabled states grayed out

#### 7.4 Responsive Behavior
- [ ] Layout adjusts on narrow screens
- [ ] Filters stack vertically on mobile
- [ ] Table scrolls horizontally if needed
- [ ] Touch targets adequate for mobile

#### 7.5 Accessibility
- [ ] All inputs have labels
- [ ] Focus indicators visible
- [ ] Tab order logical
- [ ] Screen reader announces changes
- [ ] Color contrast meets WCAG AA

---

### Phase 8: Integration Testing

#### 8.1 End-to-End Scenarios

**Scenario 1: Browse All Vehicles**
- [ ] Load page with no URL params
- [ ] Table shows 20 vehicles (page 1)
- [ ] Pagination shows "Showing 1-20 of 793"
- [ ] No filters selected
- [ ] Can navigate pages

**Scenario 2: Filter by Manufacturer**
- [ ] Search for "Ford" in manufacturer picker
- [ ] Select "Ford"
- [ ] Model picker populates with Ford models
- [ ] Table filters to Ford vehicles only
- [ ] URL: `?manufacturer=Ford`
- [ ] Total count updates

**Scenario 3: Filter by Manufacturer + Model**
- [ ] Manufacturer: "Ford" selected
- [ ] Model: "F-150" selected
- [ ] Table shows only Ford F-150s
- [ ] URL: `?manufacturer=Ford&model=F-150`
- [ ] Total count reduced

**Scenario 4: Add Body Class Filter**
- [ ] Existing: Ford + F-150
- [ ] Select body_class: "Pickup"
- [ ] Table further filtered
- [ ] URL: `?manufacturer=Ford&model=F-150&body_class=Pickup`

**Scenario 5: Add Year Range**
- [ ] Existing filters maintained
- [ ] Set year_min: 2015
- [ ] Set year_max: 2020
- [ ] Table shows 2015-2020 Ford F-150 Pickups
- [ ] URL includes year params

**Scenario 6: Sort Results**
- [ ] Click "Year" column
- [ ] Sorts ascending (oldest first)
- [ ] Click again → Descending (newest first)
- [ ] URL includes sort params
- [ ] Filters maintained

**Scenario 7: Navigate Pages**
- [ ] Results span multiple pages
- [ ] Go to page 2
- [ ] Different vehicles display
- [ ] Filters and sort maintained
- [ ] URL: `...&page=2`

**Scenario 8: Change Page Size**
- [ ] Select 50 per page
- [ ] More rows display
- [ ] Page resets to 1
- [ ] Total pages recalculated
- [ ] URL: `...&limit=50`

**Scenario 9: Clear All Filters**
- [ ] Multiple filters applied
- [ ] Click "Clear All Filters"
- [ ] All pickers reset
- [ ] Query filter resets
- [ ] Table shows all vehicles
- [ ] URL has no filter params
- [ ] Pagination resets to page 1

**Scenario 10: Deep Link**
- [ ] Copy URL with multiple params
- [ ] Open in new tab
- [ ] All filters restored
- [ ] Sort and pagination restored
- [ ] Table shows correct data

**Scenario 11: Browser Back/Forward**
- [ ] Apply filters: Ford → F-150 → 2015-2020
- [ ] Click back → Year range clears
- [ ] Click back → Model clears
- [ ] Click back → Manufacturer clears
- [ ] Click forward 3 times → All filters restored

#### 8.2 Edge Cases

**Empty Results**
- [ ] Filter: year_min=1900, year_max=1901
- [ ] Table shows "No data available"
- [ ] Pagination hidden
- [ ] No errors in console

**Invalid Year Range**
- [ ] Set year_min=2020
- [ ] Set year_max=2010
- [ ] Warning displays: "From cannot be greater than To"
- [ ] Still allows entry (doesn't block)

**API Failure**
- [ ] Simulate network error (disconnect)
- [ ] Error notification displays
- [ ] Table shows previous data (doesn't crash)
- [ ] Retry mechanism available

**Rapid Filter Changes**
- [ ] Quickly change manufacturer 5 times
- [ ] Only final selection processed
- [ ] No duplicate API calls
- [ ] Debouncing works correctly

**Large Dataset**
- [ ] Clear all filters (793 vehicles)
- [ ] Pagination works smoothly
- [ ] Jump to last page → Correct data
- [ ] Performance acceptable

**Special Characters**
- [ ] Search picker for "O'Reilly"
- [ ] Search handles apostrophe
- [ ] Select works correctly
- [ ] URL encodes correctly

---

## Success Criteria

### Functional Requirements ✅

- [ ] All features of Discover page replicated
- [ ] No regressions in functionality
- [ ] All user interactions work identically
- [ ] Data accuracy maintained
- [ ] Performance equal or better

### Code Quality ✅

- [ ] Adapter pattern clearly demonstrated
- [ ] Data transformations isolated and testable
- [ ] Component configurations well-documented
- [ ] No direct dependencies on Vehicle domain in library
- [ ] Subscriptions properly cleaned up
- [ ] Change detection optimized

### Documentation ✅

- [ ] Feature parity checklist complete
- [ ] Adapter pattern explained
- [ ] Data transformation examples provided
- [ ] Configuration examples for each component
- [ ] Integration guide for future developers
- [ ] Migration playbook available

### Reusability ✅

- [ ] Components work with different data schemas
- [ ] Adapter pattern applicable to other domains
- [ ] Configuration approach scalable
- [ ] No hardcoded assumptions about vehicle data

---

## Documentation Requirements

Upon completion of feature parity validation, create the following documentation:

### 1. Component Integration Guide

**Audience:** Developers integrating components into new applications

**Contents:**
- Installation and setup
- Importing components
- Basic usage examples
- Configuration options
- Common patterns

**Example Structure:**
```markdown
# ac-picker Integration Guide

## Installation
npm install auto-components

## Import
import { PickerComponent } from 'auto-components';

## Basic Usage
<ac-picker [data]="items" (selectionChange)="onSelect($event)">

## Data Format
Items must have: {label, value, count?}

## Configuration
[Full PickerConfig reference]
```

---

### 2. Adapter Pattern Cookbook

**Audience:** Developers creating adapters for new data sources

**Contents:**
- Adapter responsibilities
- Data transformation patterns
- Event handling patterns
- State management integration
- Testing strategies

**Example Recipes:**

**Recipe: User Directory Picker**
```typescript
// Source: User API
interface User {
  userId: string;
  displayName: string;
  department: string;
  taskCount: number;
}

// Adapter
users$.subscribe(users => {
  this.pickerData = users.map(u => ({
    label: `${u.displayName} (${u.department})`,
    value: u.userId,
    count: u.taskCount
  }));
});
```

**Recipe: Product Inventory Filter**
```typescript
// Source: Product API
interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

// Adapter
filterConfig: FilterConfig = {
  fields: [
    {
      key: 'category',
      label: 'Category',
      type: FilterFieldType.SELECT
    },
    {
      key: 'price_min',
      label: 'Min Price',
      type: FilterFieldType.NUMBER,
      validation: [
        { type: 'min', value: 0, message: 'Price cannot be negative' }
      ]
    }
  ]
};
```

---

### 3. API Reference

**Audience:** Developers needing detailed component API documentation

**Contents:** (For each component)
- All @Input properties with types
- All @Output events with payloads
- Configuration interfaces
- Data interfaces
- Method signatures (if any public methods)
- CSS classes for styling

---

### 4. Data Transformation Examples

**Audience:** Developers unsure how to transform their data

**Contents:**
- Common API response formats
- Transformation functions
- Nested/hierarchical data handling
- Null/undefined handling
- Type conversions

**Example:**
```typescript
// Problem: API returns snake_case, components expect camelCase
const apiResponse = {
  user_id: 123,
  first_name: 'John',
  last_name: 'Doe'
};

// Solution: Transform in adapter
const transformed = {
  label: `${apiResponse.first_name} ${apiResponse.last_name}`,
  value: apiResponse.user_id
};
```

---

### 5. Configuration Examples

**Audience:** Developers customizing component behavior

**Contents:**
- Complete configuration examples
- Common customization scenarios
- Performance tuning options
- Accessibility configurations

---

### 6. Troubleshooting Guide

**Audience:** Developers encountering issues

**Contents:**
- Common errors and solutions
- Debugging techniques
- Performance issues
- Browser compatibility

**Common Issues:**

| Error | Cause | Solution |
|-------|-------|----------|
| "NgClass cannot toggle undefined" | Component property undefined | Provide default value or use `|| ''` |
| "Picker shows empty" | Wrong data format | Verify {label, value} structure |
| "Table columns don't match" | Column key doesn't match data property | Check ColumnConfig keys match data |
| "Infinite API calls" | No debouncing/deduplication | Use RxJS debounceTime, distinctUntilChanged |

---

### 7. Migration Guide

**Audience:** Teams migrating from monolithic to component-based

**Contents:**
- Assessment checklist
- Step-by-step migration process
- Before/after code comparisons
- Testing strategy
- Rollback plan

**Migration Steps:**
1. Identify data source and schema
2. Create state service (if not exists)
3. Create adapter component
4. Implement data transformations
5. Implement event handlers
6. Test feature parity
7. Deploy alongside old page
8. A/B test
9. Switch default
10. Remove old implementation

---

### 8. Best Practices

**Audience:** All developers

**Contents:**
- Code organization
- Naming conventions
- Performance optimization
- Accessibility guidelines
- Testing strategies

**Key Practices:**

✅ **DO:**
- Keep adapters thin (transform only)
- Use state services for business logic
- Subscribe in ngOnInit, unsubscribe in ngOnDestroy
- Use trackBy functions in *ngFor
- Use ChangeDetectionStrategy.OnPush
- Provide meaningful error messages
- Document transformation logic

❌ **DON'T:**
- Put business logic in adapter layer
- Subscribe without unsubscribing
- Transform data in templates
- Access component internals directly
- Hardcode configuration values
- Ignore TypeScript errors
- Skip testing

---

## Appendix A: Component Interface Reference

### ac-picker

```typescript
@Component({ selector: 'ac-picker' })
export class PickerComponent {
  @Input() config: PickerConfig;
  @Input() data: any[];  // Items with {label, value, count?}
  @Input() selectedValues: any[];
  @Output() selectionChange = new EventEmitter<any[]>();
  @Output() nodesChange = new EventEmitter<PickerNode[]>();
}

interface PickerConfig {
  title?: string;
  searchPlaceholder?: string;
  showSearch?: boolean;
  selectionMode?: 'single' | 'multiple' | 'hierarchical';
  maxHeight?: string;
  showCounts?: boolean;
  expandable?: boolean;
  virtualScroll?: boolean;
  allowDeselect?: boolean;
}
```

### ac-query-filter

```typescript
@Component({ selector: 'ac-query-filter' })
export class QueryFilterComponent {
  @Input() config: FilterConfig;
  @Input() filters: any;  // Current filter values
  @Input() fieldOptions: Record<string, Array<{value: any, label: string}>>;
  @Output() filtersChange = new EventEmitter<any>();
  @Output() validationChange = new EventEmitter<boolean>();
}

interface FilterConfig {
  fields: FilterField[];
}

interface FilterField {
  key: string;
  label: string;
  type: FilterFieldType;
  placeholder?: string;
  validation?: ValidationRule[];
  visible?: boolean | (() => boolean);
}

enum FilterFieldType {
  TEXT = 'text',
  NUMBER = 'number',
  DATE = 'date',
  DATE_RANGE = 'date_range',
  SELECT = 'select',
  MULTI_SELECT = 'multi_select',
  BOOLEAN = 'boolean',
  SLIDER = 'slider',
  AUTOCOMPLETE = 'autocomplete'
}
```

### ac-data-table

```typescript
@Component({ selector: 'ac-data-table' })
export class DataTableComponent {
  @Input() data: any[];
  @Input() columns: ColumnConfig[];
  @Input() config: TableConfig;
  @Input() totalRecords: number;
  @Output() sortChange = new EventEmitter<SortState[]>();
  @Output() filterChange = new EventEmitter<FilterState[]>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();
  @Output() selectionChange = new EventEmitter<any[]>();
  @Output() rowClick = new EventEmitter<any>();
}

interface ColumnConfig {
  key: string;
  title: string;
  dataType?: ColumnDataType;
  width?: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  filterable?: boolean;
  resizable?: boolean;
  visible?: boolean;
  cellRenderer?: (value: any, row: any) => string;
}

interface TableConfig {
  title?: string;
  showTitle?: boolean;
  pagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  frontendSorting?: boolean;
  frontendPagination?: boolean;
  frontendFiltering?: boolean;
  multiSort?: boolean;
  selectionMode?: 'none' | 'single' | 'multiple';
  showColumnManager?: boolean;
  showExport?: boolean;
  bordered?: boolean;
  hoverable?: boolean;
  striped?: boolean;
}
```

---

## Appendix B: State Service Contract

For library components to work with state management, the state service must implement:

```typescript
interface DataStateService<T, F> {
  // Observables (outputs)
  data$: Observable<T[]>;
  filters$: Observable<F>;
  pagination$: Observable<Pagination>;
  sortState$: Observable<SortState>;
  loading$: Observable<boolean>;

  // Actions (inputs)
  initialize(params: any): void;
  updateFilters(filters: Partial<F>): void;
  clearFilters(): void;
  sortByColumn(column: string, order: 'asc' | 'desc'): void;
  clearSort(): void;
  changePage(page: number): void;
  changePageSize(size: number): void;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface SortState {
  sortBy: string | null;
  sortOrder: 'asc' | 'desc' | null;
}
```

This contract ensures adapters can work with any state service implementation.

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-10-27 | Initial release with complete adapter pattern documentation |

---

**Document Maintained By:** Auto Components Library Team
**Last Reviewed:** 2025-10-27
**Next Review:** After feature parity validation complete
