/**
 * Option générique consommée par les contrôles de sélection (`cdk-select`, `cdk-radio`, `cdk-autocomplete`, `cdk-button-toggle`).
 */
export interface SelectOption<TValue = string> {
  /** Valeur associée à l'option. */
  readonly value: TValue;
  /** Libellé affiché à l'utilisateur. */
  readonly label: string;
  /** Description secondaire optionnelle. */
  readonly description?: string;
  /** Désactive la sélection de cette option. */
  readonly disabled?: boolean;
}
