import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  Signal,
  computed,
  input,
} from '@angular/core';

/**
 * Variantes sémantiques disponibles pour `cdk-badge`.
 */
export type BadgeVariant = 'success' | 'warning' | 'danger' | 'info';

/**
 * Badge sémantique compact permettant d'afficher un état, une catégorie ou une alerte.
 *
 * Adapte automatiquement son arrondi (`--cdk-radius-pill`) et son fond
 * (plein en mode clair, translucide `rgba(..., 0.14)` en mode sombre).
 *
 * @example
 * ```html
 * <cdk-badge variant="success" [dot]="true">En ligne</cdk-badge>
 * <cdk-badge variant="warning">En attente</cdk-badge>
 * ```
 */
@Component({
  selector: 'cdk-badge',
  standalone: true,
  templateUrl: './badge.component.html',
  styleUrl: './badge.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeComponent {
  /**
   * Variante sémantique contrôlant la couleur du texte, du point et de l'arrière-plan.
   */
  public readonly variant: InputSignal<BadgeVariant> = input<BadgeVariant>('info');

  /**
   * Affiche un indicateur circulaire devant le libellé du badge.
   */
  public readonly dot: InputSignal<boolean> = input<boolean>(false);

  /**
   * Classes CSS appliquées à l'élément badge selon la variante courante.
   */
  public readonly badgeClasses: Signal<string> = computed<string>(
    (): string => `cdk-badge cdk-badge--${this.variant()}`,
  );
}
