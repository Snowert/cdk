import {
  Directive,
  InputSignal,
  ModelSignal,
  Signal,
  computed,
  input,
  model,
} from '@angular/core';
import { AbstractControl } from './abstract-control';

/**
 * Classe de base abstraite pour tous les contrôles de saisie textuelle (`cdk-input`, `cdk-autocomplete`, `cdk-datepicker`, `cdk-timepicker`).
 *
 * Factorise le modèle réactif `string`, `placeholder`, `autocomplete`, `clearable`,
 * la résolution de la regex HTML `pattern` et les actions `clear()` / `reset()`.
 */
@Directive()
export abstract class AbstractTextControl extends AbstractControl<string> {
  /** Valeur textuelle bidirectionnelle synchronisée avec `[formField]` ou `[(value)]`. */
  public override readonly value: ModelSignal<string> = model<string>('');

  /** Texte indicatif affiché lorsque le champ est vide. */
  public readonly placeholder: InputSignal<string> = input<string>('');

  /** Attribut HTML `autocomplete` transmis à l'élément natif. */
  public readonly autocomplete: InputSignal<string> = input<string>('off');

  /** Affiche un bouton permettant d'effacer rapidement la saisie. */
  public readonly clearable: InputSignal<boolean> = input<boolean>(false);

  /** Première expression régulière extraite de `pattern()` pour l'attribut HTML `pattern`. */
  public readonly resolvedPattern: Signal<string | null> = computed<string | null>(
    (): string | null => this.pattern()[0]?.source ?? null,
  );

  /** Indique si le champ contient au moins un caractère. */
  public readonly hasValue: Signal<boolean> = computed<boolean>(
    (): boolean => this.value().length > 0,
  );

  /** Efface la valeur saisie et notifie le formulaire. */
  public clear(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.value.set('');
    this.markAsTouched();
  }

  /** Réinitialise la valeur à une chaîne vide. */
  public override reset(): void {
    this.value.set('');
  }

  protected updateTextValue(next: string): void {
    this.value.set(next);
  }
}
