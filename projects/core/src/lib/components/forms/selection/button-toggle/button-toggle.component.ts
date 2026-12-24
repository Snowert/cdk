import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ModelSignal,
  Signal,
  model,
  viewChildren,
} from '@angular/core';
import { AbstractSelectionControl } from '../../../../forms';

/**
 * Groupe de boutons segmentés exclusifs héritant de {@link AbstractSelectionControl}.
 *
 * @example
 * ```html
 * <cdk-button-toggle
 *   label="Vue active"
 *   [options]="views"
 *   [formField]="toolbarForm.view"
 * />
 * ```
 */
@Component({
  selector: 'cdk-button-toggle',
  standalone: true,
  templateUrl: './button-toggle.component.html',
  styleUrl: './button-toggle.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonToggleComponent extends AbstractSelectionControl<string> {
  private readonly buttons: Signal<readonly ElementRef<HTMLButtonElement>[]> =
    viewChildren<ElementRef<HTMLButtonElement>>('toggleBtn');

  /** Valeur sélectionnée synchronisée avec `[formField]` ou `[(value)]`. */
  public override readonly value: ModelSignal<string> = model<string>('');

  /** Place le focus clavier sur le premier bouton du groupe. */
  public override focus(options?: FocusOptions): void {
    this.buttons()[0]?.nativeElement.focus(options);
  }

  /** Réinitialise la sélection à une chaîne vide. */
  public override reset(): void {
    this.value.set('');
  }
}
