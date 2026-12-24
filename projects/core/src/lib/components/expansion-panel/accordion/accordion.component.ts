import { CdkAccordion } from '@angular/cdk/accordion';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  WritableSignal,
  inject,
  input,
  signal,
} from '@angular/core';
import { Uuid } from '../../../utils';

/**
 * Conteneur accordéon coordonnant plusieurs {@link ExpansionPanelComponent}.
 *
 * S'appuie sur `CdkAccordion` (`@angular/cdk/accordion`). Lorsque `multi` vaut `false`,
 * l'ouverture d'un panneau referme automatiquement les autres panneaux du groupe.
 *
 * @example
 * ```html
 * <cdk-accordion [multi]="false">
 *   <cdk-expansion-panel title="Général">Contenu A</cdk-expansion-panel>
 *   <cdk-expansion-panel title="Sécurité">Contenu B</cdk-expansion-panel>
 * </cdk-accordion>
 * ```
 */
@Component({
  selector: 'cdk-accordion',
  standalone: true,
  templateUrl: './accordion.component.html',
  styleUrl: './accordion.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CdkAccordion,
      inputs: ['multi'],
    },
  ],
})
export class AccordionComponent {
  private readonly cdkAccordion: CdkAccordion = inject(CdkAccordion);
  private readonly closeCallbacks: WritableSignal<ReadonlyMap<Uuid, () => void>> = signal<
    ReadonlyMap<Uuid, () => void>
  >(new Map<Uuid, () => void>());

  /** Autorise l'ouverture simultanée de plusieurs panneaux. */
  public readonly multi: InputSignal<boolean> = input<boolean>(false);

  /** Enregistre un panneau auprès de l'accordéon et retourne sa fonction de désinscription. */
  public register(panelId: Uuid, closeFn: () => void): () => void {
    this.closeCallbacks.update(
      (current: ReadonlyMap<Uuid, () => void>): ReadonlyMap<Uuid, () => void> =>
        new Map<Uuid, () => void>([...current.entries(), [panelId, closeFn]]),
    );
    return (): void => {
      this.closeCallbacks.update(
        (current: ReadonlyMap<Uuid, () => void>): ReadonlyMap<Uuid, () => void> => {
          const entries: readonly (readonly [Uuid, () => void])[] = [...current.entries()].filter(
            ([key]: readonly [Uuid, () => void]): boolean => key !== panelId,
          );
          return new Map<Uuid, () => void>(entries);
        },
      );
    };
  }

  /** Referme les panneaux frères lorsque `multi` est désactivé. */
  public notifyOpened(panelId: Uuid): void {
    if (this.multi() || this.cdkAccordion.multi) {
      return;
    }
    for (const [key, closeFn] of this.closeCallbacks().entries()) {
      if (key !== panelId) {
        closeFn();
      }
    }
  }
}
