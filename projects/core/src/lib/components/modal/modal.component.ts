import { A11yModule } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  input,
  output,
} from '@angular/core';
import { Uuid, generateUuidV4 } from '../../utils';

/**
 * Boîte de dialogue modale accessible avec piège de focus (`cdkTrapFocus`).
 *
 * Conçue pour être affichée via {@link OverlayService}, qui assure le centrage,
 * le backdrop, le blocage du scroll, la fermeture par touche `Escape` ou clic
 * sur le backdrop, ainsi que la restauration du focus précédent.
 *
 * @example
 * ```html
 * <ng-template #dialogTpl>
 *   <cdk-modal
 *     title="Confirmer la suppression"
 *     description="Cette action est définitive."
 *     (closed)="dialogRef?.close()"
 *   >
 *     <p>Voulez-vous vraiment supprimer cet environnement ?</p>
 *     <div cdkModalFooter>
 *       <cdk-button variant="ghost" (clicked)="dialogRef?.close()">Annuler</cdk-button>
 *       <cdk-button variant="danger" (clicked)="confirm()">Supprimer</cdk-button>
 *     </div>
 *   </cdk-modal>
 * </ng-template>
 * ```
 */
@Component({
  selector: 'cdk-modal',
  standalone: true,
  imports: [A11yModule],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalComponent {
  /**
   * Identifiant ARIA associé au titre de la modale.
   */
  public readonly titleId: Uuid = generateUuidV4();

  /**
   * Identifiant ARIA associé à la description de la modale.
   */
  public readonly descId: Uuid = generateUuidV4();

  /**
   * Titre affiché dans l'en-tête de la fenêtre modale.
   */
  public readonly title: InputSignal<string> = input<string>('');

  /**
   * Sous-titre ou description accessible associée via `aria-describedby`.
   */
  public readonly description: InputSignal<string> = input<string>('');

  /**
   * Libellé accessible du bouton de fermeture.
   */
  public readonly closeAriaLabel: InputSignal<string> = input<string>('Fermer la fenêtre');

  /**
   * Affiche ou masque le bouton de fermeture dans l'en-tête.
   */
  public readonly showCloseButton: InputSignal<boolean> = input<boolean>(true);

  /**
   * Émis lorsque l'utilisateur clique sur le bouton de fermeture.
   */
  public readonly closed: OutputEmitterRef<void> = output<void>();
}
