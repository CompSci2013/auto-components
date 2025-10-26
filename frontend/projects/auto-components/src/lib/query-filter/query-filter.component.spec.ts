import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { QueryFilterComponent } from './query-filter.component';
import { FilterConfig } from './models/filter-config.model';
import { FilterField } from './models/filter-field.model';
import { FilterFieldType } from './models/filter-field-type.enum';
import { ValidationRule } from './models/validation-rule.model';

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
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('QueryFilterComponent', () => {
  let component: QueryFilterComponent;
  let fixture: ComponentFixture<QueryFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QueryFilterComponent],
      imports: [
        FormsModule,
        NoopAnimationsModule,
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
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QueryFilterComponent);
    component = fixture.componentInstance;
  });

  // ============================================================================
  // INITIALIZATION TESTS
  // ============================================================================

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty internal state', () => {
    expect(component.internalFilters).toEqual({});
    expect(component.validationErrors).toEqual({});
  });

  it('should initialize with provided config', () => {
    const config: FilterConfig = {
      title: 'Test Filters',
      showTitle: true,
      fields: []
    };
    component.config = config;
    fixture.detectChanges();
    expect(component.config).toEqual(config);
  });

  it('should initialize with provided filters', () => {
    const filters = { make: 'Toyota', year: 2020 };
    component.filters = filters;
    fixture.detectChanges();
    expect(component.internalFilters).toEqual(filters);
  });

  it('should expose FilterFieldType enum to template', () => {
    expect(component.FilterFieldType).toBe(FilterFieldType);
  });

  // ============================================================================
  // FIELD CHANGE TESTS
  // ============================================================================

  it('should update internal filters on field change', () => {
    const field: FilterField = {
      key: 'make',
      label: 'Make',
      type: FilterFieldType.TEXT
    };
    component.onFieldChange(field, 'Toyota');
    expect(component.internalFilters['make']).toBe('Toyota');
  });

  it('should emit filtersChange on field change with auto-apply enabled', (done) => {
    const field: FilterField = {
      key: 'make',
      label: 'Make',
      type: FilterFieldType.TEXT
    };
    component.config = { autoApply: true, fields: [] };

    component.filtersChange.subscribe((filters) => {
      expect(filters['make']).toBe('Honda');
      done();
    });

    component.onFieldChange(field, 'Honda');
  });

  it('should not emit filtersChange on field change with auto-apply disabled', () => {
    const field: FilterField = {
      key: 'make',
      label: 'Make',
      type: FilterFieldType.TEXT
    };
    component.config = { autoApply: false, fields: [] };

    let emitted = false;
    component.filtersChange.subscribe(() => {
      emitted = true;
    });

    component.onFieldChange(field, 'Ford');
    expect(emitted).toBe(false);
  });

  // ============================================================================
  // NUMBER RANGE TESTS
  // ============================================================================

  it('should handle number range from change', () => {
    const field: FilterField = {
      key: 'year',
      label: 'Year',
      type: FilterFieldType.NUMBER_RANGE,
      rangeFromKey: 'year_min',
      rangeToKey: 'year_max'
    };

    component.onNumberRangeChange(field, 'from', 2000);
    expect(component.internalFilters['year_min']).toBe(2000);
  });

  it('should handle number range to change', () => {
    const field: FilterField = {
      key: 'year',
      label: 'Year',
      type: FilterFieldType.NUMBER_RANGE,
      rangeFromKey: 'year_min',
      rangeToKey: 'year_max'
    };

    component.onNumberRangeChange(field, 'to', 2024);
    expect(component.internalFilters['year_max']).toBe(2024);
  });

  it('should emit filtersChange on number range change with auto-apply', (done) => {
    const field: FilterField = {
      key: 'year',
      label: 'Year',
      type: FilterFieldType.NUMBER_RANGE,
      rangeFromKey: 'year_min',
      rangeToKey: 'year_max'
    };
    component.config = { autoApply: true, fields: [] };

    component.filtersChange.subscribe((filters) => {
      expect(filters['year_min']).toBe(2010);
      done();
    });

    component.onNumberRangeChange(field, 'from', 2010);
  });

  // ============================================================================
  // VALIDATION TESTS
  // ============================================================================

  it('should validate required field - success', () => {
    const field: FilterField = {
      key: 'make',
      label: 'Make',
      type: FilterFieldType.TEXT,
      validation: [
        { type: 'required', message: 'Make is required' }
      ]
    };
    component.internalFilters['make'] = 'Toyota';

    component.validateField(field);
    expect(component.validationErrors['make']).toBeUndefined();
  });

  it('should validate required field - failure', () => {
    const field: FilterField = {
      key: 'make',
      label: 'Make',
      type: FilterFieldType.TEXT,
      validation: [
        { type: 'required', message: 'Make is required' }
      ]
    };
    component.internalFilters['make'] = '';

    component.validateField(field);
    expect(component.validationErrors['make']).toBe('Make is required');
  });

  it('should validate min value - success', () => {
    const field: FilterField = {
      key: 'year',
      label: 'Year',
      type: FilterFieldType.NUMBER,
      validation: [
        { type: 'min', value: 1900, message: 'Year must be at least 1900' }
      ]
    };
    component.internalFilters['year'] = 2000;

    component.validateField(field);
    expect(component.validationErrors['year']).toBeUndefined();
  });

  it('should validate min value - failure', () => {
    const field: FilterField = {
      key: 'year',
      label: 'Year',
      type: FilterFieldType.NUMBER,
      validation: [
        { type: 'min', value: 1900, message: 'Year must be at least 1900' }
      ]
    };
    component.internalFilters['year'] = 1800;

    component.validateField(field);
    expect(component.validationErrors['year']).toBe('Year must be at least 1900');
  });

  it('should validate max value - success', () => {
    const field: FilterField = {
      key: 'year',
      label: 'Year',
      type: FilterFieldType.NUMBER,
      validation: [
        { type: 'max', value: 2030, message: 'Year cannot exceed 2030' }
      ]
    };
    component.internalFilters['year'] = 2025;

    component.validateField(field);
    expect(component.validationErrors['year']).toBeUndefined();
  });

  it('should validate max value - failure', () => {
    const field: FilterField = {
      key: 'year',
      label: 'Year',
      type: FilterFieldType.NUMBER,
      validation: [
        { type: 'max', value: 2030, message: 'Year cannot exceed 2030' }
      ]
    };
    component.internalFilters['year'] = 2050;

    component.validateField(field);
    expect(component.validationErrors['year']).toBe('Year cannot exceed 2030');
  });

  it('should validate pattern - success', () => {
    const field: FilterField = {
      key: 'zip',
      label: 'Zip Code',
      type: FilterFieldType.TEXT,
      validation: [
        { type: 'pattern', value: '^\\d{5}$', message: 'Must be 5 digits' }
      ]
    };
    component.internalFilters['zip'] = '12345';

    component.validateField(field);
    expect(component.validationErrors['zip']).toBeUndefined();
  });

  it('should validate pattern - failure', () => {
    const field: FilterField = {
      key: 'zip',
      label: 'Zip Code',
      type: FilterFieldType.TEXT,
      validation: [
        { type: 'pattern', value: '^\\d{5}$', message: 'Must be 5 digits' }
      ]
    };
    component.internalFilters['zip'] = 'abc';

    component.validateField(field);
    expect(component.validationErrors['zip']).toBe('Must be 5 digits');
  });

  it('should validate custom validator - success', () => {
    const customValidator = (value: any) => value === 'valid';
    const field: FilterField = {
      key: 'custom',
      label: 'Custom Field',
      type: FilterFieldType.TEXT,
      validation: [
        {
          type: 'custom',
          message: 'Custom validation failed',
          validator: customValidator
        }
      ]
    };
    component.internalFilters['custom'] = 'valid';

    component.validateField(field);
    expect(component.validationErrors['custom']).toBeUndefined();
  });

  it('should validate custom validator - failure', () => {
    const customValidator = (value: any) => value === 'valid';
    const field: FilterField = {
      key: 'custom',
      label: 'Custom Field',
      type: FilterFieldType.TEXT,
      validation: [
        {
          type: 'custom',
          message: 'Custom validation failed',
          validator: customValidator
        }
      ]
    };
    component.internalFilters['custom'] = 'invalid';

    component.validateField(field);
    expect(component.validationErrors['custom']).toBe('Custom validation failed');
  });

  it('should pass all filters to custom validator', () => {
    let receivedFilters: any;
    const customValidator = (value: any, allFilters: Record<string, any>) => {
      receivedFilters = allFilters;
      return true;
    };

    const field: FilterField = {
      key: 'field1',
      label: 'Field 1',
      type: FilterFieldType.TEXT,
      validation: [
        {
          type: 'custom',
          message: 'Error',
          validator: customValidator
        }
      ]
    };

    component.internalFilters = { field1: 'value1', field2: 'value2' };
    component.validateField(field);

    expect(receivedFilters).toEqual({ field1: 'value1', field2: 'value2' });
  });

  // ============================================================================
  // DEPENDENCY TESTS
  // ============================================================================

  it('should disable field when dependency is empty', () => {
    const field: FilterField = {
      key: 'model',
      label: 'Model',
      type: FilterFieldType.SELECT,
      dependsOn: 'make'
    };

    component.internalFilters['make'] = '';
    expect(component.isFieldDisabled(field)).toBe(true);
  });

  it('should enable field when dependency has value', () => {
    const field: FilterField = {
      key: 'model',
      label: 'Model',
      type: FilterFieldType.SELECT,
      dependsOn: 'make'
    };

    component.internalFilters['make'] = 'Toyota';
    expect(component.isFieldDisabled(field)).toBe(false);
  });

  it('should disable field when disabled property is true', () => {
    const field: FilterField = {
      key: 'model',
      label: 'Model',
      type: FilterFieldType.SELECT,
      disabled: true
    };

    expect(component.isFieldDisabled(field)).toBe(true);
  });

  it('should handle null dependency value', () => {
    const field: FilterField = {
      key: 'model',
      label: 'Model',
      type: FilterFieldType.SELECT,
      dependsOn: 'make'
    };

    component.internalFilters['make'] = null;
    expect(component.isFieldDisabled(field)).toBe(true);
  });

  // ============================================================================
  // APPLY/RESET TESTS
  // ============================================================================

  it('should emit filtersChange on apply', (done) => {
    component.internalFilters = { make: 'Toyota', year: 2020 };

    component.filtersChange.subscribe((filters) => {
      expect(filters).toEqual({ make: 'Toyota', year: 2020 });
      done();
    });

    component.onApply();
  });

  it('should clear all filters on clear', () => {
    component.config = { fields: [] };
    component.internalFilters = { make: 'Toyota', year: 2020 };
    component.validationErrors = { make: 'Some error' };

    component.onClear();

    expect(component.internalFilters).toEqual({});
    expect(component.validationErrors).toEqual({});
  });

  it('should emit clearFilters event on clear', (done) => {
    component.config = { fields: [] };
    component.internalFilters = { make: 'Toyota', year: 2020 };

    component.clearFilters.subscribe(() => {
      expect(component.internalFilters).toEqual({});
      done();
    });

    component.onClear();
  });

  // ============================================================================
  // HELPER METHOD TESTS
  // ============================================================================

  it('should get option label correctly', () => {
    const field: FilterField = {
      key: 'make',
      label: 'Make',
      type: FilterFieldType.SELECT,
      optionLabelKey: 'name'
    };

    const option = { name: 'Toyota', id: 1 };
    expect(component.getOptionLabel(field, option)).toBe('Toyota');
  });

  it('should get option label with default key', () => {
    const field: FilterField = {
      key: 'make',
      label: 'Make',
      type: FilterFieldType.SELECT
    };

    const option = { label: 'Honda', value: 'honda' };
    expect(component.getOptionLabel(field, option)).toBe('Honda');
  });

  it('should get option value correctly', () => {
    const field: FilterField = {
      key: 'make',
      label: 'Make',
      type: FilterFieldType.SELECT,
      optionValueKey: 'id'
    };

    const option = { name: 'Toyota', id: 123 };
    expect(component.getOptionValue(field, option)).toBe(123);
  });

  it('should get option value with default key', () => {
    const field: FilterField = {
      key: 'make',
      label: 'Make',
      type: FilterFieldType.SELECT
    };

    const option = { label: 'Honda', value: 'honda_value' };
    expect(component.getOptionValue(field, option)).toBe('honda_value');
  });

  it('should track by field key', () => {
    const field: FilterField = {
      key: 'make',
      label: 'Make',
      type: FilterFieldType.TEXT
    };

    expect(component.trackByKey(0, field)).toBe('make');
  });

  // ============================================================================
  // INTEGRATION TESTS
  // ============================================================================

  it('should handle complete filter workflow', (done) => {
    const fields: FilterField[] = [
      {
        key: 'make',
        label: 'Make',
        type: FilterFieldType.SELECT,
        validation: [{ type: 'required', message: 'Make is required' }]
      },
      {
        key: 'model',
        label: 'Model',
        type: FilterFieldType.SELECT,
        dependsOn: 'make'
      }
    ];

    component.config = { fields, autoApply: true };
    fixture.detectChanges();

    // Initially, model should be disabled
    expect(component.isFieldDisabled(fields[1])).toBe(true);

    // Subscribe to filtersChange before making changes
    component.filtersChange.subscribe((filters) => {
      expect(filters['make']).toBe('Toyota');
      done();
    });

    // Set make value - this will trigger the emission
    component.onFieldChange(fields[0], 'Toyota');
    expect(component.internalFilters['make']).toBe('Toyota');

    // Now model should be enabled
    expect(component.isFieldDisabled(fields[1])).toBe(false);

    // Validation should pass
    component.validateField(fields[0]);
    expect(component.validationErrors['make']).toBeUndefined();
  });

  it('should handle multiple validation rules', () => {
    const field: FilterField = {
      key: 'year',
      label: 'Year',
      type: FilterFieldType.NUMBER,
      validation: [
        { type: 'required', message: 'Year is required' },
        { type: 'min', value: 1900, message: 'Year must be at least 1900' },
        { type: 'max', value: 2030, message: 'Year cannot exceed 2030' }
      ]
    };

    // Test empty value (should fail on required)
    component.internalFilters['year'] = null;
    component.validateField(field);
    expect(component.validationErrors['year']).toBe('Year is required');

    // Test value below min (should fail on min)
    component.internalFilters['year'] = 1800;
    component.validateField(field);
    expect(component.validationErrors['year']).toBe('Year must be at least 1900');

    // Test value above max (should fail on max)
    component.internalFilters['year'] = 2050;
    component.validateField(field);
    expect(component.validationErrors['year']).toBe('Year cannot exceed 2030');

    // Test valid value (should pass all)
    component.internalFilters['year'] = 2020;
    component.validateField(field);
    expect(component.validationErrors['year']).toBeUndefined();
  });
});
