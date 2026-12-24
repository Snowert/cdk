import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  ModelSignal,
  Signal,
  computed,
  contentChildren,
  input,
  model,
} from '@angular/core';
import { StepComponent } from './step';

/**
 * Orientation visuelle de l'assistant par étapes `cdk-stepper`.
 */
export type StepperOrientation = 'horizontal' | 'vertical';

/**
 * Assistant par étapes accessible supportant les modes `linear` et libre.
 *
 * @example
 * ```html
 * <cdk-stepper [(selectedIndex)]="stepIndex" [linear]="true">
 *   <cdk-step label="Compte" [completed]="true">Étape 1</cdk-step>
 *   <cdk-step label="Confirmation">Étape 2</cdk-step>
 * </cdk-stepper>
 * ```
 */
@Component({
  selector: 'cdk-stepper',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './stepper.component.html',
  styleUrl: './stepper.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperComponent {
  /** Liste des étapes projetées. */
  public readonly steps: Signal<readonly StepComponent[]> =
    contentChildren<StepComponent>(StepComponent);

  /** Index de l'étape active (base 0). */
  public readonly selectedIndex: ModelSignal<number> = model<number>(0);

  /** Orientation des en-têtes d'étapes. */
  public readonly orientation: InputSignal<StepperOrientation> =
    input<StepperOrientation>('horizontal');

  /** Impose de terminer les étapes précédentes avant d'avancer. */
  public readonly linear: InputSignal<boolean> = input<boolean>(false);

  /** Index effectif borné au nombre d'étapes. */
  public readonly safeIndex: Signal<number> = computed<number>((): number => {
    const list: readonly StepComponent[] = this.steps();
    if (list.length === 0) {
      return 0;
    }
    return Math.min(list.length - 1, Math.max(0, this.selectedIndex()));
  });

  /** Étape actuellement affichée. */
  public readonly activeStep: Signal<StepComponent | undefined> = computed<
    StepComponent | undefined
  >((): StepComponent | undefined => this.steps()[this.safeIndex()]);

  /** Indique si une étape donnée peut être activée directement. */
  public canActivate(index: number): boolean {
    const list: readonly StepComponent[] = this.steps();
    const target: StepComponent | undefined = list[index];
    if (!target) {
      return false;
    }
    if (index < this.safeIndex() && !target.editable()) {
      return false;
    }
    if (!this.linear() || index <= this.safeIndex()) {
      return true;
    }
    for (let i: number = 0; i < index; i++) {
      if (!list[i].completed() && !list[i].optional()) {
        return false;
      }
    }
    return true;
  }

  /** Accède directement à l'étape indiquée si autorisé. */
  public goTo(index: number): void {
    if (this.canActivate(index)) {
      this.selectedIndex.set(index);
    }
  }

  /** Passe à l'étape suivante si autorisé. */
  public next(): void {
    this.goTo(this.safeIndex() + 1);
  }

  /** Revient à l'étape précédente si autorisé. */
  public previous(): void {
    this.goTo(this.safeIndex() - 1);
  }

  /** Revient à la première étape. */
  public reset(): void {
    this.selectedIndex.set(0);
  }
}
