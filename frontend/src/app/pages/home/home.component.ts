import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { VehicleService, Stats } from '../../services/vehicle.service';
import { FilterConfig, FilterFieldType, PickerConfig, PickerSelectionMode } from 'auto-components';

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
}
