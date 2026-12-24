import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InputSignal,
  Signal,
  input,
  viewChild,
} from '@angular/core';
import { AbstractTextControl } from '../../forms';
import { FormFieldComponent } from '../form-field';

/**
 * Types HTML supportés par le champ `cdk-input`.
 */
export type InputType = 'text' | 'email' | 'password' | 'number' | 'search';

/**
 * Champ de saisie texte accessible héritant de {@link AbstractTextControl}.
 *
 * Compatible nativement avec Angular Signal Forms (`[formField]`), la liaison
 * bidirectionnelle `[(value)]`, le bouton d'effacement `clearable` et {@link FormFieldComponent}.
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
  imports: [FormFieldComponent],
  templateUrl: './input.component.html',
  styleUrl: './input.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputComponent extends AbstractTextControl {
  private readonly controlElement: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('controlEl');

  /** Type HTML du champ de saisie. */
  public readonly type: InputSignal<InputType> = input<InputType>('text');

  /** Met à jour la valeur du modèle lors de la saisie utilisateur. */
  public onInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    this.updateTextValue(target.value);
  }

  /** Émet l'événement `touch` lorsque le focus quitte le champ. */
  public onBlur(): void {
    this.markAsTouched();
  }

  /** Place le focus clavier sur l'élément `<input>` natif. */
  public override focus(options?: FocusOptions): void {
    this.controlElement()?.nativeElement.focus(options);
  }
}
