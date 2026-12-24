import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  Signal,
  computed,
  input,
} from '@angular/core';

/**
 * Conteneur de liste verticale regroupant des éléments {@link ListItemComponent}.
 *
 * @example
 * ```html
 * <cdk-list [divided]="true" ariaLabel="Fichiers récents">
 *   <cdk-list-item>spécification.md</cdk-list-item>
 *   <cdk-list-item>architecture.md</cdk-list-item>
 * </cdk-list>
 * ```
 */
@Component({
  selector: 'cdk-list',
  standalone: true,
  templateUrl: './list.component.html',
  styleUrl: './list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListComponent {
  /** Réduit l'espacement vertical des éléments. */
  public readonly dense: InputSignal<boolean> = input<boolean>(false);

  /** Affiche une ligne de séparation entre chaque élément. */
  public readonly divided: InputSignal<boolean> = input<boolean>(false);

  /** Libellé accessible associé au rôle `list`. */
  public readonly ariaLabel: InputSignal<string> = input<string>('Liste');

  /** Classes CSS calculées selon les options d'affichage. */
  public readonly listClasses: Signal<string> = computed<string>((): string => {
    const classes: readonly string[] = [
      'cdk-list',
      ...(this.dense() ? ['cdk-list--dense'] : []),
      ...(this.divided() ? ['cdk-list--divided'] : []),
    ];
    return classes.join(' ');
  });
}
