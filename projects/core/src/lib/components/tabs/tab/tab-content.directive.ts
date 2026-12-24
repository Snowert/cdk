import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * Directive marquant un contenu d'onglet (`cdk-tab`) à instancier paresseusement
 * uniquement lorsque l'onglet devient actif.
 *
 * @example
 * ```html
 * <cdk-tab label="Statistiques">
 *   <ng-template cdkTabContent>
 *     <app-heavy-chart />
 *   </ng-template>
 * </cdk-tab>
 * ```
 */
@Directive({
  selector: 'ng-template[cdkTabContent]',
  standalone: true,
})
export class TabContentDirective {
  /** Référence du template projeté de façon différée. */
  public readonly template: TemplateRef<unknown> = inject(TemplateRef);
}
