import { ChangeDetectionStrategy, Component, InputSignal, input } from '@angular/core';

/**
 * Conteneur de surface structuré avec projection de contenu (`<ng-content>`).
 *
 * Prend en charge un titre/sous-titre optionnels ainsi que deux emplacements nommés :
 * `[cdkCardHeader]` pour l'en-tête et `[cdkCardFooter]` pour les actions de pied de carte.
 *
 * @example
 * ```html
 * <cdk-card title="Statistiques" subtitle="Derniers 30 jours">
 *   <p>99,98 % de disponibilité mesurée.</p>
 *   <div cdkCardFooter>
 *     <cdk-button variant="secondary">Voir le détail</cdk-button>
 *   </div>
 * </cdk-card>
 * ```
 */
@Component({
  selector: 'cdk-card',
  standalone: true,
  templateUrl: './card.component.html',
  styleUrl: './card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardComponent {
  /**
   * Titre principal affiché dans l'en-tête de la carte.
   */
  public readonly title: InputSignal<string | undefined> = input<string | undefined>(undefined);

  /**
   * Sous-titre descriptif affiché sous le titre.
   */
  public readonly subtitle: InputSignal<string | undefined> = input<string | undefined>(undefined);

  /**
   * Active l'ombre définie par le token `--cdk-shadow-card` (désactivée en thème `technique`).
   */
  public readonly elevated: InputSignal<boolean> = input<boolean>(true);
}
