import { DOCUMENT } from '@angular/common';
import {
  DestroyRef,
  Injectable,
  InjectionToken,
  Provider,
  Signal,
  WritableSignal,
  computed,
  inject,
  signal,
} from '@angular/core';

/** Thème visuel supporté par `@cdk/core`. */
export type ThemeName = 'technique' | 'organique';

/** Mode colorimétrique résolu. */
export type ThemeMode = 'light' | 'dark';

/** Stratégie de résolution automatique ou manuelle du mode clair/sombre. */
export type ThemeModeStrategy = 'manual' | 'system' | 'schedule';

/** Plage horaire pilotant le basculement automatique clair/sombre (`HH:mm`). */
export interface ThemeSchedule {
  /** Heure locale de passage en mode sombre (inclusive, ex. `19:00`). */
  readonly darkStart: string;
  /** Heure locale de passage en mode clair (inclusive, ex. `07:00`). */
  readonly lightStart: string;
}

/** Noms d'attributs HTML appliqués sur `<html>` (`document.documentElement`). */
export interface ThemeAttributeNames {
  /** Attribut portant le thème (`data-theme` par défaut). */
  readonly themeAttr: string;
  /** Attribut portant le mode (`data-mode` par défaut). */
  readonly modeAttr: string;
}

/** Configuration initiale optionnelle de {@link ThemeService}. */
export interface ThemeConfig {
  /** Attributs HTML appliqués sur `document.documentElement` dès l'initialisation. */
  readonly attributes?: Partial<ThemeAttributeNames>;
}

/** Token d'injection permettant de configurer {@link ThemeService} avant sa première application DOM. */
export const THEME_CONFIG: InjectionToken<ThemeConfig> = new InjectionToken<ThemeConfig>(
  'THEME_CONFIG',
);

/** Déclare la configuration initiale de {@link ThemeService} dans les `providers` Angular. */
export function provideThemeConfig(config: ThemeConfig): Provider {
  return { provide: THEME_CONFIG, useValue: config };
}

/** Fonction de rappel invoquée à chaque application du thème/mode. */
export type ThemeApplyListener = (theme: ThemeName, mode: ThemeMode) => void;

const DEFAULT_THEME: ThemeName = 'technique';
const DEFAULT_MODE: ThemeMode = 'light';
const DEFAULT_SCHEDULE: ThemeSchedule = {
  darkStart: '19:00',
  lightStart: '07:00',
};
const DEFAULT_ATTRIBUTES: ThemeAttributeNames = {
  themeAttr: 'data-theme',
  modeAttr: 'data-mode',
};
const STORAGE_THEME_KEY: string = 'cdk-theme';
const STORAGE_MODE_KEY: string = 'cdk-mode';
const STORAGE_STRATEGY_KEY: string = 'cdk-mode-strategy';
const STORAGE_DARK_START_KEY: string = 'cdk-mode-dark-start';
const STORAGE_LIGHT_START_KEY: string = 'cdk-mode-light-start';
const MINUTES_PER_DAY: number = 1440;
const CLOCK_POLL_INTERVAL_MS: number = 30000;
const DARK_MEDIA_QUERY: string = '(prefers-color-scheme: dark)';

function isThemeName(value: string | null): value is ThemeName {
  switch (value) {
    case 'technique':
    case 'organique':
      return true;
    default:
      return false;
  }
}

function isThemeMode(value: string | null): value is ThemeMode {
  switch (value) {
    case 'light':
    case 'dark':
      return true;
    default:
      return false;
  }
}

function isThemeModeStrategy(value: string | null): value is ThemeModeStrategy {
  switch (value) {
    case 'manual':
    case 'system':
    case 'schedule':
      return true;
    default:
      return false;
  }
}

function normalizeMinutes(raw: number): number {
  if (!Number.isFinite(raw)) {
    return 0;
  }
  const rounded: number = Math.floor(raw);
  const modded: number = rounded % MINUTES_PER_DAY;
  return modded < 0 ? modded + MINUTES_PER_DAY : modded;
}

function getNowMinutes(): number {
  const now: Date = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

/**
 * Convertit une heure au format `HH:mm` en minutes depuis minuit (`0` à `1439`).
 * Retourne `fallbackMinutes` si la chaîne est invalide.
 */
export function parseClockMinutes(time: string, fallbackMinutes: number): number {
  const match: RegExpMatchArray | null = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) {
    return normalizeMinutes(fallbackMinutes);
  }
  const hours: number = Number(match[1]);
  const minutes: number = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return normalizeMinutes(fallbackMinutes);
  }
  return hours * 60 + minutes;
}

/**
 * Formate un nombre de minutes depuis minuit (`0` à `1439`) en `HH:mm`.
 */
export function formatClockMinutes(totalMinutes: number): string {
  const normalized: number = normalizeMinutes(totalMinutes);
  const hours: string = String(Math.floor(normalized / 60)).padStart(2, '0');
  const minutes: string = String(normalized % 60).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Détermine le mode (`light` ou `dark`) pour une heure donnée (`minutesOfDay`)
 * et une plage horaire (`schedule`). Gère aussi bien les plages traversant minuit
 * (ex. `19:00 → 07:00`) que les plages intra-journée (ex. `08:00 → 18:00`).
 */
export function resolveScheduledMode(minutesOfDay: number, schedule: ThemeSchedule): ThemeMode {
  const current: number = normalizeMinutes(minutesOfDay);
  const darkStart: number = parseClockMinutes(schedule.darkStart, 19 * 60);
  const lightStart: number = parseClockMinutes(schedule.lightStart, 7 * 60);
  if (darkStart === lightStart) {
    return 'light';
  }
  if (darkStart > lightStart) {
    return current >= darkStart || current < lightStart ? 'dark' : 'light';
  }
  return current >= darkStart && current < lightStart ? 'dark' : 'light';
}

/**
 * Service singleton gérant le thème (`technique` / `organique`) et le mode clair/sombre
 * de `@cdk/core`, incluant la bascule automatique selon les préférences système
 * (`prefers-color-scheme: dark`) ou selon l'heure locale du client (avec simulation manuelle).
 *
 * @example
 * ```ts
 * private readonly themeService: ThemeService = inject(ThemeService);
 *
 * this.themeService.enableSystemMode();
 * // Ou selon l'heure locale :
 * this.themeService.enableScheduleMode({ darkStart: '19:30', lightStart: '07:00' });
 * // Simulation pour tester :
 * this.themeService.setSimulatedTime('22:15');
 * ```
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document: Document = inject(DOCUMENT);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly config: ThemeConfig | null = inject(THEME_CONFIG, { optional: true });
  private readonly attributes: WritableSignal<ThemeAttributeNames> = signal<ThemeAttributeNames>({
    themeAttr: this.config?.attributes?.themeAttr ?? DEFAULT_ATTRIBUTES.themeAttr,
    modeAttr: this.config?.attributes?.modeAttr ?? DEFAULT_ATTRIBUTES.modeAttr,
  });
  private readonly listeners: WritableSignal<readonly ThemeApplyListener[]> = signal<
    readonly ThemeApplyListener[]
  >([]);
  private readonly liveClockMinutes: WritableSignal<number> = signal<number>(getNowMinutes());
  private readonly clockTimerId: WritableSignal<ReturnType<typeof setInterval> | null> = signal<
    ReturnType<typeof setInterval> | null
  >(null);
  private readonly mediaQueryList: WritableSignal<MediaQueryList | null> =
    signal<MediaQueryList | null>(null);
  private readonly mediaListener: (event: MediaQueryListEvent) => void = (
    event: MediaQueryListEvent,
  ): void => {
    this.systemDarkState.set(event.matches);
    this.applyToDocument();
  };
  private readonly systemDarkState: WritableSignal<boolean> = signal<boolean>(
    this.readSystemPrefersDark(),
  );

  /** Thème visuel actif (`technique` ou `organique`). */
  public readonly theme: WritableSignal<ThemeName> = signal<ThemeName>(this.readInitialTheme());

  /** Stratégie active de sélection du mode (`manual`, `system` ou `schedule`). */
  public readonly strategy: WritableSignal<ThemeModeStrategy> = signal<ThemeModeStrategy>(
    this.readInitialStrategy(),
  );

  /** Mode sélectionné manuellement lorsque `strategy()` vaut `manual`. */
  public readonly manualMode: WritableSignal<ThemeMode> = signal<ThemeMode>(
    this.readInitialManualMode(),
  );

  /** Plage horaire utilisée lorsque `strategy()` vaut `schedule`. */
  public readonly schedule: WritableSignal<ThemeSchedule> = signal<ThemeSchedule>(
    this.readInitialSchedule(),
  );

  /** Heure simulée en minutes depuis minuit (`null` = horloge réelle du client). */
  public readonly simulatedMinutes: WritableSignal<number | null> = signal<number | null>(null);

  /** Indique si le système d'exploitation (ex. Windows) est en mode sombre. */
  public readonly systemPrefersDark: Signal<boolean> = this.systemDarkState.asReadonly();

  /** Indique si une heure manuelle simulée remplace l'horloge du client. */
  public readonly isSimulatingTime: Signal<boolean> = computed<boolean>(
    (): boolean => this.simulatedMinutes() !== null,
  );

  /** Heure effective en minutes depuis minuit (simulée si définie, sinon réelle). */
  public readonly currentMinutes: Signal<number> = computed<number>(
    (): number => this.simulatedMinutes() ?? this.liveClockMinutes(),
  );

  /** Heure effective formatée en `HH:mm`. */
  public readonly currentTimeLabel: Signal<string> = computed<string>((): string =>
    formatClockMinutes(this.currentMinutes()),
  );

  /** Mode colorimétrique final résolu à partir de la stratégie active. */
  public readonly mode: Signal<ThemeMode> = computed<ThemeMode>((): ThemeMode => {
    switch (this.strategy()) {
      case 'system':
        return this.systemDarkState() ? 'dark' : 'light';
      case 'schedule':
        return resolveScheduledMode(this.currentMinutes(), this.schedule());
      case 'manual':
      default:
        return this.manualMode();
    }
  });

  public constructor() {
    this.attachSystemListener();
    this.syncClockTimer();
    this.applyToDocument();
    this.destroyRef.onDestroy((): void => {
      this.stopClockTimer();
      this.detachSystemListener();
    });
  }

  /** Personnalise les attributs HTML écrits sur `document.documentElement` et nettoie les anciens attributs. */
  public configureAttributes(attrs: Partial<ThemeAttributeNames>): void {
    const prev: ThemeAttributeNames = this.attributes();
    const next: ThemeAttributeNames = {
      themeAttr: attrs.themeAttr ?? prev.themeAttr,
      modeAttr: attrs.modeAttr ?? prev.modeAttr,
    };
    const root: HTMLElement = this.document.documentElement;
    if (prev.themeAttr !== next.themeAttr) {
      root.removeAttribute(prev.themeAttr);
    }
    if (prev.modeAttr !== next.modeAttr) {
      root.removeAttribute(prev.modeAttr);
    }
    this.attributes.set(next);
    this.applyToDocument();
  }

  /** Enregistre un écouteur invoqué à chaque application du thème/mode. Retourne la fonction de désinscription. */
  public registerOnApply(listener: ThemeApplyListener): () => void {
    this.listeners.update((list: readonly ThemeApplyListener[]): readonly ThemeApplyListener[] => [
      ...list,
      listener,
    ]);
    listener(this.theme(), this.mode());
    return (): void => {
      this.listeners.update((list: readonly ThemeApplyListener[]): readonly ThemeApplyListener[] =>
        list.filter((item: ThemeApplyListener): boolean => item !== listener),
      );
    };
  }

  /** Change le thème visuel (`technique` ou `organique`). */
  public setTheme(theme: ThemeName): void {
    this.theme.set(theme);
    this.persist(STORAGE_THEME_KEY, theme);
    this.applyToDocument();
  }

  /** Force un mode colorimétrique manuel (`light` ou `dark`). */
  public setMode(mode: ThemeMode): void {
    this.manualMode.set(mode);
    this.strategy.set('manual');
    this.persist(STORAGE_MODE_KEY, mode);
    this.persist(STORAGE_STRATEGY_KEY, 'manual');
    this.syncClockTimer();
    this.applyToDocument();
  }

  /** Bascule entre `light` et `dark` en mode manuel. */
  public toggleMode(): void {
    this.setMode(this.mode() === 'dark' ? 'light' : 'dark');
  }

  /** Change la stratégie de résolution du mode (`manual`, `system` ou `schedule`). */
  public setStrategy(strategy: ThemeModeStrategy): void {
    this.strategy.set(strategy);
    this.persist(STORAGE_STRATEGY_KEY, strategy);
    if (strategy === 'schedule') {
      this.liveClockMinutes.set(getNowMinutes());
    }
    this.syncClockTimer();
    this.applyToDocument();
  }

  /** Active le suivi automatique des préférences du système d'exploitation (mode nocturne OS). */
  public enableSystemMode(): void {
    this.systemDarkState.set(this.readSystemPrefersDark());
    this.setStrategy('system');
  }

  /** Active le suivi automatique selon l'heure locale du client avec plage optionnelle. */
  public enableScheduleMode(schedule?: Partial<ThemeSchedule>): void {
    if (schedule) {
      this.updateScheduleValues(schedule);
    }
    this.setStrategy('schedule');
  }

  /** Met à jour la plage horaire (`darkStart` / `lightStart`) sans changer de stratégie. */
  public setSchedule(schedule: Partial<ThemeSchedule>): void {
    this.updateScheduleValues(schedule);
    this.applyToDocument();
  }

  /** Simule une heure précise (`'21:30'` ou minutes depuis minuit) pour tester la bascule horaire. */
  public setSimulatedTime(timeOrMinutes: string | number): void {
    const minutes: number =
      typeof timeOrMinutes === 'number'
        ? normalizeMinutes(timeOrMinutes)
        : parseClockMinutes(timeOrMinutes, this.currentMinutes());
    this.simulatedMinutes.set(minutes);
    this.applyToDocument();
  }

  /** Désactive la simulation et revient à l'heure réelle du client. */
  public clearSimulatedTime(): void {
    this.simulatedMinutes.set(null);
    this.liveClockMinutes.set(getNowMinutes());
    this.applyToDocument();
  }

  /** Synchronise immédiatement l'horloge interne sur l'heure courante du client. */
  public syncLiveClock(): void {
    this.liveClockMinutes.set(getNowMinutes());
    this.applyToDocument();
  }

  /** Applique le thème et le mode résolus sur `document.documentElement` et notifie les écouteurs. */
  public applyToDocument(): void {
    const attrs: ThemeAttributeNames = this.attributes();
    const root: HTMLElement = this.document.documentElement;
    const activeTheme: ThemeName = this.theme();
    const activeMode: ThemeMode = this.mode();
    root.setAttribute(attrs.themeAttr, activeTheme);
    root.setAttribute(attrs.modeAttr, activeMode);
    for (const listener of this.listeners()) {
      listener(activeTheme, activeMode);
    }
  }

  private updateScheduleValues(patch: Partial<ThemeSchedule>): void {
    const current: ThemeSchedule = this.schedule();
    const nextDark: string =
      patch.darkStart !== undefined
        ? formatClockMinutes(
            parseClockMinutes(patch.darkStart, parseClockMinutes(current.darkStart, 19 * 60)),
          )
        : current.darkStart;
    const nextLight: string =
      patch.lightStart !== undefined
        ? formatClockMinutes(
            parseClockMinutes(patch.lightStart, parseClockMinutes(current.lightStart, 7 * 60)),
          )
        : current.lightStart;
    const next: ThemeSchedule = { darkStart: nextDark, lightStart: nextLight };
    this.schedule.set(next);
    this.persist(STORAGE_DARK_START_KEY, next.darkStart);
    this.persist(STORAGE_LIGHT_START_KEY, next.lightStart);
  }

  private attachSystemListener(): void {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mql: MediaQueryList = window.matchMedia(DARK_MEDIA_QUERY);
    this.mediaQueryList.set(mql);
    this.systemDarkState.set(mql.matches);
    mql.addEventListener('change', this.mediaListener);
  }

  private detachSystemListener(): void {
    const mql: MediaQueryList | null = this.mediaQueryList();
    if (mql) {
      mql.removeEventListener('change', this.mediaListener);
      this.mediaQueryList.set(null);
    }
  }

  private syncClockTimer(): void {
    if (this.strategy() === 'schedule' && typeof window !== 'undefined') {
      if (this.clockTimerId() === null) {
        const id: ReturnType<typeof setInterval> = setInterval((): void => {
          this.syncLiveClock();
        }, CLOCK_POLL_INTERVAL_MS);
        this.clockTimerId.set(id);
      }
      return;
    }
    this.stopClockTimer();
  }

  private stopClockTimer(): void {
    const id: ReturnType<typeof setInterval> | null = this.clockTimerId();
    if (id !== null) {
      clearInterval(id);
      this.clockTimerId.set(null);
    }
  }

  private readSystemPrefersDark(): boolean {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia(DARK_MEDIA_QUERY).matches;
  }

  private readInitialTheme(): ThemeName {
    const stored: string | null = this.readStorage(STORAGE_THEME_KEY);
    return isThemeName(stored) ? stored : DEFAULT_THEME;
  }

  private readInitialStrategy(): ThemeModeStrategy {
    const stored: string | null = this.readStorage(STORAGE_STRATEGY_KEY);
    if (isThemeModeStrategy(stored)) {
      return stored;
    }
    return 'system';
  }

  private readInitialManualMode(): ThemeMode {
    const stored: string | null = this.readStorage(STORAGE_MODE_KEY);
    if (isThemeMode(stored)) {
      return stored;
    }
    return this.readSystemPrefersDark() ? 'dark' : DEFAULT_MODE;
  }

  private readInitialSchedule(): ThemeSchedule {
    const darkRaw: string | null = this.readStorage(STORAGE_DARK_START_KEY);
    const lightRaw: string | null = this.readStorage(STORAGE_LIGHT_START_KEY);
    return {
      darkStart:
        darkRaw !== null
          ? formatClockMinutes(parseClockMinutes(darkRaw, 19 * 60))
          : DEFAULT_SCHEDULE.darkStart,
      lightStart:
        lightRaw !== null
          ? formatClockMinutes(parseClockMinutes(lightRaw, 7 * 60))
          : DEFAULT_SCHEDULE.lightStart,
    };
  }

  private readStorage(key: string): string | null {
    if (typeof window === 'undefined') {
      return null;
    }
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private persist(key: string, value: string): void {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage errors (private mode, quota).
    }
  }
}
