import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  Signal,
  computed,
  input,
} from '@angular/core';

/**
 * Tailles d'espacement entre les tuiles de `cdk-grid-list`.
 */
export type GridGap = 'sm' | 'md' | 'lg';

/**
 * Grille CSS bidimensionnelle orchestrant des tuiles {@link GridTileComponent}.
 *
 * @example
 * ```html
 * <cdk-grid-list [cols]="3" gap="md">
 *   <cdk-grid-tile [colspan]="2">Principal</cdk-grid-tile>
 *   <cdk-grid-tile>Secondaire</cdk-grid-tile>
 * </cdk-grid-list>
 * ```
 */
@Component({
  selector: 'cdk-grid-list',
  standalone: true,
  templateUrl: './grid-list.component.html',
  styleUrl: './grid-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GridListComponent {
  /** Nombre de colonnes de la grille lorsque `minTileWidth` n'est pas défini. */
  public readonly cols: InputSignal<number> = input<number>(3);

  /** Largeur minimale CSS d'une tuile pour activer le mode responsive `auto-fit`. */
  public readonly minTileWidth: InputSignal<string> = input<string>('');

  /** Espacement entre les tuiles. */
  public readonly gap: InputSignal<GridGap> = input<GridGap>('md');

  /** Hauteur de ligne CSS (`auto`, `120px`, `minmax(...)`, etc.). */
  public readonly rowHeight: InputSignal<string> = input<string>('auto');

  /** Règle CSS `grid-template-columns` calculée. */
  public readonly gridColumns: Signal<string> = computed<string>((): string => {
    const min: string = this.minTileWidth().trim();
    if (min) {
      return `repeat(auto-fit, minmax(min(100%, ${min}), 1fr))`;
    } else {
      return `repeat(${Math.max(1, Math.floor(this.cols()))}, minmax(0, 1fr))`;
    }
  });

  /** Classes CSS du conteneur selon l'espacement actif. */
  public readonly gridClasses: Signal<string> = computed<string>(
    (): string => `cdk-grid-list cdk-grid-list--gap-${this.gap()}`,
  );
}
