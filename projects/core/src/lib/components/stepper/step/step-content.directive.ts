import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * Directive marquant le contenu d'une étape (`cdk-step`) à instancier uniquement
 * lorsque l'étape devient active.
 *
 * @example
 * ```html
 * <cdk-step label="Synthèse">
 *   <ng-template cdkStepContent>
 *     <app-step-summary />
 *   </ng-template>
 * </cdk-step>
 * ```
 */
@Directive({
  selector: 'ng-template[cdkStepContent]',
  standalone: true,
})
export class StepContentDirective {
  /** Référence du template instancié lorsque l'étape est active. */
  public readonly template: TemplateRef<unknown> = inject(TemplateRef);
}
