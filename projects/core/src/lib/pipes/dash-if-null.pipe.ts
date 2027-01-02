import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe utilitaire qui affiche un tiret (ou une valeur de repli personnalisée)
 * uniquement lorsque la valeur est strictement `null` ou `undefined`.
 *
 * Les autres valeurs falsy (`0`, `false`, `''`) sont retournées telles quelles.
 *
 * @example
 * ```html
 * <span>{{ subjectCn() | dashIfNull }}</span>
 * <span>{{ count() | dashIfNull:'N/A' }}</span>
 * ```
 */
@Pipe({
  name: 'dashIfNull',
  standalone: true,
  pure: true,
})
export class DashIfNullPipe implements PipeTransform {
  /**
   * Remplace strictement `null` et `undefined` par `fallback` (`'—'` par défaut).
   *
   * @param value Valeur source à afficher.
   * @param fallback Chaîne affichée lorsque `value` vaut `null` ou `undefined`.
   * @returns La valeur d'origine, ou `fallback` si elle est strictement nulle ou indéfinie.
   */
  public transform<T>(value: T | null | undefined, fallback: string = '—'): T | string {
    if (value === null || value === undefined) {
      return fallback;
    }
    return value;
  }
}
