import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  Signal,
  WritableSignal,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { PageEvent, PaginatorComponent } from '../paginator';
import { SortDirection, SortHeaderComponent, SortState } from '../sort-header';

const TABLE_COLLATOR: Intl.Collator = new Intl.Collator('fr', {
  numeric: true,
  sensitivity: 'base',
});

/**
 * Alignement horizontal du contenu d'une colonne de `cdk-table`.
 */
export type TableColumnAlign = 'left' | 'center' | 'right';

/**
 * Définition d'une colonne de {@link TableComponent}.
 */
export interface TableColumn {
  /** Clé de propriété lue sur chaque ligne de données. */
  readonly key: string;
  /** Intitulé affiché dans l'en-tête de la colonne. */
  readonly label: string;
  /** Active le tri interactif sur cette colonne. */
  readonly sortable?: boolean;
  /** Alignement horizontal du texte de la colonne. */
  readonly align?: TableColumnAlign;
  /** Largeur CSS fixe ou préférée de la colonne. */
  readonly width?: string;
  /** Largeur minimale CSS de la colonne. */
  readonly minWidth?: string;
  /** Fige la colonne sur le bord gauche lors du défilement horizontal. */
  readonly sticky?: boolean;
}

/**
 * Type générique d'une ligne affichée par {@link TableComponent}.
 */
export type TableRow = Readonly<Record<string, unknown>>;

/**
 * Tableau de données accessible avec tri (`cdk-sort-header`), pagination (`cdk-paginator`),
 * en-tête fixe, colonnes figées et optimisation pour grands jeux de données.
 *
 * @example
 * ```html
 * <cdk-table
 *   [columns]="cols"
 *   [rows]="users"
 *   [paginated]="true"
 *   [pageSize]="25"
 *   trackByKey="id"
 *   maxHeight="420px"
 * />
 * ```
 */
@Component({
  selector: 'cdk-table',
  standalone: true,
  imports: [SortHeaderComponent, PaginatorComponent],
  templateUrl: './table.component.html',
  styleUrl: './table.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableComponent {
  /** Définitions des colonnes à afficher. */
  public readonly columns: InputSignal<readonly TableColumn[]> = input<readonly TableColumn[]>([]);

  /** Lignes de données sources. */
  public readonly rows: InputSignal<readonly TableRow[]> = input<readonly TableRow[]>([]);

  /** Active la barre de pagination en pied de tableau (actif par défaut). */
  public readonly paginated: InputSignal<boolean> = input<boolean>(true);

  /** Taille de page initiale lorsque `paginated` vaut `true`. */
  public readonly pageSize: InputSignal<number> = input<number>(10);

  /** Options proposées dans le sélecteur de taille de page. */
  public readonly pageSizeOptions: InputSignal<readonly number[]> = input<readonly number[]>([
    5, 10, 25, 50, 100,
  ]);

  /** Maintient l'en-tête visible lors du défilement vertical. */
  public readonly stickyHeader: InputSignal<boolean> = input<boolean>(true);

  /** Hauteur maximale CSS de la zone de défilement (ex. `400px`). */
  public readonly maxHeight: InputSignal<string> = input<string>('');

  /** Clé unique de chaque ligne utilisée par `@for ... track`. */
  public readonly trackByKey: InputSignal<string> = input<string>('');

  /** Délègue le découpage des pages au serveur lorsque `true`. */
  public readonly manualPagination: InputSignal<boolean> = input<boolean>(false);

  /** Nombre total d'éléments en mode pagination serveur (`manualPagination`). */
  public readonly totalLength: InputSignal<number | null> = input<number | null>(null);

  /** Réduit l'espacement vertical des cellules. */
  public readonly dense: InputSignal<boolean> = input<boolean>(false);

  /** Libellé affiché lorsqu'aucune ligne n'est présente. */
  public readonly emptyText: InputSignal<string> = input<string>('Aucune donnée à afficher');

  /** Libellé accessible du tableau. */
  public readonly ariaLabel: InputSignal<string> = input<string>('Tableau de données');

  /** Émis lorsqu'une ligne est cliquée. */
  public readonly rowClicked: OutputEmitterRef<TableRow> = output<TableRow>();

  /** Émis lors d'un changement de page ou de taille de page. */
  public readonly pageChanged: OutputEmitterRef<PageEvent> = output<PageEvent>();

  /** Émis lors d'un changement de tri. */
  public readonly sortChanged: OutputEmitterRef<SortState> = output<SortState>();

  /** Colonne actuellement triée. */
  public readonly sortActive: WritableSignal<string> = signal<string>('');

  /** Sens de tri actuel. */
  public readonly sortDirection: WritableSignal<SortDirection> = signal<SortDirection>('');

  /** Taille de page active synchronisée avec l'input `pageSize`. */
  public readonly activePageSize: WritableSignal<number> = linkedSignal<number>(
    (): number => Math.max(1, this.pageSize()),
  );

  /** Lignes triées selon l'état de tri courant. */
  public readonly sortedRows: Signal<readonly TableRow[]> = computed<readonly TableRow[]>(
    (): readonly TableRow[] => {
      const data: readonly TableRow[] = this.rows();
      const key: string = this.sortActive();
      const dir: SortDirection = this.sortDirection();
      if (!key || dir === '') {
        return data;
      }
      const factor: number = dir === 'asc' ? 1 : -1;
      return [...data].sort((a: TableRow, b: TableRow): number => {
        const valA: unknown = a[key];
        const valB: unknown = b[key];
        if (typeof valA === 'number' && typeof valB === 'number') {
          return (valA - valB) * factor;
        }
        return TABLE_COLLATOR.compare(String(valA ?? ''), String(valB ?? '')) * factor;
      });
    },
  );

  /** Nombre total de lignes utilisé par le paginateur. */
  public readonly totalItems: Signal<number> = computed<number>((): number => {
    const manualTotal: number | null = this.totalLength();
    if (manualTotal !== null && manualTotal >= 0) {
      return manualTotal;
    }
    return this.sortedRows().length;
  });

  /** Nombre total de pages calculé. */
  public readonly totalPages: Signal<number> = computed<number>((): number => {
    const size: number = Math.max(1, this.activePageSize());
    return Math.max(1, Math.ceil(Math.max(0, this.totalItems()) / size));
  });

  /** Index de page courant (base 0), automatiquement borné lorsque `totalPages` diminue. */
  public readonly pageIndex: WritableSignal<number> = linkedSignal<number, number>({
    source: (): number => this.totalPages(),
    computation: (
      pages: number,
      previous: { readonly source: number; readonly value: number } | undefined,
    ): number => Math.min(Math.max(0, pages - 1), Math.max(0, previous?.value ?? 0)),
  });

  /** Lignes visibles après pagination éventuelle. */
  public readonly visibleRows: Signal<readonly TableRow[]> = computed<readonly TableRow[]>(
    (): readonly TableRow[] => {
      const sorted: readonly TableRow[] = this.sortedRows();
      if (!this.paginated() || this.manualPagination()) {
        return sorted;
      }
      const size: number = Math.max(1, this.activePageSize());
      const start: number = this.pageIndex() * size;
      return sorted.slice(start, start + size);
    },
  );

  /** Retourne la clé de suivi stable d'une ligne pour `@for ... track`. */
  public trackRow(index: number, row: TableRow): unknown {
    const key: string = this.trackByKey();
    if (key) {
      const candidate: unknown = row[key];
      if (candidate !== null && candidate !== undefined) {
        return candidate;
      }
    }
    return index;
  }

  /** Met à jour le tri actif et revient à la première page. */
  public onSortChange(state: SortState): void {
    this.sortActive.set(state.active);
    this.sortDirection.set(state.direction);
    this.pageIndex.set(0);
    this.sortChanged.emit(state);
  }

  /** Synchronise la pagination depuis `cdk-paginator` et propage `pageChanged`. */
  public onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.activePageSize.set(event.pageSize);
    this.pageChanged.emit(event);
  }

  /** Retourne l'attribut `aria-sort` d'une colonne. */
  public getAriaSort(column: TableColumn): string | null {
    if (!column.sortable) {
      return null;
    }
    if (this.sortActive() !== column.key || this.sortDirection() === '') {
      return 'none';
    }
    return this.sortDirection() === 'asc' ? 'ascending' : 'descending';
  }

  /** Formate une cellule pour l'affichage texte. */
  public formatCell(row: TableRow, key: TableColumn['key']): string {
    const value: unknown = row[key];
    return value === null || value === undefined ? '' : String(value);
  }
}
