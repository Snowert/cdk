import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InputSignal,
  Signal,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { AbstractNumericControl } from '../../../../forms';
import { FormFieldComponent } from '../../field/form-field';

function countStepDecimals(step: number): number {
  if (!Number.isFinite(step) || step <= 0) {
    return 0;
  }
  const text: string = String(step);
  const dotIdx: number = text.indexOf('.');
  return dotIdx === -1 ? 0 : text.length - dotIdx - 1;
}

function roundToStep(value: number, step: number): number {
  const decimals: number = countStepDecimals(step);
  const factor: number = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Champ de saisie numérique typé `number` héritant de {@link AbstractNumericControl}.
 *
 * Fournit des boutons d'incrément/décrément accessibles (`−` / `+`), une unité optionnelle,
 * la navigation clavier (`ArrowUp`/`ArrowDown`) et un bornage automatique à la perte de focus.
 *
 * @example
 * ```html
 * <cdk-number-input
 *   label="Quantité"
 *   [fallbackMin]="1"
 *   [fallbackMax]="99"
 *   [step]="1"
 *   unit="unités"
 *   [formField]="form.quantity"
 * />
 * ```
 */
@Component({
  selector: 'cdk-number-input',
  standalone: true,
  imports: [FormFieldComponent],
  templateUrl: './number-input.component.html',
  styleUrl: './number-input.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NumberInputComponent extends AbstractNumericControl {
  private readonly controlElement: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('controlEl');

  /** Texte indicatif affiché lorsque la saisie est vide. */
  public readonly placeholder: InputSignal<string> = input<string>('');

  /** Unité affichée en suffixe discret (ex. `€`, `kg`, `ms`). */
  public readonly unit: InputSignal<string> = input<string>('');

  /** Affiche les boutons `−` et `+` d'ajustement rapide. */
  public readonly showSteppers: InputSignal<boolean> = input<boolean>(true);

  /** Autorise la saisie de nombres décimaux. */
  public readonly allowDecimals: InputSignal<boolean> = input<boolean>(true);

  /** Indique si le bouton de décrémentation doit être désactivé. */
  public readonly canDecrement: Signal<boolean> = computed<boolean>(
    (): boolean => !this.disabled() && !this.readonly() && this.value() > this.resolvedMin(),
  );

  /** Indique si le bouton d'incrémentation doit être désactivé. */
  public readonly canIncrement: Signal<boolean> = computed<boolean>(
    (): boolean => !this.disabled() && !this.readonly() && this.value() < this.resolvedMax(),
  );

  /** Attribut `inputmode` transmis au clavier virtuel. */
  public readonly inputMode: Signal<string> = computed<string>(
    (): string => (this.allowDecimals() ? 'decimal' : 'numeric'),
  );

  /** Met à jour la valeur numérique lors de la saisie directe. */
  public onInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    const raw: string = target.value.trim();
    if (raw.length === 0) {
      this.value.set(this.resolvedMin());
      return;
    }
    const parsed: number = Number(raw);
    if (Number.isFinite(parsed)) {
      this.value.set(this.allowDecimals() ? parsed : Math.trunc(parsed));
    }
  }

  /** Normalise et borne la valeur à la perte de focus. */
  public onBlur(): void {
    const next: number = roundToStep(this.clampNumber(this.value()), this.step());
    this.value.set(this.allowDecimals() ? next : Math.trunc(next));
    this.markAsTouched();
  }

  /** Gère l'incrément/décrément clavier via `ArrowUp` et `ArrowDown`. */
  public onKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        this.increment();
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.decrement();
        break;
      default:
        break;
    }
  }

  /** Incrémente la valeur d'un pas (`step()`). */
  public increment(): void {
    if (!this.canIncrement()) {
      return;
    }
    const next: number = roundToStep(this.clampNumber(this.value() + this.step()), this.step());
    this.value.set(this.allowDecimals() ? next : Math.trunc(next));
    this.markAsTouched();
  }

  /** Décrémente la valeur d'un pas (`step()`). */
  public decrement(): void {
    if (!this.canDecrement()) {
      return;
    }
    const next: number = roundToStep(this.clampNumber(this.value() - this.step()), this.step());
    this.value.set(this.allowDecimals() ? next : Math.trunc(next));
    this.markAsTouched();
  }

  /** Place le focus clavier sur l'élément `<input>` natif. */
  public override focus(options?: FocusOptions): void {
    this.controlElement()?.nativeElement.focus(options);
  }
}
