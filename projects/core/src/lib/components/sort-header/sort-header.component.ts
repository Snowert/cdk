import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  ModelSignal,
  OutputEmitterRef,
  Signal,
  computed,
  input,
  model,
  output,
} from '@angular/core';

/**
 * Sens de tri supporté par `cdk-sort-header` et `cdk-table`.
 */
export type SortDirection = '' | 'asc' | 'desc';

/**
 * État de tri courant émis par {@link SortHeaderComponent}.
 */
export interface SortState {
  /** Clé de la colonne triée. */
  readonly active: string;
  /** Direction du tri (`''`, `'asc'`, `'desc'`). */
  readonly direction: SortDirection;
}

/**
 * En-tête de colonne triable accessible (cycle `'' -> 'asc' -> 'desc' -> ''`).
 *
 * @example
 * ```html
 * <cdk-sort-header column="name" [(active)]="sortKey" [(direction)]="sortDir">
 *   Nom
 * </cdk-sort-header>
 * ```
 */
@Component({
  selector: 'cdk-sort-header',
  standalone: true,
  templateUrl: './sort-header.component.html',
  styleUrl: './sort-header.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SortHeaderComponent {
  /** Clé unique identifiant la colonne. */
  public readonly column: InputSignal<string> = input.required<string>();

  /** Colonne actuellement triée. */
  public readonly active: ModelSignal<string> = model<string>('');

  /** Sens de tri actuel. */
  public readonly direction: ModelSignal<SortDirection> = model<SortDirection>('');

  /** Désactive le tri sur cette colonne. */
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);

  /** Émis à chaque changement de tri. */
  public readonly sortChanged: OutputEmitterRef<SortState> = output<SortState>();

  /** Indique si cette colonne est la colonne active. */
  public readonly isActive: Signal<boolean> = computed<boolean>(
    (): boolean => this.active() === this.column() && this.direction() !== '',
  );

  /** Valeur ARIA `aria-sort` exposée sur le bouton. */
  public readonly indicator: Signal<string> = computed<string>((): string => {
    if (!this.isActive()) {
      return '↕';
    }
    return this.direction() === 'asc' ? '↑' : '↓';
  });

  /** Bascule vers le sens de tri suivant. */
  public toggleSort(): void {
    if (this.disabled()) {
      return;
    }
    const isSame: boolean = this.active() === this.column();
    const nextDir: SortDirection = !isSame
      ? 'asc'
      : this.direction() === 'asc'
        ? 'desc'
        : this.direction() === 'desc'
          ? ''
          : 'asc';
    const nextActive: string = nextDir === '' ? '' : this.column();
    this.active.set(nextActive);
    this.direction.set(nextDir);
    this.sortChanged.emit({ active: nextActive, direction: nextDir });
  }
}
