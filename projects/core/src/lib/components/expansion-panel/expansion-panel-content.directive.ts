import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * Directive marquant le contenu d'un panneau dépliable (`cdk-expansion-panel`)
 * à instancier uniquement lors de son ouverture.
 *
 * @example
 * ```html
 * <cdk-expansion-panel title="Détails avancés">
 *   <ng-template cdkExpansionPanelContent>
 *     <app-heavy-details />
 *   </ng-template>
 * </cdk-expansion-panel>
 * ```
 */
@Directive({
  selector: 'ng-template[cdkExpansionPanelContent]',
  standalone: true,
})
export class ExpansionPanelContentDirective {
  /** Référence du template instancié à l'ouverture du panneau. */
  public readonly template: TemplateRef<unknown> = inject(TemplateRef);
}
