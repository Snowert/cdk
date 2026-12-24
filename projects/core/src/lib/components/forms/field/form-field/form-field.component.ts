import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  Signal,
  computed,
  input,
} from '@angular/core';

/**
 * Conteneur visuel et accessible unifié pour les champs de formulaire du CDK.
 *
 * Regroupe le `<label>`, la zone de contrôle (avec emplacements `[cdkFormFieldPrefix]`
 * et `[cdkFormFieldSuffix]`), le texte d'aide et le message d'erreur (`role="alert"`).
 *
 * @example
 * ```html
 * <cdk-form-field label="Montant" hint="Hors taxes">
 *   <span cdkFormFieldPrefix>€</span>
 *   <input type="number" class="cdk-form-field__native" />
 * </cdk-form-field>
 * ```
 */
@Component({
  selector: 'cdk-form-field',
  standalone: true,
  templateUrl: './form-field.component.html',
  styleUrl: './form-field.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormFieldComponent {
  /** Libellé affiché au-dessus du champ. */
  public readonly label: InputSignal<string> = input<string>('');

  /** Identifiant HTML du contrôle lié via `<label for>`. */
  public readonly htmlFor: InputSignal<string> = input<string>('');

  /** Texte d'aide affiché sous le champ en l'absence d'erreur. */
  public readonly hint: InputSignal<string> = input<string>('');

  /** Identifiant ARIA du texte d'aide. */
  public readonly hintKey: InputSignal<string> = input<string>('');

  /** Message d'erreur affiché via `role="alert"`. */
  public readonly error: InputSignal<string> = input<string>('');

  /** Identifiant ARIA du message d'erreur. */
  public readonly errorKey: InputSignal<string> = input<string>('');

  /** Affiche l'indicateur visuel de champ obligatoire. */
  public readonly required: InputSignal<boolean> = input<boolean>(false);

  /** Applique l'état visuel désactivé au conteneur. */
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);

  /** Applique l'état visuel en lecture seule au conteneur. */
  public readonly readonly: InputSignal<boolean> = input<boolean>(false);

  /** Applique l'état visuel invalide au conteneur. */
  public readonly invalid: InputSignal<boolean> = input<boolean>(false);

  /** Indique si un message d'erreur actif doit être rendu. */
  public readonly hasError: Signal<boolean> = computed<boolean>(
    (): boolean => this.error().trim().length > 0,
  );

  /** Classes CSS du conteneur principal. */
  public readonly fieldClasses: Signal<string> = computed<string>((): string => {
    const classes: readonly string[] = [
      'cdk-form-field',
      ...(this.invalid() || this.hasError() ? ['cdk-form-field--invalid'] : []),
      ...(this.disabled() ? ['cdk-form-field--disabled'] : []),
      ...(this.readonly() && !this.disabled() ? ['cdk-form-field--readonly'] : []),
    ];
    return classes.join(' ');
  });
}
