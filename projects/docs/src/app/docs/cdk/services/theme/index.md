Service singleton orchestrant le thème (`technique` / `organique`) et le mode clair/sombre de `@cdk/core` avec trois stratégies : **manuel** (`manual`), **système / OS** (`system` via `prefers-color-scheme: dark`, réactif aux changements Windows/macOS/Linux en direct) et **horaire** (`schedule` selon l'heure locale du client).

Il expose également des méthodes de simulation temporelle (`setSimulatedTime`, `clearSimulatedTime`) pour tester les transitions jour/nuit sans modifier l'horloge système.

## Simulateur en direct

{{ NgDocActions.demo("ThemeServiceDemoComponent") }}

## Utilisation

```ts
import { Component, inject } from '@angular/core';
import { ThemeService } from '@cdk/core';

@Component({ standalone: true, template: '' })
export class ExempleComponent {
  public readonly themeService: ThemeService = inject(ThemeService);

  public activateSystem(): void {
    this.themeService.enableSystemMode();
  }

  public activateSchedule(): void {
    this.themeService.enableScheduleMode({
      darkStart: '19:30',
      lightStart: '07:00',
    });
  }

  public testNight(): void {
    this.themeService.setSimulatedTime('22:15');
  }
}
```

## Méthodes principales

| Méthode | Rôle |
| --- | --- |
| `setTheme(theme)` | Change le thème (`technique` ou `organique`). |
| `setMode(mode)` / `toggleMode()` | Passe en stratégie `manual` et fixe `light` ou `dark`. |
| `enableSystemMode()` | Suit en direct `prefers-color-scheme: dark` (mode nocturne OS). |
| `enableScheduleMode(schedule?)` | Bascule automatiquement selon l'heure locale (`darkStart` / `lightStart`). |
| `setSchedule(schedule)` | Met à jour les horaires de transition sans changer de stratégie. |
| `setSimulatedTime(value)` | Simule une heure (`'21:30'` ou minutes depuis minuit). |
| `clearSimulatedTime()` | Revient à l'heure réelle du client. |
| `configureAttributes(attrs)` | Personnalise les attributs appliqués sur `<html>` (`data-theme`/`data-mode` par défaut) et nettoie les anciens attributs. |
| `provideThemeConfig(config)` | Fournit la configuration initiale (`attributes`, etc.) via `THEME_CONFIG` avant le premier rendu DOM. |
| `registerOnApply(listener)` | Branche un effet externe (ex. thème NgDoc) à chaque changement. |
