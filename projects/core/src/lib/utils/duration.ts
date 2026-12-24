/**
 * Unité de segment supportée par les utilitaires et `<cdk-duration-input>`.
 */
export type DurationUnit = 'd' | 'h' | 'm' | 's';

/**
 * Décomposition structurée d'une durée en jours, heures, minutes et secondes.
 */
export interface DurationParts {
  /** Nombre de jours. */
  readonly d: number;
  /** Nombre d'heures. */
  readonly h: number;
  /** Nombre de minutes. */
  readonly m: number;
  /** Nombre de secondes. */
  readonly s: number;
}

/** Ordre décroissant canonique des unités de durée. */
export const DURATION_UNITS_ORDER: readonly DurationUnit[] = ['d', 'h', 'm', 's'];

/**
 * Convertit une unité de durée en nombre de secondes équivalent.
 */
export function durationUnitToSeconds(unit: DurationUnit): number {
  switch (unit) {
    case 'd':
      return 86400;
    case 'h':
      return 3600;
    case 'm':
      return 60;
    case 's':
    default:
      return 1;
  }
}

/**
 * Retourne la tranche continue de segments comprise entre `maxUnit` (haut) et `minUnit` (bas).
 * Si les bornes sont inversées, elles sont automatiquement réordonnées.
 *
 * @example
 * ```ts
 * resolveDurationUnits('h', 'h'); // ['h']
 * resolveDurationUnits('m', 's'); // ['m', 's']
 * resolveDurationUnits('d', 'm'); // ['d', 'h', 'm']
 * ```
 */
export function resolveDurationUnits(
  maxUnit: DurationUnit,
  minUnit: DurationUnit,
): readonly DurationUnit[] {
  const idxA: number = DURATION_UNITS_ORDER.indexOf(maxUnit);
  const idxB: number = DURATION_UNITS_ORDER.indexOf(minUnit);
  const start: number = Math.min(idxA, idxB);
  const end: number = Math.max(idxA, idxB);
  return DURATION_UNITS_ORDER.slice(start, end + 1);
}

/**
 * Décompose un total de secondes selon la plage de segments `[maxUnit .. minUnit]`.
 *
 * Le segment le plus haut (`maxUnit`) absorbe le reste supérieur
 * (ex. `5400s` avec `('m', 's')` → `{ d: 0, h: 0, m: 90, s: 0 }`).
 */
export function secondsToDurationParts(
  totalSeconds: number,
  maxUnit: DurationUnit,
  minUnit: DurationUnit,
): DurationParts {
  const safeTotal: number = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  const active: readonly DurationUnit[] = resolveDurationUnits(maxUnit, minUnit);

  const initial: { readonly remaining: number; readonly parts: DurationParts } = {
    remaining: safeTotal,
    parts: { d: 0, h: 0, m: 0, s: 0 },
  };

  const result: { readonly remaining: number; readonly parts: DurationParts } = active.reduce(
    (
      acc: { readonly remaining: number; readonly parts: DurationParts },
      unit: DurationUnit,
    ): { readonly remaining: number; readonly parts: DurationParts } => {
      const unitSec: number = durationUnitToSeconds(unit);
      const value: number = Math.floor(acc.remaining / unitSec);
      const remaining: number = acc.remaining - value * unitSec;
      switch (unit) {
        case 'd':
          return { remaining, parts: { ...acc.parts, d: value } };
        case 'h':
          return { remaining, parts: { ...acc.parts, h: value } };
        case 'm':
          return { remaining, parts: { ...acc.parts, m: value } };
        case 's':
        default:
          return { remaining, parts: { ...acc.parts, s: value } };
      }
    },
    initial,
  );

  return result.parts;
}

/**
 * Recompose un total en secondes à partir d'un objet `DurationParts` et des unités actives.
 */
export function durationPartsToSeconds(
  parts: DurationParts,
  activeUnits: readonly DurationUnit[],
): number {
  return activeUnits.reduce((sum: number, unit: DurationUnit): number => {
    const unitSec: number = durationUnitToSeconds(unit);
    switch (unit) {
      case 'd':
        return sum + Math.max(0, Math.floor(parts.d)) * unitSec;
      case 'h':
        return sum + Math.max(0, Math.floor(parts.h)) * unitSec;
      case 'm':
        return sum + Math.max(0, Math.floor(parts.m)) * unitSec;
      case 's':
      default:
        return sum + Math.max(0, Math.floor(parts.s)) * unitSec;
    }
  }, 0);
}

/**
 * Formate un nombre de secondes en durée ISO 8601 (ex. `5400` → `'PT1H30M'`).
 */
export function formatIsoDuration(totalSeconds: number): string {
  const parts: DurationParts = secondsToDurationParts(totalSeconds, 'd', 's');
  const dayPart: string = parts.d > 0 ? `${parts.d}D` : '';
  const timeChunks: readonly string[] = [
    ...(parts.h > 0 ? [`${parts.h}H`] : []),
    ...(parts.m > 0 ? [`${parts.m}M`] : []),
    ...(parts.s > 0 ? [`${parts.s}S`] : []),
  ];
  if (dayPart.length === 0 && timeChunks.length === 0) {
    return 'PT0S';
  }
  return `P${dayPart}${timeChunks.length > 0 ? `T${timeChunks.join('')}` : ''}`;
}

/**
 * Parse une durée ISO 8601 simple (`P<n>DT<n>H<n>M<n>S`) en secondes, ou retourne `null`.
 */
export function parseIsoDuration(iso: string): number | null {
  const trimmed: string = iso.trim().toUpperCase();
  const match: RegExpMatchArray | null = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(
    trimmed,
  );
  if (!match || trimmed === 'P' || trimmed === 'PT') {
    return null;
  }
  const days: number = Number(match[1] ?? 0);
  const hours: number = Number(match[2] ?? 0);
  const minutes: number = Number(match[3] ?? 0);
  const seconds: number = Number(match[4] ?? 0);
  return days * 86400 + hours * 3600 + minutes * 60 + seconds;
}
