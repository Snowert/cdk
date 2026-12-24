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
 * Feuille inférieure modale accessible (`role="dialog"`, `cdkTrapFocus`), ouverte via {@link BottomSheetService}.
 *
 * @example
 * ```html
 * <cdk-bottom-sheet title="Partager" (closed)="sheetRef?.close()">
 *   <p>Choisissez une action ci-dessous.</p>
 * </cdk-bottom-sheet>
 * ```
 */
@Component({
  selector: 'cdk-bottom-sheet',
  standalone: true,
  imports: [A11yModule],
  templateUrl: './bottom-sheet.component.html',
  styleUrl: './bottom-sheet.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomSheetComponent {
  /** Identifiant ARIA associé au titre. */
  public readonly titleId: Uuid = generateUuidV4();

  /** Titre optionnel affiché en en-tête. */
  public readonly title: InputSignal<string> = input<string>('');

  /** Libellé accessible du bouton de fermeture. */
  public readonly closeAriaLabel: InputSignal<string> = input<string>('Fermer le panneau');

  /** Émis lors du clic sur le bouton de fermeture. */
  public readonly closed: OutputEmitterRef<void> = output<void>();
}
