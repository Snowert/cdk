import { ChangeDetectionStrategy, Component, InputSignal, input } from '@angular/core';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { IconComponent } from '../icon';

/**
 * Conteneur de surface structuré avec projection de contenu (`<ng-content>`).
 *
 * Prend en charge un titre/sous-titre optionnels, un visuel d'en-tête (`headerImage`,
 * `headerIcon` ou slot projeté `[cdkCardAvatar]`), ainsi que deux emplacements nommés :
 * `[cdkCardHeader]` pour l'en-tête droit et `[cdkCardFooter]` pour les actions de pied de carte.
 *
 * @example
 * ```html
 * <cdk-card
 *   title="Statistiques"
 *   subtitle="Derniers 30 jours"
 *   headerIcon="star"
 * >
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
  imports: [IconComponent],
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
   * Icône FontAwesome affichée à gauche du titre dans l'en-tête.
   */
  public readonly headerIcon: InputSignal<IconProp | undefined> = input<IconProp | undefined>(
    undefined,
  );

  /**
   * URL ou data-URI d'image/avatar affichée à gauche du titre (prioritaire sur `headerIcon`).
   */
  public readonly headerImage: InputSignal<string | undefined> = input<string | undefined>(
    undefined,
  );

  /**
   * Texte alternatif de l'image d'en-tête (vide par défaut pour une image décorative).
   */
  public readonly headerImageAlt: InputSignal<string> = input<string>('');

  /**
   * Active l'élévation de surface (`.cdk-elevated` / `--cdk-shadow-card`).
   */
  public readonly elevated: InputSignal<boolean> = input<boolean>(true);
}
