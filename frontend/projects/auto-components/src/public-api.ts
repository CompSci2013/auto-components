/*
 * Public API Surface of auto-components
 *
 * This file defines what is exported from the AutoComponents library.
 * Only export what consumers of the library need to access.
 */

// ============================================================================
// SERVICES
// ============================================================================

export * from './lib/services/user-preferences.service';

// ============================================================================
// COMPONENTS
// ============================================================================

// QueryFilter - Model-driven filter control
export * from './lib/query-filter/query-filter.component';
export * from './lib/query-filter/models';

// export * from './lib/picker/picker.component';
// export * from './lib/picker/picker.module';
// export * from './lib/picker/models/picker-config.model';

// export * from './lib/data-table/data-table.component';
// export * from './lib/data-table/data-table.module';
// export * from './lib/data-table/models/column-config.model';
// export * from './lib/data-table/models/table-config.model';
// export * from './lib/data-table/services/column-preferences.service';

// export * from './lib/histogram/histogram.component';
// export * from './lib/histogram/histogram.module';
// export * from './lib/histogram/models/histogram-config.model';

// ============================================================================
// MAIN MODULE
// ============================================================================

export * from './lib/auto-components.module';
