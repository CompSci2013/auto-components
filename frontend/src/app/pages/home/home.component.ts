import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { VehicleService, Stats } from '../../services/vehicle.service';
import { FilterConfig, FilterFieldType } from 'auto-components';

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
}
