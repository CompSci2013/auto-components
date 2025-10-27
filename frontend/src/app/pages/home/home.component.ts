import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { VehicleService, Stats } from '../../services/vehicle.service';
import {
  FilterConfig,
  FilterFieldType,
  PickerConfig,
  PickerSelectionMode,
  ColumnConfig,
  TableConfig,
  ColumnDataType,
  ColumnAlignment,
  SelectionMode
} from 'auto-components';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeComponent {
  // Expose observable directly - async pipe handles subscription
  stats$: Observable<Stats> = this.vehicleService.getStats();

  // QueryFilter demo configuration
  demoFilterConfig: FilterConfig = {
    title: 'QueryFilter Component Demo',
    showTitle: true,
    autoApply: true,
    gutter: 16,
    fields: [
      {
        key: 'search',
        label: 'Search',
        type: FilterFieldType.TEXT,
        placeholder: 'Enter search term...',
        span: 12
      },
      {
        key: 'category',
        label: 'Category',
        type: FilterFieldType.SELECT,
        placeholder: 'Select category',
        span: 12,
        defaultValue: null
      },
      {
        key: 'year_min',
        label: 'Year Range',
        type: FilterFieldType.NUMBER_RANGE,
        rangeFromKey: 'year_min',
        rangeToKey: 'year_max',
        rangeFromLabel: 'From',
        rangeToLabel: 'To',
        span: 12
      },
      {
        key: 'active',
        label: 'Active Only',
        type: FilterFieldType.CHECKBOX,
        span: 12
      }
    ]
  };

  // Options for select field
  demoFieldOptions = {
    category: [
      { label: 'Sedan', value: 'sedan' },
      { label: 'SUV', value: 'suv' },
      { label: 'Truck', value: 'truck' },
      { label: 'Coupe', value: 'coupe' }
    ]
  };

  // Current filters
  demoFilters: Record<string, any> = {};

  constructor(private vehicleService: VehicleService) { }

  onDemoFiltersChange(filters: Record<string, any>): void {
    console.log('Filters changed:', filters);
    this.demoFilters = filters;
  }

  onDemoClearFilters(): void {
    console.log('Filters cleared');
    this.demoFilters = {};
  }

  // ============================================================================
  // PICKER DEMO
  // ============================================================================

  // Picker demo configuration
  pickerConfig: PickerConfig = {
    title: 'Select Manufacturers & Models',
    showTitle: true,
    showSearch: true,
    selectionMode: PickerSelectionMode.HIERARCHICAL,
    showCounts: true,
    maxHeight: '300px',
    autoExpandLevel: 0,
    showSelectAllButtons: true,
    showSelectedCount: true
  };

  // Hierarchical sample data (manufacturers → models)
  pickerData = [
    {
      label: 'Toyota',
      value: 'toyota',
      count: 145,
      children: [
        { label: 'Camry', value: 'camry', count: 45 },
        { label: 'Corolla', value: 'corolla', count: 52 },
        { label: 'RAV4', value: 'rav4', count: 38 },
        { label: 'Highlander', value: 'highlander', count: 10 }
      ]
    },
    {
      label: 'Honda',
      value: 'honda',
      count: 98,
      children: [
        { label: 'Accord', value: 'accord', count: 35 },
        { label: 'Civic', value: 'civic', count: 42 },
        { label: 'CR-V', value: 'crv', count: 21 }
      ]
    },
    {
      label: 'Ford',
      value: 'ford',
      count: 127,
      children: [
        { label: 'F-150', value: 'f150', count: 68 },
        { label: 'Mustang', value: 'mustang', count: 32 },
        { label: 'Explorer', value: 'explorer', count: 27 }
      ]
    },
    {
      label: 'Chevrolet',
      value: 'chevrolet',
      count: 112,
      children: [
        { label: 'Silverado', value: 'silverado', count: 55 },
        { label: 'Malibu', value: 'malibu', count: 28 },
        { label: 'Equinox', value: 'equinox', count: 29 }
      ]
    },
    {
      label: 'Nissan',
      value: 'nissan',
      count: 76,
      children: [
        { label: 'Altima', value: 'altima', count: 32 },
        { label: 'Rogue', value: 'rogue', count: 28 },
        { label: 'Sentra', value: 'sentra', count: 16 }
      ]
    }
  ];

  // Currently selected values
  selectedPickerValues: any[] = [];

  onPickerSelectionChange(values: any[]): void {
    console.log('Picker selection changed:', values);
    this.selectedPickerValues = values;
  }

  // Transform flat selected values into manufacturer → models structure
  getGroupedSelections(): Record<string, string[]> {
    const grouped: Record<string, string[]> = {};

    // Get all manufacturer values
    const manufacturerValues = this.pickerData.map(m => m.value);

    this.selectedPickerValues.forEach(value => {
      // Check if this is a manufacturer
      const manufacturer = this.pickerData.find(m => m.value === value);
      if (manufacturer) {
        // It's a manufacturer - include all its models
        if (!grouped[manufacturer.label]) {
          grouped[manufacturer.label] = [];
        }
      } else {
        // It's a model - find which manufacturer it belongs to
        for (const mfr of this.pickerData) {
          const model = mfr.children?.find(m => m.value === value);
          if (model) {
            if (!grouped[mfr.label]) {
              grouped[mfr.label] = [];
            }
            grouped[mfr.label].push(model.label);
            break;
          }
        }
      }
    });

    return grouped;
  }

  // ============================================================================
  // DATATABLE DEMO
  // ============================================================================

  // DataTable column configuration
  tableColumns: ColumnConfig[] = [
    {
      key: 'make',
      title: 'Make',
      dataType: ColumnDataType.TEXT,
      width: '150px',
      sortable: true,
      filterable: true
    },
    {
      key: 'model',
      title: 'Model',
      dataType: ColumnDataType.TEXT,
      width: '150px',
      sortable: true,
      filterable: true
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
      key: 'price',
      title: 'Price',
      dataType: ColumnDataType.NUMBER,
      width: '120px',
      align: ColumnAlignment.RIGHT,
      sortable: true,
      filterable: true,
      cellRenderer: (value: number) => `$${value.toLocaleString()}`
    },
    {
      key: 'mileage',
      title: 'Mileage',
      dataType: ColumnDataType.NUMBER,
      width: '120px',
      align: ColumnAlignment.RIGHT,
      sortable: true,
      filterable: true,
      cellRenderer: (value: number) => `${value.toLocaleString()} mi`
    },
    {
      key: 'status',
      title: 'Status',
      dataType: ColumnDataType.TEXT,
      width: '120px',
      align: ColumnAlignment.CENTER,
      sortable: true,
      filterable: true
    }
  ];

  // DataTable configuration
  tableConfig: TableConfig = {
    title: 'Vehicle Inventory',
    showTitle: true,
    showSearch: true,
    showColumnManager: true,
    showExport: true,
    pagination: true,
    pageSize: 10,
    pageSizeOptions: [5, 10, 20, 50],
    bordered: true,
    hoverable: true,
    striped: false,
    size: 'default',
    multiSort: true, // Enable multi-column sorting with Shift+Click
    frontendSorting: true, // Enable frontend sorting
    selectionMode: SelectionMode.MULTIPLE, // Enable row selection
    onRowClick: (row: any, index: number) => this.onTableRowClick(row, index)
  };

  // Sample vehicle data
  tableData = [
    { make: 'Toyota', model: 'Camry', year: 2022, price: 28500, mileage: 15000, status: 'Available' },
    { make: 'Honda', model: 'Civic', year: 2023, price: 26000, mileage: 8000, status: 'Available' },
    { make: 'Ford', model: 'F-150', year: 2021, price: 42000, mileage: 32000, status: 'Sold' },
    { make: 'Chevrolet', model: 'Silverado', year: 2022, price: 45000, mileage: 25000, status: 'Available' },
    { make: 'Toyota', model: 'RAV4', year: 2023, price: 32000, mileage: 5000, status: 'Available' },
    { make: 'Honda', model: 'Accord', year: 2021, price: 27500, mileage: 28000, status: 'Available' },
    { make: 'Nissan', model: 'Altima', year: 2022, price: 25500, mileage: 18000, status: 'Pending' },
    { make: 'Ford', model: 'Mustang', year: 2023, price: 38000, mileage: 2000, status: 'Available' },
    { make: 'Chevrolet', model: 'Malibu', year: 2021, price: 24000, mileage: 35000, status: 'Sold' },
    { make: 'Toyota', model: 'Corolla', year: 2022, price: 23500, mileage: 12000, status: 'Available' },
    { make: 'Honda', model: 'CR-V', year: 2023, price: 34000, mileage: 7000, status: 'Available' },
    { make: 'Nissan', model: 'Rogue', year: 2021, price: 29000, mileage: 30000, status: 'Available' },
    { make: 'Ford', model: 'Explorer', year: 2022, price: 41000, mileage: 20000, status: 'Available' },
    { make: 'Chevrolet', model: 'Equinox', year: 2023, price: 31000, mileage: 4000, status: 'Available' },
    { make: 'Toyota', model: 'Highlander', year: 2021, price: 39500, mileage: 28000, status: 'Sold' }
  ];

  onTableRowClick(row: any, index: number): void {
    console.log('Row clicked:', row, 'at index:', index);
  }

  onTableSortChange(sortState: any[]): void {
    console.log('Sort state changed:', sortState);
  }

  onTableFilterChange(filterState: any[]): void {
    console.log('Filter state changed:', filterState);
  }

  onTablePageChange(page: number): void {
    console.log('Page changed:', page);
  }

  onTablePageSizeChange(pageSize: number): void {
    console.log('Page size changed:', pageSize);
  }

  onTableSelectionChange(selectedRows: any[]): void {
    console.log('Selected rows:', selectedRows);
  }
}
