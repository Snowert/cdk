import { DOCUMENT } from '@angular/common';
import { Injectable, WritableSignal, inject, signal } from '@angular/core';
import { NgDocThemeService } from '@ng-doc/app/services/theme';

export type Theme = 'technique' | 'organique';
export type Mode = 'light' | 'dark';

/**
 * État global du thème et du mode CDK dans le portail NgDoc.
 *
 * Synchronise `data-cdk-theme` / `data-cdk-mode` sur `<html>` (sans écraser
 * l'attribut `data-theme` réservé à NgDoc) et pilote `NgDocThemeService`.
 */
@Injectable({ providedIn: 'root' })
export class ThemeStateService {
  private readonly document: Document = inject(DOCUMENT);
  private readonly ngDocTheme: NgDocThemeService = inject(NgDocThemeService);

  public readonly theme: WritableSignal<Theme> = signal<Theme>('technique');
  public readonly mode: WritableSignal<Mode> = signal<Mode>('light');

  public constructor() {
    this.apply();
  }

  public setTheme(theme: Theme): void {
    this.theme.set(theme);
    this.apply();
  }

  public setMode(mode: Mode): void {
    this.mode.set(mode);
    this.apply();
  }

  private apply(): void {
    const root: HTMLElement = this.document.documentElement;
    root.setAttribute('data-cdk-theme', this.theme());
    root.setAttribute('data-cdk-mode', this.mode());
    this.ngDocTheme.set(this.mode() === 'dark' ? 'dark' : undefined);
  }
}
