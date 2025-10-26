import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PickerComponent } from './picker.component';
import { PickerConfig, PickerNode, PickerOption, PickerSelectionMode } from './models';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

// NG-ZORRO imports
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzEmptyModule } from 'ng-zorro-antd/empty';

describe('PickerComponent', () => {
  let component: PickerComponent;
  let fixture: ComponentFixture<PickerComponent>;

  const sampleFlatData = [
    { label: 'Option 1', value: 'opt1', count: 10 },
    { label: 'Option 2', value: 'opt2', count: 20 },
    { label: 'Option 3', value: 'opt3', count: 30 }
  ];

  const sampleHierarchicalData = [
    {
      label: 'Parent 1',
      value: 'p1',
      count: 100,
      children: [
        { label: 'Child 1.1', value: 'c1.1', count: 50 },
        { label: 'Child 1.2', value: 'c1.2', count: 50 }
      ]
    },
    {
      label: 'Parent 2',
      value: 'p2',
      count: 200,
      children: [
        { label: 'Child 2.1', value: 'c2.1', count: 100 },
        { label: 'Child 2.2', value: 'c2.2', count: 100 }
      ]
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PickerComponent],
      imports: [
        FormsModule,
        HttpClientTestingModule,
        NoopAnimationsModule,
        NzCardModule,
        NzInputModule,
        NzCheckboxModule,
        NzRadioModule,
        NzButtonModule,
        NzIconModule,
        NzEmptyModule
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PickerComponent);
    component = fixture.componentInstance;
  });

  // ============================================================================
  // INITIALIZATION TESTS
  // ============================================================================

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default config', () => {
    component.data = sampleFlatData;
    fixture.detectChanges();

    expect(component.config.showTitle).toBe(true);
    expect(component.config.showSearch).toBe(true);
    expect(component.config.selectionMode).toBe(PickerSelectionMode.MULTIPLE);
    expect(component.config.showCounts).toBe(true);
  });

  it('should initialize with provided config', () => {
    const config: PickerConfig = {
      title: 'Test Picker',
      showTitle: true,
      selectionMode: PickerSelectionMode.SINGLE,
      showCounts: false
    };
    component.config = config;
    component.data = sampleFlatData;
    fixture.detectChanges();

    expect(component.config.title).toBe('Test Picker');
    expect(component.config.selectionMode).toBe(PickerSelectionMode.SINGLE);
    expect(component.config.showCounts).toBe(false);
  });

  it('should handle empty data', () => {
    component.data = [];
    fixture.detectChanges();

    expect(component.nodes).toEqual([]);
    expect(component.flatNodes).toEqual([]);
    expect(component.visibleNodes).toEqual([]);
  });

  // ============================================================================
  // TREE BUILDING TESTS
  // ============================================================================

  it('should build flat tree from flat data', () => {
    component.data = sampleFlatData;
    fixture.detectChanges();

    expect(component.nodes.length).toBe(3);
    expect(component.nodes[0].option.label).toBe('Option 1');
    expect(component.nodes[0].level).toBe(0);
    expect(component.nodes[0].children).toBeUndefined();
  });

  it('should build hierarchical tree from hierarchical data', () => {
    component.data = sampleHierarchicalData;
    fixture.detectChanges();

    expect(component.nodes.length).toBe(2);
    expect(component.nodes[0].children?.length).toBe(2);
    expect(component.nodes[0].children?.[0].level).toBe(1);
    expect(component.nodes[0].children?.[0].parent).toBe(component.nodes[0]);
  });

  it('should flatten tree correctly', () => {
    component.data = sampleHierarchicalData;
    component.config = { autoExpandLevel: -1 };
    fixture.detectChanges();

    // Only root nodes should be in flatNodes initially (not expanded)
    expect(component.flatNodes.length).toBe(2);
  });

  it('should flatten tree with expanded nodes', () => {
    component.data = sampleHierarchicalData;
    component.config = { autoExpandLevel: 1 };
    fixture.detectChanges();

    // Root nodes + all children should be in flatNodes
    expect(component.flatNodes.length).toBe(6); // 2 parents + 4 children
  });

  it('should set parent references correctly', () => {
    component.data = sampleHierarchicalData;
    fixture.detectChanges();

    const parent = component.nodes[0];
    const child = parent.children?.[0];

    expect(child?.parent).toBe(parent);
  });

  // ============================================================================
  // SELECTION MODE: SINGLE
  // ============================================================================

  it('should handle single selection mode', () => {
    component.config = { selectionMode: PickerSelectionMode.SINGLE };
    component.data = sampleFlatData;
    fixture.detectChanges();

    const node1 = component.flatNodes[0];
    const node2 = component.flatNodes[1];

    component.toggleSelection(node1);
    expect(node1.selected).toBe(true);
    expect(node2.selected).toBe(false);

    component.toggleSelection(node2);
    expect(node1.selected).toBe(false);
    expect(node2.selected).toBe(true);
  });

  it('should allow deselect in single mode with allowDeselect', () => {
    component.config = {
      selectionMode: PickerSelectionMode.SINGLE,
      allowDeselect: true
    };
    component.data = sampleFlatData;
    fixture.detectChanges();

    const node = component.flatNodes[0];

    component.toggleSelection(node);
    expect(node.selected).toBe(true);

    component.toggleSelection(node);
    expect(node.selected).toBe(false);
  });

  it('should not allow deselect in single mode without allowDeselect', () => {
    component.config = {
      selectionMode: PickerSelectionMode.SINGLE,
      allowDeselect: false
    };
    component.data = sampleFlatData;
    fixture.detectChanges();

    const node = component.flatNodes[0];

    component.toggleSelection(node);
    expect(node.selected).toBe(true);

    component.toggleSelection(node);
    expect(node.selected).toBe(true); // Still selected
  });

  // ============================================================================
  // SELECTION MODE: MULTIPLE
  // ============================================================================

  it('should handle multiple selection mode', () => {
    component.config = { selectionMode: PickerSelectionMode.MULTIPLE };
    component.data = sampleFlatData;
    fixture.detectChanges();

    const node1 = component.flatNodes[0];
    const node2 = component.flatNodes[1];

    component.toggleSelection(node1);
    component.toggleSelection(node2);

    expect(node1.selected).toBe(true);
    expect(node2.selected).toBe(true);
  });

  it('should toggle selection in multiple mode', () => {
    component.config = { selectionMode: PickerSelectionMode.MULTIPLE };
    component.data = sampleFlatData;
    fixture.detectChanges();

    const node = component.flatNodes[0];

    component.toggleSelection(node);
    expect(node.selected).toBe(true);

    component.toggleSelection(node);
    expect(node.selected).toBe(false);
  });

  // ============================================================================
  // SELECTION MODE: HIERARCHICAL
  // ============================================================================

  it('should cascade selection to children in hierarchical mode', () => {
    component.config = {
      selectionMode: PickerSelectionMode.HIERARCHICAL,
      autoExpandLevel: 1
    };
    component.data = sampleHierarchicalData;
    fixture.detectChanges();

    const parent = component.nodes[0];
    component.toggleSelection(parent);

    expect(parent.selected).toBe(true);
    expect(parent.children?.[0].selected).toBe(true);
    expect(parent.children?.[1].selected).toBe(true);
  });

  it('should update parent when all children selected', () => {
    component.config = {
      selectionMode: PickerSelectionMode.HIERARCHICAL,
      autoExpandLevel: 1
    };
    component.data = sampleHierarchicalData;
    fixture.detectChanges();

    const parent = component.nodes[0];
    const child1 = parent.children?.[0]!;
    const child2 = parent.children?.[1]!;

    component.toggleSelection(child1);
    component.toggleSelection(child2);

    expect(parent.selected).toBe(true);
    expect(parent.indeterminate).toBe(false);
  });

  it('should set parent to indeterminate when some children selected', () => {
    component.config = {
      selectionMode: PickerSelectionMode.HIERARCHICAL,
      autoExpandLevel: 1
    };
    component.data = sampleHierarchicalData;
    fixture.detectChanges();

    const parent = component.nodes[0];
    const child1 = parent.children?.[0]!;

    component.toggleSelection(child1);

    expect(parent.selected).toBe(false);
    expect(parent.indeterminate).toBe(true);
  });

  it('should deselect all children when parent deselected', () => {
    component.config = {
      selectionMode: PickerSelectionMode.HIERARCHICAL,
      autoExpandLevel: 1
    };
    component.data = sampleHierarchicalData;
    fixture.detectChanges();

    const parent = component.nodes[0];

    // Select parent (selects all children)
    component.toggleSelection(parent);
    expect(parent.children?.[0].selected).toBe(true);

    // Deselect parent
    component.toggleSelection(parent);
    expect(parent.selected).toBe(false);
    expect(parent.children?.[0].selected).toBe(false);
    expect(parent.children?.[1].selected).toBe(false);
  });

  // ============================================================================
  // SEARCH/FILTER TESTS
  // ============================================================================

  it('should filter nodes based on search query', fakeAsync(() => {
    component.data = sampleFlatData;
    fixture.detectChanges();

    component.onSearchInput('Option 1');
    tick(400); // Wait for debounce

    expect(component.visibleNodes.length).toBe(1);
    expect(component.visibleNodes[0].option.label).toBe('Option 1');
  }));

  it('should show all nodes when search is cleared', fakeAsync(() => {
    component.data = sampleFlatData;
    fixture.detectChanges();

    component.onSearchInput('Option 1');
    tick(400);
    expect(component.visibleNodes.length).toBe(1);

    component.onSearchInput('');
    tick(400);
    expect(component.visibleNodes.length).toBe(3);
  }));

  it('should be case insensitive by default', fakeAsync(() => {
    component.data = sampleFlatData;
    fixture.detectChanges();

    component.onSearchInput('option');
    tick(400);

    expect(component.visibleNodes.length).toBe(3);
  }));

  it('should be case sensitive when configured', fakeAsync(() => {
    component.config = { caseSensitiveSearch: true };
    component.data = sampleFlatData;
    fixture.detectChanges();

    component.onSearchInput('option');
    tick(400);

    expect(component.visibleNodes.length).toBe(0);

    component.onSearchInput('Option');
    tick(400);

    expect(component.visibleNodes.length).toBe(3);
  }));

  it('should show parent if child matches search', fakeAsync(() => {
    component.config = { autoExpandLevel: 1 };
    component.data = sampleHierarchicalData;
    fixture.detectChanges();

    component.onSearchInput('Child 1.1');
    tick(400);

    // Should show Parent 1 and Child 1.1
    const visibleLabels = component.visibleNodes.map(n => n.option.label);
    expect(visibleLabels).toContain('Parent 1');
    expect(visibleLabels).toContain('Child 1.1');
  }));

  // ============================================================================
  // EXPAND/COLLAPSE TESTS
  // ============================================================================

  it('should expand node on toggle', () => {
    component.config = { autoExpandLevel: -1 };
    component.data = sampleHierarchicalData;
    fixture.detectChanges();

    const parent = component.nodes[0];
    expect(parent.expanded).toBe(false);

    component.toggleExpand(parent);
    expect(parent.expanded).toBe(true);
  });

  it('should collapse node on toggle', () => {
    component.config = { autoExpandLevel: 1 };
    component.data = sampleHierarchicalData;
    fixture.detectChanges();

    const parent = component.nodes[0];
    expect(parent.expanded).toBe(true);

    component.toggleExpand(parent);
    expect(parent.expanded).toBe(false);
  });

  it('should not toggle expand for leaf nodes', () => {
    component.data = sampleFlatData;
    fixture.detectChanges();

    const node = component.flatNodes[0];
    const initialExpanded = node.expanded;

    component.toggleExpand(node);
    expect(node.expanded).toBe(initialExpanded);
  });

  it('should auto-expand to configured level', () => {
    component.config = { autoExpandLevel: 1 };
    component.data = sampleHierarchicalData;
    fixture.detectChanges();

    expect(component.nodes[0].expanded).toBe(true);
    expect(component.nodes[1].expanded).toBe(true);
  });

  // ============================================================================
  // SELECT ALL / CLEAR ALL TESTS
  // ============================================================================

  it('should select all nodes', () => {
    component.data = sampleFlatData;
    fixture.detectChanges();

    component.selectAll();

    expect(component.flatNodes.every(n => n.selected)).toBe(true);
  });

  it('should clear all selections', () => {
    component.data = sampleFlatData;
    fixture.detectChanges();

    component.selectAll();
    expect(component.flatNodes.some(n => n.selected)).toBe(true);

    component.clearAll();
    expect(component.flatNodes.every(n => !n.selected)).toBe(true);
  });

  it('should not select disabled nodes in selectAll', () => {
    component.data = [
      { label: 'Enabled', value: 'e1' },
      { label: 'Disabled', value: 'd1', disabled: true }
    ];
    fixture.detectChanges();

    component.selectAll();

    expect(component.flatNodes[0].selected).toBe(true);
    expect(component.flatNodes[1].selected).toBe(false);
  });

  // ============================================================================
  // SELECTION CHANGE EVENTS
  // ============================================================================

  it('should emit selectionChange event', (done) => {
    component.data = sampleFlatData;
    fixture.detectChanges();

    component.selectionChange.subscribe((values) => {
      expect(values).toEqual(['opt1']);
      done();
    });

    component.toggleSelection(component.flatNodes[0]);
  });

  it('should emit nodesChange event', (done) => {
    component.data = sampleFlatData;
    fixture.detectChanges();

    component.nodesChange.subscribe((nodes) => {
      expect(nodes.length).toBe(1);
      expect(nodes[0].option.value).toBe('opt1');
      done();
    });

    component.toggleSelection(component.flatNodes[0]);
  });

  // ============================================================================
  // HELPER METHOD TESTS
  // ============================================================================

  it('should get node label without count', () => {
    component.config = { showCounts: false };
    component.data = sampleFlatData;
    fixture.detectChanges();

    const label = component.getNodeLabel(component.flatNodes[0]);
    expect(label).toBe('Option 1');
  });

  it('should get node label with count', () => {
    component.config = { showCounts: true };
    component.data = sampleFlatData;
    fixture.detectChanges();

    const label = component.getNodeLabel(component.flatNodes[0]);
    expect(label).toBe('Option 1 (10)');
  });

  it('should get highlighted label', () => {
    component.data = sampleFlatData;
    component.searchQuery = 'Option';
    component.config = { highlightMatches: true };
    fixture.detectChanges();

    const highlighted = component.getHighlightedLabel(component.flatNodes[0]);
    expect(highlighted).toContain('<mark>');
    expect(highlighted).toContain('Option');
  });

  it('should get selected count', () => {
    component.data = sampleFlatData;
    fixture.detectChanges();

    expect(component.getSelectedCount()).toBe(0);

    component.toggleSelection(component.flatNodes[0]);
    component.toggleSelection(component.flatNodes[1]);

    expect(component.getSelectedCount()).toBe(2);
  });

  // ============================================================================
  // DISABLED NODES TESTS
  // ============================================================================

  it('should not select disabled nodes', () => {
    component.data = [
      { label: 'Enabled', value: 'e1' },
      { label: 'Disabled', value: 'd1', disabled: true }
    ];
    fixture.detectChanges();

    const disabledNode = component.flatNodes[1];
    component.toggleSelection(disabledNode);

    expect(disabledNode.selected).toBe(false);
  });

  // ============================================================================
  // SELECTED VALUES INPUT TESTS
  // ============================================================================

  it('should initialize with selected values', () => {
    component.data = sampleFlatData;
    component.selectedValues = ['opt1', 'opt2'];
    fixture.detectChanges();

    expect(component.flatNodes[0].selected).toBe(true);
    expect(component.flatNodes[1].selected).toBe(true);
    expect(component.flatNodes[2].selected).toBe(false);
  });

  it('should update selection when selectedValues changes', () => {
    component.data = sampleFlatData;
    component.selectedValues = ['opt1'];
    fixture.detectChanges();

    expect(component.flatNodes[0].selected).toBe(true);

    component.selectedValues = ['opt2'];
    component.ngOnChanges({
      selectedValues: {
        previousValue: ['opt1'],
        currentValue: ['opt2'],
        firstChange: false,
        isFirstChange: () => false
      }
    });

    expect(component.flatNodes[0].selected).toBe(false);
    expect(component.flatNodes[1].selected).toBe(true);
  });

  // ============================================================================
  // TRACK BY TESTS
  // ============================================================================

  it('should track by value', () => {
    component.data = sampleFlatData;
    fixture.detectChanges();

    const node = component.flatNodes[0];
    const trackValue = component.trackByValue(0, node);

    expect(trackValue).toBe('opt1');
  });
});
