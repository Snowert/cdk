const DIGIT_REGEX: RegExp = /\d/;
const LETTER_REGEX: RegExp = /[A-Za-zÀ-ÖØ-öø-ÿ]/;
const ALNUM_REGEX: RegExp = /[A-Za-z0-9]/;

interface MaskCursor {
  readonly rawIdx: number;
  readonly chars: readonly string[];
  readonly done: boolean;
}

function isMaskToken(ch: string): boolean {
  return ch === '0' || ch === 'A' || ch === 'U' || ch === '*';
}

function matchMaskToken(ch: string, token: string): string | null {
  switch (token) {
    case '0':
      return DIGIT_REGEX.test(ch) ? ch : null;
    case 'A':
      return LETTER_REGEX.test(ch) ? ch : null;
    case 'U':
      return LETTER_REGEX.test(ch) ? ch.toUpperCase() : null;
    case '*':
      return ALNUM_REGEX.test(ch) ? ch : null;
    default:
      return null;
  }
}

function findNextMatch(
  raw: string,
  startIdx: number,
  token: string,
): { readonly matched: string; readonly nextIdx: number } | null {
  if (startIdx >= raw.length) {
    return null;
  }
  const candidate: string | null = matchMaskToken(raw[startIdx], token);
  if (candidate !== null) {
    return { matched: candidate, nextIdx: startIdx + 1 };
  }
  return findNextMatch(raw, startIdx + 1, token);
}

/**
 * Applique un masque de saisie simple sur une chaîne brute.
 *
 * Jetons reconnus :
 * - `0` : chiffre (`0-9`)
 * - `A` : lettre (avec accents latins)
 * - `U` : lettre convertie en majuscule
 * - `*` : caractère alphanumérique ASCII
 *
 * Tout autre caractère du masque est traité comme séparateur littéral inséré automatiquement.
 *
 * @example
 * ```ts
 * applyInputMask('0612345678', '00 00 00 00 00'); // '06 12 34 56 78'
 * applyInputMask('ab123cd', 'UU-000-UU');       // 'AB-123-CD'
 * ```
 */
export function applyInputMask(raw: string, mask: string): string {
  if (mask.length === 0 || raw.length === 0) {
    return raw;
  }
  const finalState: MaskCursor = Array.from(mask).reduce<MaskCursor>(
    (state: MaskCursor, token: string): MaskCursor => {
      if (state.done || state.rawIdx >= raw.length) {
        return { ...state, done: true };
      }
      if (isMaskToken(token)) {
        const hit: { readonly matched: string; readonly nextIdx: number } | null = findNextMatch(
          raw,
          state.rawIdx,
          token,
        );
        if (!hit) {
          return { ...state, done: true };
        }
        return {
          rawIdx: hit.nextIdx,
          chars: [...state.chars, hit.matched],
          done: false,
        };
      }
      const nextRawIdx: number = raw[state.rawIdx] === token ? state.rawIdx + 1 : state.rawIdx;
      return {
        rawIdx: nextRawIdx,
        chars: [...state.chars, token],
        done: false,
      };
    },
    { rawIdx: 0, chars: [], done: false },
  );
  return finalState.chars.join('');
}
