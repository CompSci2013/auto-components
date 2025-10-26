import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FilterConfig, FilterField, FilterFieldType } from './models';

/**
 * QueryFilterComponent - Model-driven filter control
 *
 * A generic, reusable filter component that reads configuration
 * and generates appropriate UI controls dynamically.
 *
 * Supports 9 field types:
 * - TEXT: Simple text input
 * - NUMBER: Number input
 * - SELECT: Single-select dropdown
 * - MULTI_SELECT: Multi-select dropdown
 * - DATE: Date picker
 * - DATE_RANGE: Date range picker
 * - NUMBER_RANGE: Number range (from/to)
 * - CHECKBOX: Checkbox
 * - RADIO: Radio button group
 *
 * @example
 * ```html
 * <ac-query-filter
 *   [config]="filterConfig"
 *   [filters]="searchFilters"
 *   [fieldOptions]="fieldOptions"
 *   (filtersChange)="onFiltersChange($event)"
 *   (clearFilters)="onClearFilters()">
 * </ac-query-filter>
 * ```
 */
@Component({
  selector: 'ac-query-filter',
  templateUrl: './query-filter.component.html',
  styleUrls: ['./query-filter.component.css']
})
export class QueryFilterComponent implements OnInit {
  /**
   * Filter configuration (what fields to show and how)
   */
  @Input() config!: FilterConfig;

  /**
   * Current filter values
   */
  @Input() filters: Record<string, any> = {};

  /**
   * Available options for SELECT/MULTI_SELECT fields
   * Key = field key, Value = array of options
   *
   * @example
   * ```typescript
   * {
   *   manufacturer: [ { name: 'Buick', vehicle_count: 27 }, ... ],
   *   model: [ { name: 'Dual Sport', vehicle_count: 15 }, ... ],
   *   body_class: [ { value: 'Sedan', count: 100 }, ... ]
   * }
   * ```
   */
  @Input() fieldOptions: Record<string, any[]> = {};

  /**
   * Emits when filter values change
   */
  @Output() filtersChange = new EventEmitter<Record<string, any>>();

  /**
   * Emits when "Clear Filters" button is clicked
   */
  @Output() clearFilters = new EventEmitter<void>();

  /**
   * Expose FilterFieldType enum to template
   */
  FilterFieldType = FilterFieldType;

  /**
   * Validation errors for each field
   * Key = field key, Value = error message
   */
  validationErrors: Record<string, string> = {};

  /**
   * Internal copy of filters for two-way binding
   */
  internalFilters: Record<string, any> = {};

  ngOnInit(): void {
    // Initialize config with defaults if not provided
    if (!this.config) {
      this.config = { fields: [] };
    }
    if (!this.config.fields) {
      this.config.fields = [];
    }

    // Initialize internal filters from input
    this.internalFilters = { ...this.filters };

    // Apply default values from config
    this.config.fields.forEach(field => {
      if (field.defaultValue !== undefined && this.internalFilters[field.key] === undefined) {
        this.internalFilters[field.key] = field.defaultValue;
      }
    });
  }

  /**
   * Handle field value change
   */
  onFieldChange(field: FilterField, value: any): void {
    // Update internal filters
    this.internalFilters[field.key] = value;

    // Validate the field
    this.validateField(field);

    // If auto-apply is enabled, emit immediately
    if (!this.config || this.config.autoApply !== false) {
      this.emitFiltersChange();
    }
  }

  /**
   * Handle number range change (special case for year_min/year_max, etc.)
   */
  onNumberRangeChange(field: FilterField, type: 'from' | 'to', value: any): void {
    const key = type === 'from' ? field.rangeFromKey : field.rangeToKey;
    if (key) {
      this.internalFilters[key] = value;

      // Validate the field
      this.validateField(field);

      // If auto-apply is enabled, emit immediately
      if (!this.config || this.config.autoApply !== false) {
        this.emitFiltersChange();
      }
    }
  }

  /**
   * Validate a single field
   */
  validateField(field: FilterField): void {
    if (!field.validation || field.validation.length === 0) {
      delete this.validationErrors[field.key];
      return;
    }

    // Run all validation rules
    for (const rule of field.validation) {
      switch (rule.type) {
        case 'required':
          const value = this.internalFilters[field.key];
          if (value === null || value === undefined || value === '') {
            this.validationErrors[field.key] = rule.message;
            return;
          }
          break;

        case 'min':
          if (this.internalFilters[field.key] < rule.value) {
            this.validationErrors[field.key] = rule.message;
            return;
          }
          break;

        case 'max':
          if (this.internalFilters[field.key] > rule.value) {
            this.validationErrors[field.key] = rule.message;
            return;
          }
          break;

        case 'pattern':
          const regex = new RegExp(rule.value);
          if (!regex.test(this.internalFilters[field.key])) {
            this.validationErrors[field.key] = rule.message;
            return;
          }
          break;

        case 'custom':
          if (rule.validator && !rule.validator(this.internalFilters[field.key], this.internalFilters)) {
            this.validationErrors[field.key] = rule.message;
            return;
          }
          break;
      }
    }

    // All validations passed
    delete this.validationErrors[field.key];
  }

  /**
   * Validate all fields
   */
  private validateAllFields(): boolean {
    if (this.config && this.config.fields) {
      this.config.fields.forEach(field => this.validateField(field));
    }
    return Object.keys(this.validationErrors).length === 0;
  }

  /**
   * Emit filters change event
   */
  private emitFiltersChange(): void {
    // Only emit if all validations pass
    if (this.validateAllFields()) {
      this.filtersChange.emit({ ...this.internalFilters });
    }
  }

  /**
   * Handle "Apply" button click
   */
  onApply(): void {
    this.emitFiltersChange();
  }

  /**
   * Handle "Clear Filters" button click
   */
  onClear(): void {
    // Reset all filters to null
    this.internalFilters = {};
    this.validationErrors = {};

    // Apply default values
    if (this.config && this.config.fields) {
      this.config.fields.forEach(field => {
        if (field.defaultValue !== undefined) {
          this.internalFilters[field.key] = field.defaultValue;
        }
      });
    }

    // Emit clear event
    this.clearFilters.emit();
  }

  /**
   * Check if a field is disabled
   */
  isFieldDisabled(field: FilterField): boolean {
    // Explicitly disabled
    if (field.disabled) {
      return true;
    }

    // Depends on another field
    if (field.dependsOn) {
      const dependencyValue = this.internalFilters[field.dependsOn];
      return !dependencyValue || dependencyValue === null || dependencyValue === '';
    }

    return false;
  }

  /**
   * Get options for a SELECT/MULTI_SELECT field
   */
  getFieldOptions(field: FilterField): any[] {
    return this.fieldOptions[field.key] || [];
  }

  /**
   * Get option label for display
   */
  getOptionLabel(field: FilterField, option: any): string {
    const labelKey = field.optionLabelKey || 'label';
    return option[labelKey] || option.toString();
  }

  /**
   * Get option value for binding
   */
  getOptionValue(field: FilterField, option: any): any {
    const valueKey = field.optionValueKey || 'value';
    return option[valueKey];
  }

  /**
   * Get validation error message for a field
   */
  getValidationError(field: FilterField): string | null {
    return this.validationErrors[field.key] || null;
  }

  /**
   * Check if field has validation error
   */
  hasValidationError(field: FilterField): boolean {
    return !!this.validationErrors[field.key];
  }

  /**
   * TrackBy function for *ngFor optimization
   */
  trackByKey(index: number, field: FilterField): string {
    return field.key;
  }
}
