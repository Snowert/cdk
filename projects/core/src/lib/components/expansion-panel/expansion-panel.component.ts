import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  InputSignal,
  ModelSignal,
  OutputEmitterRef,
  Signal,
  computed,
  contentChild,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { Uuid, generateUuidV4 } from '../../utils';
import { AccordionComponent } from './accordion';
import { ExpansionPanelContentDirective } from './expansion-panel-content.directive';

/**
 * Panneau dépliable accessible pouvant être utilisé seul ou dans un {@link AccordionComponent}.
 *
 * Gère les attributs `aria-expanded`, `aria-controls`, les identifiants UUID et
 * l'état `expanded` en liaison bidirectionnelle (`[(expanded)]`).
 *
 * @example
 * ```html
 * <cdk-expansion-panel title="Détails techniques" description="Paramètres avancés">
 *   <p>Contenu affiché à l'ouverture.</p>
 * </cdk-expansion-panel>
 * ```
 */
@Component({
  selector: 'cdk-expansion-panel',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './expansion-panel.component.html',
  styleUrl: './expansion-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpansionPanelComponent {
  private readonly accordion: AccordionComponent | null = inject(AccordionComponent, {
    optional: true,
  });
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  /** Identifiant UUID unique du panneau. */
  public readonly panelId: Uuid = generateUuidV4();

  /** Template paresseux optionnel fourni via `<ng-template cdkExpansionPanelContent>`. */
  public readonly lazyContent: Signal<ExpansionPanelContentDirective | undefined> =
    contentChild<ExpansionPanelContentDirective>(ExpansionPanelContentDirective);

  /** Identifiant ARIA de l'en-tête bouton. */
  public readonly headerId: Uuid = generateUuidV4();

  /** Identifiant ARIA de la région de contenu. */
  public readonly bodyId: Uuid = generateUuidV4();

  /** Titre principal affiché dans l'en-tête. */
  public readonly title: InputSignal<string> = input<string>('');

  /** Description secondaire affichée à côté du titre. */
  public readonly description: InputSignal<string> = input<string>('');

  /** État d'ouverture synchronisé de façon bidirectionnelle. */
  public readonly expanded: ModelSignal<boolean> = model<boolean>(false);

  /** Désactive l'ouverture et la fermeture du panneau. */
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);

  /** Émis lorsque le panneau s'ouvre. */
  public readonly opened: OutputEmitterRef<void> = output<void>();

  /** Émis lorsque le panneau se referme. */
  public readonly closed: OutputEmitterRef<void> = output<void>();

  /** Classes CSS du conteneur selon les états du panneau. */
  public readonly panelClasses: Signal<string> = computed<string>((): string => {
    const classes: readonly string[] = [
      'cdk-expansion-panel',
      'cdk-elevated',
      ...(this.expanded() ? ['cdk-expansion-panel--expanded'] : []),
      ...(this.disabled() ? ['cdk-expansion-panel--disabled'] : []),
    ];
    return classes.join(' ');
  });

  public constructor() {
    if (this.accordion) {
      const unregister: () => void = this.accordion.register(this.panelId, (): void => {
        if (this.expanded()) {
          this.expanded.set(false);
          this.closed.emit();
        }
      });
      this.destroyRef.onDestroy(unregister);
    }
  }

  /** Bascule l'état ouvert/fermé du panneau. */
  public toggle(): void {
    if (this.disabled()) {
      return;
    }
    const next: boolean = !this.expanded();
    this.expanded.set(next);
    if (next) {
      this.accordion?.notifyOpened(this.panelId);
      this.opened.emit();
    } else {
      this.closed.emit();
    }
  }
}
