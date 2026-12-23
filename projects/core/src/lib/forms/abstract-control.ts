import {
  Directive,
  InputSignal,
  ModelSignal,
  OutputEmitterRef,
  Signal,
  computed,
  input,
  output,
} from '@angular/core';
import {
  DisabledReason,
  FormValueControl,
  ValidationError,
  WithOptionalFieldTree,
} from '@angular/forms/signals';
import { Uuid, generateUuidV4 } from '../utils';

/**
 * Classe de base abstraite pour tous les contrôles de saisie du CDK.
 *
 * Implémente intégralement le contrat `FormValueControl<TValue>` d'Angular 22 Signal Forms
 * (`[formField]`), tout en centralisant l'identifiant UUID accessible, le libellé,
 * le texte d'aide, la résolution des messages d'erreur et les attributs ARIA associés.
 */
@Directive()
export abstract class AbstractControl<TValue> implements FormValueControl<TValue> {
  /** Identifiant UUID unique de l'instance du contrôle. */
  protected readonly instanceId: Uuid = generateUuidV4();

  /** Valeur réactive bidirectionnelle synchronisée avec `[formField]` ou `[(value)]`. */
  public abstract readonly value: ModelSignal<TValue>;

  /** Erreurs de validation injectées automatiquement par `[formField]`. */
  public readonly errors: InputSignal<readonly ValidationError.WithOptionalFieldTree[]> = input<
    readonly ValidationError.WithOptionalFieldTree[]
  >([]);

  /** État désactivé du contrôle. */
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);

  /** Raisons expliquant pourquoi le contrôle est désactivé. */
  public readonly disabledReasons: InputSignal<readonly WithOptionalFieldTree<DisabledReason>[]> =
    input<readonly WithOptionalFieldTree<DisabledReason>[]>([]);

  /** État lecture seule du contrôle. */
  public readonly readonly: InputSignal<boolean> = input<boolean>(false);

  /** État masqué du contrôle. */
  public readonly hidden: InputSignal<boolean> = input<boolean>(false);

  /** État invalide calculé par le formulaire. */
  public readonly invalid: InputSignal<boolean> = input<boolean>(false);

  /** État de validation asynchrone en cours. */
  public readonly pending: InputSignal<boolean> = input<boolean>(false);

  /** Indique si l'utilisateur a déjà interagi puis quitté le contrôle. */
  public readonly touched: InputSignal<boolean> = input<boolean>(false);

  /** Indique si la valeur du contrôle a été modifiée. */
  public readonly dirty: InputSignal<boolean> = input<boolean>(false);

  /** Nom HTML du champ transmis par Signal Forms. */
  public readonly name: InputSignal<string> = input<string>('');

  /** Indique si la saisie est obligatoire. */
  public readonly required: InputSignal<boolean> = input<boolean>(false);

  /** Valeur minimale transmise par le schéma de validation. */
  public readonly min: InputSignal<NonNullable<TValue> | undefined> = input<
    NonNullable<TValue> | undefined
  >(undefined);

  /** Longueur minimale transmise par le schéma de validation. */
  public readonly minLength: InputSignal<number | undefined> = input<number | undefined>(undefined);

  /** Valeur maximale transmise par le schéma de validation. */
  public readonly max: InputSignal<NonNullable<TValue> | undefined> = input<
    NonNullable<TValue> | undefined
  >(undefined);

  /** Longueur maximale transmise par le schéma de validation. */
  public readonly maxLength: InputSignal<number | undefined> = input<number | undefined>(undefined);

  /** Expressions régulières transmises par le schéma de validation. */
  public readonly pattern: InputSignal<readonly RegExp[]> = input<readonly RegExp[]>([]);

  /** Événement émis lors de la perte de focus pour marquer le champ comme `touched`. */
  public readonly touch: OutputEmitterRef<void> = output<void>();

  /** Libellé affiché au-dessus du champ et lié via l'attribut `for`. */
  public readonly label: InputSignal<string> = input<string>('');

  /** Texte d'aide discret affiché sous le champ en l'absence d'erreur. */
  public readonly hint: InputSignal<string> = input<string>('');

  /** Message d'erreur manuel prioritaire sur les erreurs issues du formulaire. */
  public readonly error: InputSignal<string> = input<string>('');

  /** Identifiant HTML personnalisé pour l'élément natif du contrôle. */
  public readonly inputId: InputSignal<string> = input<string>('');

  /** Identifiant final appliqué au contrôle et à son `<label>`. */
  public readonly resolvedId: Signal<string> = computed<string>(
    (): string => this.inputId() || this.instanceId,
  );

  /** Identifiant du texte d'aide pour `aria-describedby`. */
  public readonly hintId: Signal<string> = computed<string>(
    (): string => `${this.resolvedId()}-hint`,
  );

  /** Identifiant du message d'erreur pour `aria-describedby`. */
  public readonly errorId: Signal<string> = computed<string>(
    (): string => `${this.resolvedId()}-error`,
  );

  /**
   * Message d'erreur final affiché sous le contrôle.
   *
   * Priorise `error()` manuel, puis la première erreur Signal Forms dès que le champ
   * est invalide et a été touché ou modifié.
   */
  public readonly resolvedError: Signal<string> = computed<string>((): string => {
    const manual: string = this.error().trim();
    if (manual.length > 0) {
      return manual;
    }
    if (!this.invalid() || (!this.touched() && !this.dirty())) {
      return '';
    }
    const first: ValidationError.WithOptionalFieldTree | undefined = this.errors()[0];
    if (!first) {
      return '';
    }
    return first.message ?? this.formatDefaultError(first.kind);
  });

  /** Indique si un message d'erreur actif doit être affiché. */
  public readonly hasError: Signal<boolean> = computed<boolean>(
    (): boolean => this.resolvedError().length > 0,
  );

  /** Valeur calculée de l'attribut `aria-describedby`. */
  public readonly describedBy: Signal<string | null> = computed<string | null>((): string | null => {
    if (this.hasError()) {
      return this.errorId();
    }
    return this.hint().trim().length > 0 ? this.hintId() : null;
  });

  /** Notifie le formulaire que le contrôle a été touché. */
  public markAsTouched(): void {
    this.touch.emit();
  }

  /** Place le focus clavier sur l'élément interactif du contrôle. */
  public abstract focus(options?: FocusOptions): void;

  /** Réinitialise le contrôle à son état initial. */
  public abstract reset(): void;

  protected formatDefaultError(kind: ValidationError['kind']): string {
    switch (kind) {
      case 'required':
        return 'Ce champ est obligatoire.';
      case 'email':
        return 'Veuillez saisir une adresse e-mail valide.';
      case 'min':
        return 'La valeur saisie est inférieure au minimum autorisé.';
      case 'max':
        return 'La valeur saisie dépasse le maximum autorisé.';
      case 'minLength':
        return 'Le texte saisi est trop court.';
      case 'maxLength':
        return 'Le texte saisi est trop long.';
      case 'pattern':
        return 'Le format saisi est invalide.';
      default:
        return 'La valeur saisie est invalide.';
    }
  }
}
