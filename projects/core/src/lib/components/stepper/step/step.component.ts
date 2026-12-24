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
import { StepContentDirective } from './step-content.directive';

/**
 * Définition d'une étape individuelle dans un {@link StepperComponent}.
 *
 * Prend en charge la projection immédiate (`<ng-content>`) et la projection
 * paresseuse via `<ng-template cdkStepContent>`.
 *
 * @example
 * ```html
 * <cdk-step label="Informations" [completed]="isValid()">
 *   <p>Contenu de l'étape.</p>
 * </cdk-step>
 * <cdk-step label="Synthèse">
 *   <ng-template cdkStepContent>
 *     <app-step-summary />
 *   </ng-template>
 * </cdk-step>
 * ```
 */
@Component({
  selector: 'cdk-step',
  standalone: true,
  templateUrl: './step.component.html',
  styleUrl: './step.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepComponent {
  private readonly lazyContent: Signal<StepContentDirective | undefined> =
    contentChild<StepContentDirective>(StepContentDirective);

  /** Identifiant UUID du bouton d'étape. */
  public readonly stepId: Uuid = generateUuidV4();

  /** Identifiant UUID du panneau de contenu associé. */
  public readonly panelId: Uuid = generateUuidV4();

  /** Intitulé court de l'étape. */
  public readonly label: InputSignal<string> = input.required<string>();

  /** Description secondaire optionnelle. */
  public readonly description: InputSignal<string> = input<string>('');

  /** Indique si l'étape est facultative. */
  public readonly optional: InputSignal<boolean> = input<boolean>(false);

  /** Indique si l'étape est marquée comme terminée. */
  public readonly completed: InputSignal<boolean> = input<boolean>(false);

  /** Autorise le retour sur cette étape après validation. */
  public readonly editable: InputSignal<boolean> = input<boolean>(true);

  /** Modèle du contenu projeté immédiat pour cette étape. */
  public readonly panelTemplate: Signal<TemplateRef<unknown> | undefined> =
    viewChild<TemplateRef<unknown>>('stepTpl');

  /** Template effectif : privilégie le contenu paresseux `cdkStepContent` s'il est fourni. */
  public readonly resolvedTemplate: Signal<TemplateRef<unknown> | undefined> = computed<
    TemplateRef<unknown> | undefined
  >((): TemplateRef<unknown> | undefined => this.lazyContent()?.template ?? this.panelTemplate());
}
