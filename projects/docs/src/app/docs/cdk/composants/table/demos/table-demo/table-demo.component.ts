import {
  ChangeDetectionStrategy,
  Component,
  Signal,
  WritableSignal,
  computed,
  signal,
} from '@angular/core';
import {
  BadgeComponent,
  ButtonToggleComponent,
  InputComponent,
  PageEvent,
  SelectOption,
  SlideToggleComponent,
  TableColumn,
  TableComponent,
  TableRow,
  matchesSearchText,
} from '../../../../../../../../../core/src/public-api';

const CATEGORIES: readonly string[] = [
  'Action',
  'Formulaire',
  'Overlay',
  'Données',
  'Navigation',
  'Affichage',
];

const ENVIRONMENTS: readonly string[] = ['prod', 'staging', 'dev'];
const STATUSES: readonly string[] = ['Actif', 'Stable', 'Bêta'];

const SMALL_ROWS: readonly TableRow[] = [
  { id: 1, name: 'Button', category: 'Action', version: 1, env: 'prod', owner: 'Core UI', latencyMs: 12, status: 'Stable' },
  { id: 2, name: 'Input', category: 'Formulaire', version: 2, env: 'prod', owner: 'Forms', latencyMs: 18, status: 'Stable' },
  { id: 3, name: 'Modal', category: 'Overlay', version: 2, env: 'prod', owner: 'Core UI', latencyMs: 24, status: 'Actif' },
  { id: 4, name: 'Select', category: 'Formulaire', version: 1, env: 'staging', owner: 'Forms', latencyMs: 29, status: 'Actif' },
  { id: 5, name: 'Table', category: 'Données', version: 2, env: 'prod', owner: 'Data', latencyMs: 31, status: 'Stable' },
  { id: 6, name: 'Tree', category: 'Données', version: 1, env: 'staging', owner: 'Data', latencyMs: 42, status: 'Bêta' },
  { id: 7, name: 'Stepper', category: 'Navigation', version: 1, env: 'prod', owner: 'Core UI', latencyMs: 16, status: 'Stable' },
  { id: 8, name: 'Snackbar', category: 'Overlay', version: 1, env: 'prod', owner: 'Core UI', latencyMs: 14, status: 'Actif' },
  { id: 9, name: 'Datepicker', category: 'Formulaire', version: 1, env: 'dev', owner: 'Forms', latencyMs: 38, status: 'Bêta' },
];

const LARGE_ROWS: readonly TableRow[] = Array.from(
  { length: 1000 },
  (_item: unknown, index: number): TableRow => {
    const id: number = index + 1;
    return {
      id,
      name: `Composant #${id}`,
      category: CATEGORIES[index % CATEGORIES.length],
      version: (index % 4) + 1,
      env: ENVIRONMENTS[index % ENVIRONMENTS.length],
      owner: index % 2 === 0 ? 'Core UI' : 'Data Team',
      latencyMs: 8 + ((index * 17) % 140),
      status: STATUSES[index % STATUSES.length],
    };
  },
);

@Component({
  selector: 'docs-table-demo',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonToggleComponent,
    InputComponent,
    SlideToggleComponent,
    TableComponent,
  ],
  templateUrl: './table-demo.component.html',
  styleUrl: './table-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableDemoComponent {
  public readonly query: WritableSignal<string> = signal<string>('');
  public readonly datasetSize: WritableSignal<string> = signal<string>('large');
  public readonly dense: WritableSignal<boolean> = signal<boolean>(true);
  public readonly paginated: WritableSignal<boolean> = signal<boolean>(true);
  public readonly stickyHeader: WritableSignal<boolean> = signal<boolean>(true);
  public readonly pageSize: WritableSignal<number> = signal<number>(10);
  public readonly forceEmpty: WritableSignal<boolean> = signal<boolean>(false);
  public readonly lastClicked: WritableSignal<string> = signal<string>('Aucune ligne');
  public readonly lastPageInfo: WritableSignal<string> = signal<string>('Page 1 · 10/page');

  public readonly datasetOptions: readonly SelectOption<string>[] = [
    { value: 'small', label: '9 lignes' },
    { value: 'large', label: '1 000 lignes' },
  ];

  public readonly pageSizeOptions: readonly SelectOption<string>[] = [
    { value: '10', label: '10 / page' },
    { value: '25', label: '25 / page' },
    { value: '50', label: '50 / page' },
  ];

  public readonly columns: readonly TableColumn[] = [
    { key: 'name', label: 'Composant', sortable: true, sticky: true, minWidth: '170px' },
    { key: 'category', label: 'Catégorie', sortable: true, minWidth: '140px' },
    { key: 'status', label: 'Statut', sortable: true, minWidth: '110px' },
    { key: 'env', label: 'Environnement', sortable: true, minWidth: '130px' },
    { key: 'owner', label: 'Équipe', sortable: true, minWidth: '130px' },
    { key: 'version', label: 'Version', align: 'right', sortable: true, minWidth: '100px' },
    { key: 'latencyMs', label: 'Latence (ms)', align: 'right', sortable: true, minWidth: '130px' },
  ];

  public readonly filteredRows: Signal<readonly TableRow[]> = computed<readonly TableRow[]>(
    (): readonly TableRow[] => {
      if (this.forceEmpty()) {
        return [];
      }
      const source: readonly TableRow[] = this.datasetSize() === 'large' ? LARGE_ROWS : SMALL_ROWS;
      const term: string = this.query();
      if (term.trim().length === 0) {
        return source;
      }
      return source.filter((row: TableRow): boolean =>
        matchesSearchText(
          `${String(row['name'])} ${String(row['category'])} ${String(row['env'])} ${String(row['owner'])}`,
          term,
        ),
      );
    },
  );

  public onPageSizeChange(next: string): void {
    this.pageSize.set(Number(next) || 10);
  }

  public onPageEvent(event: PageEvent): void {
    this.lastPageInfo.set(`Page ${event.pageIndex + 1} · ${event.pageSize}/page`);
  }

  public onRowClicked(row: TableRow): void {
    this.lastClicked.set(`${String(row['name'])} (${String(row['category'])})`);
  }
}
