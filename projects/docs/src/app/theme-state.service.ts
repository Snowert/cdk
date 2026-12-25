import { DOCUMENT } from '@angular/common';
import { Injectable, WritableSignal, inject, signal } from '@angular/core';
import { NgDocThemeService } from '@ng-doc/app/services/theme';

export type Theme = 'technique' | 'organique';
export type Mode = 'light' | 'dark';

const STORAGE_THEME_KEY: string = 'cdk-docs-theme';
const STORAGE_MODE_KEY: string = 'cdk-docs-mode';

function isTheme(value: string | null): value is Theme {
  return value === 'technique' || value === 'organique';
}

function isMode(value: string | null): value is Mode {
  return value === 'light' || value === 'dark';
}

/**
 * État global du thème et du mode CDK dans le portail NgDoc.
 *
 * Synchronise `data-cdk-theme` / `data-cdk-mode` sur `<html>` (sans écraser
 * l'attribut `data-theme` réservé à NgDoc), persiste les préférences dans `localStorage`
 * et respecte `prefers-color-scheme: dark` au premier chargement.
 */
@Injectable({ providedIn: 'root' })
export class ThemeStateService {
  private readonly document: Document = inject(DOCUMENT);
  private readonly ngDocTheme: NgDocThemeService = inject(NgDocThemeService);

  public readonly theme: WritableSignal<Theme> = signal<Theme>(this.readInitialTheme());
  public readonly mode: WritableSignal<Mode> = signal<Mode>(this.readInitialMode());

  public constructor() {
    this.apply();
  }

  public setTheme(theme: Theme): void {
    this.theme.set(theme);
    this.persist(STORAGE_THEME_KEY, theme);
    this.apply();
  }

  public setMode(mode: Mode): void {
    this.mode.set(mode);
    this.persist(STORAGE_MODE_KEY, mode);
    this.apply();
  }

  private readInitialTheme(): Theme {
    const stored: string | null = this.readStorage(STORAGE_THEME_KEY);
    return isTheme(stored) ? stored : 'technique';
  }

  private readInitialMode(): Mode {
    const stored: string | null = this.readStorage(STORAGE_MODE_KEY);
    if (isMode(stored)) {
      return stored;
    }
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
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

  private apply(): void {
    const root: HTMLElement = this.document.documentElement;
    root.setAttribute('data-cdk-theme', this.theme());
    root.setAttribute('data-cdk-mode', this.mode());
    this.ngDocTheme.set(this.mode() === 'dark' ? 'dark' : undefined);
  }
}
