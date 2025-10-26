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

import { QueryFilterComponent } from './query-filter/query-filter.component';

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
 *
 * Components planned:
 * - ac-picker: Multi-select hierarchical picker
 * - ac-data-table: Advanced data table with sorting, filtering, column management
 * - ac-histogram: PlotlyJS histogram with click-to-filter
 *
 * Services available:
 * - UserPreferencesService: Centralized user preferences management
 */
@NgModule({
  declarations: [
    QueryFilterComponent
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
    NzIconModule
  ],
  exports: [
    QueryFilterComponent
  ]
})
export class AutoComponentsModule { }
