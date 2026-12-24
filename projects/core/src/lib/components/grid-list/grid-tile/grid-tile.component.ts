import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  Signal,
  computed,
  input,
} from '@angular/core';

/**
 * Tuile individuelle placée à l'intérieur d'un {@link GridListComponent}.
 *
 * Supporte `colspan`, `rowspan` ainsi que les emplacements projetés
 * `[cdkGridTileHeader]` et `[cdkGridTileFooter]`.
 *
 * @example
 * ```html
 * <cdk-grid-tile [colspan]="2" [rowspan]="1">
 *   <span cdkGridTileHeader>Résumé</span>
 *   Contenu principal
 * </cdk-grid-tile>
 * ```
 */
@Component({
  selector: 'cdk-grid-tile',
  standalone: true,
  templateUrl: './grid-tile.component.html',
  styleUrl: './grid-tile.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.grid-column]': 'gridColumn()',
    '[style.grid-row]': 'gridRow()',
  },
})
export class GridTileComponent {
  /** Nombre de colonnes occupées par la tuile. */
  public readonly colspan: InputSignal<number> = input<number>(1);

  /** Nombre de lignes occupées par la tuile. */
  public readonly rowspan: InputSignal<number> = input<number>(1);

  /** Règle CSS `grid-column` calculée. */
  public readonly gridColumn: Signal<string> = computed<string>(
    (): string => `span ${Math.max(1, Math.floor(this.colspan()))}`,
  );

  /** Règle CSS `grid-row` calculée. */
  public readonly gridRow: Signal<string> = computed<string>(
    (): string => `span ${Math.max(1, Math.floor(this.rowspan()))}`,
  );
}
