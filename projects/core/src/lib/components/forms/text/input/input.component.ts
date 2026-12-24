import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InputSignal,
  Signal,
  WritableSignal,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { AbstractTextControl } from '../../../../forms';
import { applyInputMask } from '../../../../utils';
import { FormFieldComponent } from '../../field/form-field';

/**
 * Types HTML supportés par le champ `cdk-input`.
 */
export type InputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url';

/**
 * Champ de saisie texte accessible héritant de {@link AbstractTextControl}.
 *
 * Compatible nativement avec Angular Signal Forms (`[formField]`), la liaison
 * bidirectionnelle `[(value)]`, le bouton d'effacement `clearable`, la bascule
 * afficher/masquer pour `type="password"`, les masques de saisie et {@link FormFieldComponent}.
 *
 * @example
 * ```html
 * <cdk-input
 *   label="Téléphone"
 *   type="tel"
 *   mask="00 00 00 00 00"
 *   placeholder="06 12 34 56 78"
 *   [formField]="profileForm.phone"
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

  /** Affiche un bouton permettant de révéler/masquer la saisie lorsque `type="password"`. */
  public readonly passwordToggle: InputSignal<boolean> = input<boolean>(true);

  /** Masque de saisie optionnel (`0` chiffre, `A` lettre, `U` lettre majuscule, `*` alphanumérique). */
  public readonly mask: InputSignal<string> = input<string>('');

  /** Indique si le mot de passe est actuellement affiché en clair. */
  public readonly passwordVisible: WritableSignal<boolean> = signal<boolean>(false);

  /** Type HTML effectif appliqué à l'élément `<input>` natif. */
  public readonly resolvedType: Signal<InputType> = computed<InputType>((): InputType => {
    if (this.type() === 'password' && this.passwordVisible()) {
      return 'text';
    }
    return this.type();
  });

  /** Met à jour la valeur du modèle lors de la saisie utilisateur (avec masque éventuel). */
  public onInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    const activeMask: string = this.mask();
    const nextValue: string =
      activeMask.length > 0 ? applyInputMask(target.value, activeMask) : target.value;
    if (target.value !== nextValue) {
      target.value = nextValue;
    }
    this.updateTextValue(nextValue);
  }

  /** Bascule la visibilité d'un champ mot de passe. */
  public togglePasswordVisibility(): void {
    if (this.disabled()) {
      return;
    }
    this.passwordVisible.update((visible: boolean): boolean => !visible);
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
