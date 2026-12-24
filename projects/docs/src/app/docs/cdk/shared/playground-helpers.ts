const BASE_FORM_CONTROL_HIDDEN_INPUTS: readonly string[] = [
  'errors',
  'disabledReasons',
  'hidden',
  'pending',
  'touched',
  'dirty',
  'pattern',
  'inputId',
  'name',
];

/**
 * Retourne la liste des inputs internes Signal Forms à masquer dans l'inspecteur
 * des playgrounds NgDoc, complétée par d'éventuelles exclusions spécifiques.
 */
// lint:allow(prefer-readonly) -- NgDocPlaygroundOptions.hiddenInputs requiert string[]
export function formControlHiddenInputs(extra: readonly string[] = []): string[] {
  return [...BASE_FORM_CONTROL_HIDDEN_INPUTS, ...extra];
}
