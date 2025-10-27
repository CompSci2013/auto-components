import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// NG-ZORRO imports
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';

import { QueryFilterComponent } from './query-filter/query-filter.component';
import { PickerComponent } from './picker/picker.component';
import { DataTableComponent } from './data-table/data-table.component';

/**
 * AutoComponentsModule - Root module for AutoComponents library
 *
 * Import this module in your application to use AutoComponents:
 *
 * @example
 * ```typescript
 * import { AutoComponentsModule } from 'auto-components';
 *
 * @NgModule({
 *   imports: [
 *     BrowserModule,
 *     AutoComponentsModule
 *   ]
 * })
 * export class AppModule { }
 * ```
 *
 * Components available:
 * - ac-query-filter: Model-driven filter control (supports 9 field types)
 * - ac-picker: Hierarchical multi-select picker (supports 3 selection modes)
 *
 * Components planned:
 * - ac-data-table: Advanced data table with sorting, filtering, column management
 * - ac-histogram: PlotlyJS histogram with click-to-filter
 *
 * Services available:
 * - UserPreferencesService: Centralized user preferences management
 */
@NgModule({
  declarations: [
    QueryFilterComponent,
    PickerComponent,
    DataTableComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    NzCardModule,
    NzFormModule,
    NzGridModule,
    NzInputModule,
    NzInputNumberModule,
    NzSelectModule,
    NzDatePickerModule,
    NzCheckboxModule,
    NzRadioModule,
    NzButtonModule,
    NzIconModule,
    NzEmptyModule,
    NzTableModule,
    NzSpinModule,
    NzToolTipModule,
    NzDropDownModule
  ],
  exports: [
    QueryFilterComponent,
    PickerComponent,
    DataTableComponent
  ]
})
export class AutoComponentsModule { }
