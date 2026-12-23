import {
  email as ngEmail,
  max as ngMax,
  maxDate as ngMaxDate,
  maxLength as ngMaxLength,
  min as ngMin,
  minDate as ngMinDate,
  minLength as ngMinLength,
  pattern as ngPattern,
  required as ngRequired,
  validate as ngValidate,
  validateAsync as ngValidateAsync,
  validateHttp as ngValidateHttp,
  validateStandardSchema as ngValidateStandardSchema,
  validateTree as ngValidateTree,
} from '@angular/forms/signals';

/**
 * Point d'entrée unique des validateurs Angular Signal Forms (`@angular/forms/signals`).
 *
 * Réexpose de façon transparente l'ensemble des validateurs standards afin de garder
 * une syntaxe homogène pour les validateurs personnalisés et permettre la surcharge
 * ciblée d'un validateur par défaut sans impacter les consommateurs.
 *
 * @example
 * ```ts
 * public readonly profileForm = form(this.model, (schema) => {
 *   Validators.required(schema.email);
 *   Validators.email(schema.email);
 *   Validators.minLength(schema.name, 2);
 * });
 * ```
 */
export class Validators {
  /** Validateur imposant une valeur non vide. */
  public static readonly required: typeof ngRequired = ngRequired;

  /** Validateur vérifiant le format d'adresse e-mail. */
  public static readonly email: typeof ngEmail = ngEmail;

  /** Validateur imposant une valeur numérique supérieure ou égale à `minValue`. */
  public static readonly min: typeof ngMin = ngMin;

  /** Validateur imposant une valeur numérique inférieure ou égale à `maxValue`. */
  public static readonly max: typeof ngMax = ngMax;

  /** Validateur imposant une date supérieure ou égale à `minDateValue`. */
  public static readonly minDate: typeof ngMinDate = ngMinDate;

  /** Validateur imposant une date inférieure ou égale à `maxDateValue`. */
  public static readonly maxDate: typeof ngMaxDate = ngMaxDate;

  /** Validateur imposant une longueur minimale. */
  public static readonly minLength: typeof ngMinLength = ngMinLength;

  /** Validateur imposant une longueur maximale. */
  public static readonly maxLength: typeof ngMaxLength = ngMaxLength;

  /** Validateur vérifiant la correspondance avec une expression régulière. */
  public static readonly pattern: typeof ngPattern = ngPattern;

  /** Validateur synchrone personnalisé sur un champ. */
  public static readonly validate: typeof ngValidate = ngValidate;

  /** Validateur asynchrone personnalisé sur un champ. */
  public static readonly validateAsync: typeof ngValidateAsync = ngValidateAsync;

  /** Validateur HTTP personnalisé sur un champ. */
  public static readonly validateHttp: typeof ngValidateHttp = ngValidateHttp;

  /** Validateur personnalisé portant sur un sous-arbre de champs. */
  public static readonly validateTree: typeof ngValidateTree = ngValidateTree;

  /** Validateur compatible Standard Schema (Zod, Valibot, etc.). */
  public static readonly validateStandardSchema: typeof ngValidateStandardSchema =
    ngValidateStandardSchema;
}
