import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * Directive marquant le contenu du tiroir d'un panneau latéral (`cdk-sidenav`)
 * à instancier uniquement lorsque `opened` vaut `true`.
 *
 * @example
 * ```html
 * <cdk-sidenav [(opened)]="navOpen" mode="over">
 *   <ng-template cdkSidenavContent>
 *     <app-heavy-navigation />
 *   </ng-template>
 *   <main>Contenu principal</main>
 * </cdk-sidenav>
 * ```
 */
@Directive({
  selector: 'ng-template[cdkSidenavContent]',
  standalone: true,
})
export class SidenavContentDirective {
  /** Référence du template instancié lorsque le panneau est ouvert. */
  public readonly template: TemplateRef<unknown> = inject(TemplateRef);
}
