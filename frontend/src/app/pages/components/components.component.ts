import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, Subject, combineLatest } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged, skip } from 'rxjs/operators';
import {
  Manufacturer,
  Model,
  Vehicle,
  Filters
} from '../../services/vehicle.service';
import { VehicleStateService } from '../../features/vehicles/services/vehicle-state.service';
import { VehicleSearchFilters, Pagination } from '../../features/vehicles/models/vehicle.model';
import {
  FilterConfig,
  FilterFieldType,
  PickerConfig,
  PickerSelectionMode,
  ColumnConfig,
  TableConfig,
  ColumnDataType,
  ColumnAlignment,
  SortState,
  FilterState,
  SelectionMode
} from 'auto-components';

@Component({
  selector: 'app-components',
  templateUrl: './components.component.html',
  styleUrls: ['./components.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ComponentsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Expose observables
  manufacturers$: Observable<Manufacturer[]> = this.state.manufacturers$;
  models$: Observable<Model[]> = this.state.models$;
  vehicles$: Observable<Vehicle[]> = this.state.vehicles$;
  availableFilters$: Observable<Filters | null> = this.state.availableFilters$;
  loading$: Observable<boolean> = this.state.loading$;
  pagination$: Observable<Pagination> = this.state.pagination$;

  // Local state
  searchFilters: VehicleSearchFilters = {
    manufacturer: null,
    model: null,
    body_class: null,
    year: null,
    year_min: null,
    year_max: null
  };

  currentSort: { sortBy: string | null; sortOrder: 'asc' | 'desc' | null } = {
    sortBy: null,
    sortOrder: null
  };

  // Year range for filters (1900-2025)
  availableYears: number[] = [];

  // Picker configuration for manufacturer/model
  manufacturerPickerConfig: PickerConfig = {
    title: 'Select Manufacturer',
    searchPlaceholder: 'Search manufacturers...',
    showSearch: true,
    selectionMode: PickerSelectionMode.SINGLE,
    maxHeight: '400px'
  };

  manufacturerPickerData: any[] = [];
  selectedManufacturerValues: string[] = [];

  // Model picker configuration
  modelPickerConfig: PickerConfig = {
    title: 'Select Model',
    searchPlaceholder: 'Search models...',
    showSearch: true,
    selectionMode: PickerSelectionMode.SINGLE,
    maxHeight: '400px'
  };

  modelPickerData: any[] = [];
  selectedModelValues: string[] = [];

  // Expose Math to template
  Math = Math;

  // QueryFilter configuration
  filterConfig: FilterConfig = {
    fields: [
      {
        key: 'body_class',
        label: 'Body Class',
        type: FilterFieldType.SELECT,
        placeholder: 'Select body class'
      },
      {
        key: 'year_min',
        label: 'From Year',
        type: FilterFieldType.NUMBER,
        placeholder: 'From year',
        validation: [
          { type: 'min', value: 1900, message: 'Year must be 1900 or later' },
          { type: 'max', value: 2025, message: 'Year must be 2025 or earlier' }
        ]
      },
      {
        key: 'year_max',
        label: 'To Year',
        type: FilterFieldType.NUMBER,
        placeholder: 'To year',
        validation: [
          { type: 'min', value: 1900, message: 'Year must be 1900 or later' },
          { type: 'max', value: 2025, message: 'Year must be 2025 or earlier' }
        ]
      }
    ]
  };

  filterValues: any = {
    body_class: null,
    year_min: null,
    year_max: null
  };

  // Field options for dropdowns (dynamically populated)
  fieldOptions: Record<string, any[]> = {
    body_class: []
  };

  // DataTable configuration
  tableColumns: ColumnConfig[] = [
    {
      key: 'vehicle_id',
      title: 'Vehicle ID',
      dataType: ColumnDataType.TEXT,
      width: '200px',
      sortable: true,
      filterable: false
    },
    {
      key: 'year',
      title: 'Year',
      dataType: ColumnDataType.NUMBER,
      width: '100px',
      align: ColumnAlignment.CENTER,
      sortable: true,
      filterable: true
    },
    {
      key: 'manufacturer',
      title: 'Manufacturer',
      dataType: ColumnDataType.TEXT,
      width: '200px',
      sortable: true,
      filterable: true
    },
    {
      key: 'model',
      title: 'Model',
      dataType: ColumnDataType.TEXT,
      width: '200px',
      sortable: true,
      filterable: true
    },
    {
      key: 'body_class',
      title: 'Body Class',
      dataType: ColumnDataType.TEXT,
      width: '150px',
      sortable: true,
      filterable: true,
      cellRenderer: (value: string) => value || '-'
    }
  ];

  tableConfig: TableConfig = {
    title: 'Vehicle Search Results',
    showTitle: true,
    showSearch: false,
    showColumnManager: true,
    showExport: false,
    pagination: true,
    pageSize: 20,
    pageSizeOptions: [10, 20, 50, 100],
    bordered: true,
    hoverable: true,
    striped: false,
    size: 'default',
    multiSort: false,
    frontendSorting: false, // Backend sorting
    frontendPagination: false, // Backend pagination
    frontendFiltering: false, // Backend filtering
    selectionMode: SelectionMode.NONE
  };

  tableData: Vehicle[] = [];
  tableTotalRecords = 0;

  constructor(
    private state: VehicleStateService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    // Generate year range
    for (let year = 2025; year >= 1900; year--) {
      this.availableYears.push(year);
    }
  }

  ngOnInit(): void {
    // Initialize from URL params
    const initialParams = this.route.snapshot.queryParams;
    this.state.initialize(initialParams);

    // Sync local state with state service
    this.state.filters$
      .pipe(takeUntil(this.destroy$))
      .subscribe(filters => {
        this.searchFilters = { ...filters };
        this.filterValues = {
          body_class: filters.body_class,
          year_min: filters.year_min,
          year_max: filters.year_max
        };

        // Update selected values for pickers
        if (filters.manufacturer) {
          this.selectedManufacturerValues = [filters.manufacturer];
        } else {
          this.selectedManufacturerValues = [];
        }

        if (filters.model) {
          this.selectedModelValues = [filters.model];
        } else {
          this.selectedModelValues = [];
        }

        this.cdr.markForCheck();
      });

    // Sync sort state
    this.state.sortState$
      .pipe(takeUntil(this.destroy$))
      .subscribe(sort => {
        this.currentSort = sort;
        this.cdr.markForCheck();
      });

    // Sync vehicles data for table
    this.vehicles$
      .pipe(takeUntil(this.destroy$))
      .subscribe(vehicles => {
        this.tableData = vehicles;
        this.cdr.markForCheck();
      });

    // Sync pagination
    this.pagination$
      .pipe(takeUntil(this.destroy$))
      .subscribe(pagination => {
        this.tableTotalRecords = pagination.total;
        this.tableConfig = {
          ...this.tableConfig,
          pageSize: pagination.limit,
          page: pagination.page
        };
        this.cdr.markForCheck();
      });

    // Build manufacturer picker data
    this.manufacturers$
      .pipe(takeUntil(this.destroy$))
      .subscribe(manufacturers => {
        this.manufacturerPickerData = manufacturers.map(mfr => ({
          label: mfr.name,
          value: mfr.name,
          count: mfr.vehicle_count
        }));
        this.cdr.markForCheck();
      });

    // Build model picker data
    this.models$
      .pipe(takeUntil(this.destroy$))
      .subscribe(models => {
        this.modelPickerData = models.map(model => ({
          label: model.name,
          value: model.name,
          count: model.vehicle_count
        }));
        this.cdr.markForCheck();
      });

    // Build body class filter options
    this.availableFilters$
      .pipe(takeUntil(this.destroy$))
      .subscribe(filters => {
        if (filters?.body_classes) {
          this.fieldOptions['body_class'] = filters.body_classes.map(bc => ({
            value: bc.value,
            label: `${bc.value} (${bc.count})`
          }));
        }
        this.cdr.markForCheck();
      });

    // Subscribe to state changes to update URL
    combineLatest([
      this.state.filters$,
      this.state.pagination$,
      this.state.sortState$
    ])
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(300),
        distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr))
      )
      .subscribe(([filters, pagination, sort]) => {
        this.updateUrlParams(filters, pagination, sort);
      });

    // Handle browser back/forward
    this.route.queryParams
      .pipe(
        skip(1),
        takeUntil(this.destroy$),
        distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr))
      )
      .subscribe(params => {
        this.state.initialize(params);
      });
  }

  // Manufacturer picker selection handler
  onManufacturerSelectionChange(selectedValues: string[]): void {
    const manufacturer = selectedValues.length > 0 ? selectedValues[0] : null;
    this.state.selectManufacturer(manufacturer);
  }

  // Model picker selection handler
  onModelSelectionChange(selectedValues: string[]): void {
    const model = selectedValues.length > 0 ? selectedValues[0] : null;
    this.state.updateFilters({
      ...this.searchFilters,
      model: model
    });
  }

  // QueryFilter change handler
  onFiltersChange(filters: any): void {
    this.state.updateFilters({
      ...this.searchFilters,
      body_class: filters.body_class,
      year_min: filters.year_min,
      year_max: filters.year_max
    });
  }

  // Clear all filters
  clearFilters(): void {
    this.state.clearFilters();
    this.filterValues = {
      body_class: null,
      year_min: null,
      year_max: null
    };
    this.selectedManufacturerValues = [];
    this.selectedModelValues = [];
  }

  // DataTable sort handler
  onTableSortChange(sortState: SortState[]): void {
    if (sortState.length > 0) {
      const sort = sortState[0];
      const order = sort.direction === 'asc' ? 'asc' : 'desc';
      this.state.sortByColumn(sort.column, order);
    } else {
      this.state.clearSort();
    }
  }

  // DataTable pagination handlers
  onTablePageChange(page: number): void {
    this.state.changePage(page);
  }

  onTablePageSizeChange(pageSize: number): void {
    this.state.changePageSize(pageSize);
  }

  private updateUrlParams(
    filters: VehicleSearchFilters,
    pagination: Pagination,
    sort: { sortBy: string | null; sortOrder: 'asc' | 'desc' | null }
  ): void {
    const queryParams: any = {};

    if (filters.manufacturer) queryParams.manufacturer = filters.manufacturer;
    if (filters.model) queryParams.model = filters.model;
    if (filters.body_class) queryParams.body_class = filters.body_class;
    if (filters.year_min) queryParams.year_min = filters.year_min;
    if (filters.year_max) queryParams.year_max = filters.year_max;
    if (filters.year) queryParams.year = filters.year;

    if (pagination.page !== 1) queryParams.page = pagination.page;
    if (pagination.limit !== 20) queryParams.limit = pagination.limit;

    if (sort.sortBy && sort.sortOrder) {
      queryParams.sortBy = sort.sortBy;
      queryParams.sortOrder = sort.sortOrder;
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: queryParams,
      replaceUrl: false
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
