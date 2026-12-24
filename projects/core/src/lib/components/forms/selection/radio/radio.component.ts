import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InputSignal,
  ModelSignal,
  Signal,
  input,
  model,
  viewChildren,
} from '@angular/core';
import { AbstractSelectionControl, SelectOption } from '../../../../forms';

const READONLY_BLOCKED_KEYS: ReadonlySet<string> = new Set([
  ' ',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

/**
 * Disposition du groupe de boutons radio `cdk-radio`.
 */
export type RadioOrientation = 'vertical' | 'horizontal';

/**
 * Groupe de boutons radio accessible (`role="radiogroup"`) héritant de {@link AbstractSelectionControl}.
 *
 * @example
 * ```html
 * <cdk-radio
 *   label="Environnement"
 *   [options]="environments"
 *   [formField]="deployForm.env"
 * />
 * ```
 */
@Component({
  selector: 'cdk-radio',
  standalone: true,
  templateUrl: './radio.component.html',
  styleUrl: './radio.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioComponent extends AbstractSelectionControl<string> {
  private readonly inputs: Signal<readonly ElementRef<HTMLInputElement>[]> =
    viewChildren<ElementRef<HTMLInputElement>>('radioInput');

  /** Valeur sélectionnée synchronisée avec `[formField]` ou `[(value)]`. */
  public override readonly value: ModelSignal<string> = model<string>('');

  /** Disposition verticale ou horizontale des options. */
  public readonly orientation: InputSignal<RadioOrientation> = input<RadioOrientation>('vertical');

  /** Empêche le basculement natif au clic lorsque le groupe est en lecture seule ou désactivé. */
  public onRadioClick(event: Event): void {
    if (this.readonly() || this.disabled()) {
      event.preventDefault();
    }
  }

  /** Bloque les touches de sélection lorsque le groupe est en lecture seule. */
  public onRadioKeydown(event: KeyboardEvent): void {
    if (this.readonly() && READONLY_BLOCKED_KEYS.has(event.key)) {
      event.preventDefault();
    }
  }

  /** Sélectionne l'option associée à un changement natif. */
  public onRadioChange(option: SelectOption<string>, event: Event): void {
    if (this.readonly() || this.disabled()) {
      const target: HTMLInputElement = event.target as HTMLInputElement;
      target.checked = this.isSelected(option.value);
      return;
    }
    this.selectOption(option);
  }

  /** Place le focus sur le premier bouton radio disponible. */
  public override focus(options?: FocusOptions): void {
    this.inputs()[0]?.nativeElement.focus(options);
  }

  /** Réinitialise la sélection à une chaîne vide. */
  public override reset(): void {
    this.value.set('');
  }
}
