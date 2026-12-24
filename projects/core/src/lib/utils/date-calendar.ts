/**
 * Cellule représentant un jour dans une grille mensuelle de calendrier.
 */
export interface CalendarDayCell {
  /** Date complète au format ISO `YYYY-MM-DD`. */
  readonly iso: string;
  /** Numéro du jour dans le mois (`1` à `31`). */
  readonly day: number;
  /** Indique si le jour appartient au mois affiché. */
  readonly inCurrentMonth: boolean;
  /** Indique si le jour est désactivé par `minDate`/`maxDate`. */
  readonly disabled: boolean;
}

/** Libellés courts des jours de la semaine (lundi à dimanche). */
export const WEEKDAY_LABELS: readonly string[] = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** Libellés français des mois de l'année. */
export const MONTH_LABELS: readonly string[] = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];

/** Formate un objet `Date` au format ISO local `YYYY-MM-DD`. */
export function formatIsoDate(date: Date): string {
  const year: string = String(date.getFullYear());
  const month: string = String(date.getMonth() + 1).padStart(2, '0');
  const day: string = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Formate un objet `Date` au format heure locale `HH:mm`. */
export function formatTimeHm(date: Date): string {
  const hours: string = String(date.getHours()).padStart(2, '0');
  const minutes: string = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/** Parse une date ISO `YYYY-MM-DD` stricte ou retourne `null`. */
export function parseIsoDate(raw: string): Date | null {
  const match: RegExpMatchArray | null = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!match) {
    return null;
  }
  const year: number = Number(match[1]);
  const month: number = Number(match[2]) - 1;
  const day: number = Number(match[3]);
  const date: Date = new Date(year, month, day);
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
    return null;
  }
  return date;
}

/** Génère la grille de 42 cellules (6 semaines × 7 jours) pour un mois donné. */
export function buildCalendarGrid(
  year: number,
  month: number,
  minIso: string,
  maxIso: string,
): readonly CalendarDayCell[] {
  const firstOfMonth: Date = new Date(year, month, 1);
  const startOffset: number = (firstOfMonth.getDay() + 6) % 7;
  const trimmedMin: string = minIso.trim();
  const trimmedMax: string = maxIso.trim();
  return Array.from({ length: 42 }, (_unused: unknown, index: number): CalendarDayCell => {
    const current: Date = new Date(year, month, index - startOffset + 1);
    const iso: string = formatIsoDate(current);
    const beforeMin: boolean = trimmedMin.length > 0 && iso < trimmedMin;
    const afterMax: boolean = trimmedMax.length > 0 && iso > trimmedMax;
    return {
      iso,
      day: current.getDate(),
      inCurrentMonth: current.getMonth() === month,
      disabled: beforeMin || afterMax,
    };
  });
}

/** Génère la liste des créneaux `HH:mm` sur 24h selon un pas en minutes (`5` à `60`). */
export function buildTimeSlots(stepMinutes: number): readonly string[] {
  const step: number = Math.max(5, Math.min(60, Math.floor(stepMinutes)));
  const count: number = Math.floor((24 * 60) / step);
  return Array.from({ length: count }, (_unused: unknown, idx: number): string => {
    const totalMinutes: number = idx * step;
    const hours: string = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
    const minutes: string = String(totalMinutes % 60).padStart(2, '0');
    return `${hours}:${minutes}`;
  });
}
