import { Directive, InputSignal, Signal, computed, input } from '@angular/core';
import { AbstractControl } from './abstract-control';
import { SelectOption } from './select-option';

/**
 * Classe de base abstraite pour les contrôles à choix parmi une liste d'options
 * (`cdk-select`, `cdk-radio`, `cdk-button-toggle`).
 */
@Directive()
export abstract class AbstractSelectionControl<TValue = string> extends AbstractControl<TValue> {
  /** Liste des options sélectionnables. */
  public readonly options: InputSignal<readonly SelectOption<TValue>[]> = input<
    readonly SelectOption<TValue>[]
  >([]);

  /** Option correspondant actuellement à la valeur du modèle. */
  public readonly selectedOption: Signal<SelectOption<TValue> | undefined> = computed<
    SelectOption<TValue> | undefined
  >((): SelectOption<TValue> | undefined =>
    this.options().find((option: SelectOption<TValue>): boolean => option.value === this.value()),
  );

  /** Indique si la valeur fournie correspond à la sélection courante. */
  public isSelected(candidate: TValue): boolean {
    return this.value() === candidate;
  }

  /** Sélectionne une option active et marque le champ comme touché. */
  public selectOption(option: SelectOption<TValue>): void {
    if (this.disabled() || this.readonly() || option.disabled) {
      return;
    }
    this.value.set(option.value);
    this.markAsTouched();
  }
}
