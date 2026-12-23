import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InputSignal,
  ModelSignal,
  Signal,
  computed,
  input,
  model,
  viewChild,
} from '@angular/core';
import { AbstractControl } from '../../forms';

/**
 * Types HTML supportés par le champ `cdk-input`.
 */
export type InputType = 'text' | 'email' | 'password' | 'number' | 'search';

/**
 * Champ de saisie texte accessible héritant de {@link AbstractControl}.
 *
 * Compatible nativement avec Angular Signal Forms (`[formField]`), la liaison
 * bidirectionnelle `[(value)]`, ainsi que les attributs d'accessibilité ARIA
 * (`label`, `aria-invalid`, `aria-describedby`, `role="alert"`).
 *
 * @example
 * ```html
 * <cdk-input
 *   label="Adresse e-mail"
 *   type="email"
 *   placeholder="nom@domaine.fr"
 *   hint="Utilisée pour les notifications critiques."
 *   [formField]="profileForm.email"
 * />
 * ```
 */
@Component({
  selector: 'cdk-input',
  standalone: true,
  templateUrl: './input.component.html',
  styleUrl: './input.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputComponent extends AbstractControl<string> {
  private readonly controlElement: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('controlEl');

  /** Valeur réactive synchronisée avec `[formField]` ou `[(value)]`. */
  public override readonly value: ModelSignal<string> = model<string>('');

  /** Texte indicatif affiché lorsque le champ est vide. */
  public readonly placeholder: InputSignal<string> = input<string>('');

  /** Type HTML du champ de saisie. */
  public readonly type: InputSignal<InputType> = input<InputType>('text');

  /** Première expression régulière extraite de `pattern()` pour l'attribut HTML `pattern`. */
  public readonly resolvedPattern: Signal<string | null> = computed<string | null>(
    (): string | null => this.pattern()[0]?.source ?? null,
  );

  /** Met à jour la valeur du modèle lors de la saisie utilisateur. */
  public onInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    this.value.set(target.value);
  }

  /** Émet l'événement `touch` lorsque le focus quitte le champ. */
  public onBlur(): void {
    this.markAsTouched();
  }

  /** Place le focus clavier sur l'élément `<input>` natif. */
  public override focus(options?: FocusOptions): void {
    this.controlElement()?.nativeElement.focus(options);
  }

  /** Réinitialise la valeur du champ à une chaîne vide. */
  public override reset(): void {
    this.value.set('');
  }
}
