import { Directive, InputSignal, ModelSignal, input, model } from '@angular/core';
import { AbstractControl } from './abstract-control';

/**
 * Position du libellé par rapport aux contrôles booléens (`cdk-checkbox`, `cdk-slide-toggle`).
 */
export type BooleanLabelPosition = 'before' | 'after';

/**
 * Classe de base abstraite pour tous les contrôles booléens (`cdk-checkbox`, `cdk-slide-toggle`).
 */
@Directive()
export abstract class AbstractBooleanControl extends AbstractControl<boolean> {
  /** Valeur booléenne bidirectionnelle synchronisée avec `[formField]` ou `[(value)]`. */
  public override readonly value: ModelSignal<boolean> = model<boolean>(false);

  /** Position du libellé avant ou après l'élément interactif. */
  public readonly labelPosition: InputSignal<BooleanLabelPosition> =
    input<BooleanLabelPosition>('after');

  /** Inverse la valeur courante si le contrôle n'est ni désactivé ni en lecture seule. */
  public toggle(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.value.update((current: boolean): boolean => !current);
    this.markAsTouched();
  }

  /** Synchronise la valeur à partir d'un événement `change` sur `<input type="checkbox">`. */
  public onCheckedChange(event: Event): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    const target: HTMLInputElement = event.target as HTMLInputElement;
    this.value.set(target.checked);
    this.markAsTouched();
  }

  /** Réinitialise la valeur booléenne à `false`. */
  public override reset(): void {
    this.value.set(false);
  }
}
