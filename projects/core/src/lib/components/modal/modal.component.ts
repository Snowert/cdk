import { A11yModule } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  Signal,
  computed,
  input,
  output,
} from '@angular/core';
import { ModalSize } from '../../services';
import { Uuid, generateUuidV4 } from '../../utils';

/**
 * Boîte de dialogue modale accessible avec piège de focus (`cdkTrapFocus`).
 *
 * Conçue pour être affichée via {@link OverlayService}, qui assure le centrage,
 * les tailles (`sm`, `md`, `lg`, `full`), le backdrop, le blocage du scroll,
 * la fermeture par touche `Escape` ou clic sur le backdrop, l'injection de données
 * (`MODAL_DATA`) ainsi que la restauration du focus précédent.
 *
 * @example
 * ```html
 * <ng-template #dialogTpl>
 *   <cdk-modal
 *     title="Confirmer la suppression"
 *     description="Cette action est définitive."
 *     size="sm"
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
  /** Identifiant ARIA associé au titre de la modale. */
  public readonly titleId: Uuid = generateUuidV4();

  /** Identifiant ARIA associé à la description de la modale. */
  public readonly descId: Uuid = generateUuidV4();

  /** Titre affiché dans l'en-tête de la fenêtre modale. */
  public readonly title: InputSignal<string> = input<string>('');

  /** Sous-titre ou description accessible associée via `aria-describedby`. */
  public readonly description: InputSignal<string> = input<string>('');

  /** Libellé accessible alternatif utilisé lorsque `title()` est vide. */
  public readonly ariaLabel: InputSignal<string> = input<string>('');

  /** Taille prédéfinie de la fenêtre modale. */
  public readonly size: InputSignal<ModalSize> = input<ModalSize>('md');

  /** Capture automatiquement le focus clavier à l'ouverture. */
  public readonly autoFocus: InputSignal<boolean> = input<boolean>(true);

  /** Libellé accessible du bouton de fermeture. */
  public readonly closeAriaLabel: InputSignal<string> = input<string>('Fermer la fenêtre');

  /** Affiche ou masque le bouton de fermeture dans l'en-tête. */
  public readonly showCloseButton: InputSignal<boolean> = input<boolean>(true);

  /** Classes CSS calculées selon la taille active. */
  public readonly modalClasses: Signal<string> = computed<string>(
    (): string => `cdk-modal cdk-modal--${this.size()}`,
  );

  /** Émis lorsque l'utilisateur clique sur le bouton de fermeture. */
  public readonly closed: OutputEmitterRef<void> = output<void>();
}
