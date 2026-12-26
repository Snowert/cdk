import { Injectable, Signal, WritableSignal, inject } from '@angular/core';
import { NgDocThemeService } from '@ng-doc/app/services/theme';
import {
  ThemeMode,
  ThemeModeStrategy,
  ThemeName,
  ThemeSchedule,
  ThemeService,
} from '../../../core/src/public-api';

export type Theme = ThemeName;
export type Mode = ThemeMode;

/**
 * Pont entre {@link ThemeService} de `@cdk/core` et le portail NgDoc.
 *
 * Configure les attributs `data-cdk-theme` / `data-cdk-mode` sur `<html>`
 * afin de ne pas écraser `data-theme` réservé à NgDoc, et synchronise
 * `NgDocThemeService` à chaque changement (manuel, système ou horaire).
 */
@Injectable({ providedIn: 'root' })
export class ThemeStateService {
  private readonly cdkTheme: ThemeService = inject(ThemeService);
  private readonly ngDocTheme: NgDocThemeService = inject(NgDocThemeService);

  public readonly theme: WritableSignal<ThemeName> = this.cdkTheme.theme;
  public readonly mode: Signal<ThemeMode> = this.cdkTheme.mode;
  public readonly strategy: WritableSignal<ThemeModeStrategy> = this.cdkTheme.strategy;
  public readonly schedule: WritableSignal<ThemeSchedule> = this.cdkTheme.schedule;
  public readonly systemPrefersDark: Signal<boolean> = this.cdkTheme.systemPrefersDark;
  public readonly currentMinutes: Signal<number> = this.cdkTheme.currentMinutes;
  public readonly currentTimeLabel: Signal<string> = this.cdkTheme.currentTimeLabel;
  public readonly isSimulatingTime: Signal<boolean> = this.cdkTheme.isSimulatingTime;

  public constructor() {
    this.cdkTheme.configureAttributes({
      themeAttr: 'data-cdk-theme',
      modeAttr: 'data-cdk-mode',
    });
    this.cdkTheme.registerOnApply((_theme: ThemeName, mode: ThemeMode): void => {
      this.ngDocTheme.set(mode === 'dark' ? 'dark' : undefined);
    });
  }

  public setTheme(theme: ThemeName): void {
    this.cdkTheme.setTheme(theme);
  }

  public setMode(mode: ThemeMode): void {
    this.cdkTheme.setMode(mode);
  }

  public setStrategy(strategy: ThemeModeStrategy): void {
    this.cdkTheme.setStrategy(strategy);
  }

  public enableSystemMode(): void {
    this.cdkTheme.enableSystemMode();
  }

  public enableScheduleMode(schedule?: Partial<ThemeSchedule>): void {
    this.cdkTheme.enableScheduleMode(schedule);
  }

  public setSchedule(schedule: Partial<ThemeSchedule>): void {
    this.cdkTheme.setSchedule(schedule);
  }

  public setSimulatedTime(timeOrMinutes: string | number): void {
    this.cdkTheme.setSimulatedTime(timeOrMinutes);
  }

  public clearSimulatedTime(): void {
    this.cdkTheme.clearSimulatedTime();
  }
}
