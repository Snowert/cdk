const LIGATURE_MAP: readonly (readonly [RegExp, string])[] = [
  [/œ/g, 'oe'],
  [/Œ/g, 'oe'],
  [/æ/g, 'ae'],
  [/Æ/g, 'ae'],
  [/ß/g, 'ss'],
];

/**
 * Normalise une chaîne pour la recherche insensible à la casse, aux diacritiques
 * (accents, cédilles, trémas) et aux ligatures courantes (`œ` → `oe`, `æ` → `ae`, `ß` → `ss`).
 *
 * @example
 * ```ts
 * normalizeSearchText('Marée haute'); // 'maree haute'
 * normalizeSearchText('Cœur d’été');  // 'coeur d’ete'
 * ```
 */
export function normalizeSearchText(value: string): string {
  const replaced: string = LIGATURE_MAP.reduce(
    (acc: string, pair: readonly [RegExp, string]): string => acc.replace(pair[0], pair[1]),
    value,
  );
  return replaced
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Vérifie que tous les mots-clés de `query` apparaissent dans `haystack`
 * après normalisation diacritique et insensible à la casse.
 *
 * @example
 * ```ts
 * matchesSearchText('Grande marée', 'maree'); // true
 * matchesSearchText('Hôtel de Ville', 'hotel ville'); // true
 * ```
 */
export function matchesSearchText(haystack: string, query: string): boolean {
  const normalizedQuery: string = normalizeSearchText(query);
  if (normalizedQuery.length === 0) {
    return true;
  }
  const normalizedHaystack: string = normalizeSearchText(haystack);
  const terms: readonly string[] = normalizedQuery
    .split(/\s+/)
    .filter((term: string): boolean => term.length > 0);
  return terms.every((term: string): boolean => normalizedHaystack.includes(term));
}
