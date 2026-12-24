import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  Signal,
  TemplateRef,
  computed,
  contentChild,
  input,
  viewChild,
} from '@angular/core';
import { Uuid, generateUuidV4 } from '../../../utils';
import { TabContentDirective } from './tab-content.directive';

/**
 * Définition d'un onglet déclaré à l'intérieur d'un {@link TabsComponent}.
 *
 * Prend en charge la projection immédiate (`<ng-content>`) et la projection
 * paresseuse via `<ng-template cdkTabContent>`.
 *
 * @example
 * ```html
 * <cdk-tab label="Aperçu" badge="3">
 *   <p>Contenu de l'onglet Aperçu.</p>
 * </cdk-tab>
 * <cdk-tab label="Détails">
 *   <ng-template cdkTabContent>
 *     <app-heavy-details />
 *   </ng-template>
 * </cdk-tab>
 * ```
 */
@Component({
  selector: 'cdk-tab',
  standalone: true,
  templateUrl: './tab.component.html',
  styleUrl: './tab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabComponent {
  private readonly lazyContent: Signal<TabContentDirective | undefined> =
    contentChild<TabContentDirective>(TabContentDirective);

  /** Identifiant ARIA du bouton d'onglet. */
  public readonly tabId: Uuid = generateUuidV4();

  /** Identifiant ARIA du panneau associé. */
  public readonly panelId: Uuid = generateUuidV4();

  /** Intitulé affiché dans la barre d'onglets. */
  public readonly label: InputSignal<string> = input.required<string>();

  /** Désactive la sélection de l'onglet. */
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);

  /** Pastille textuelle optionnelle affichée à droite du libellé. */
  public readonly badge: InputSignal<string> = input<string>('');

  /** Modèle contenant le contenu projeté immédiat de l'onglet. */
  public readonly panelTemplate: Signal<TemplateRef<unknown> | undefined> =
    viewChild<TemplateRef<unknown>>('panelTpl');

  /** Template effectif : privilégie le contenu paresseux `cdkTabContent` s'il est fourni. */
  public readonly resolvedTemplate: Signal<TemplateRef<unknown> | undefined> = computed<
    TemplateRef<unknown> | undefined
  >((): TemplateRef<unknown> | undefined => this.lazyContent()?.template ?? this.panelTemplate());
}
