Cet aperçu utilise les vrais composants de `@cdk/core` (`cdk-button`, `cdk-badge`, `cdk-card`, `cdk-input`, `cdk-modal`, `cdk-slider`, `cdk-timepicker`) pilotés par `ThemeService`.

Basculez entre **Technique / Organique** et **Clair / Sombre / Auto** depuis la barre de navigation ou le panneau ci-dessous. Dans l'encart **Automatisme clair / sombre**, choisissez :

- **Manuel** : conserve le mode sélectionné (`Clair` ou `Sombre`).
- **Système / OS** : suit en temps réel le mode nocturne du système (`prefers-color-scheme: dark`, ex. Windows).
- **Horaire** : bascule automatiquement selon `darkStart` et `lightStart`, avec un **simulateur d'heure** (curseur + raccourcis `06:30`, `12:00`, `18:45`, `19:15`, `23:30`) pour tester la transition instantanément.

Pensez à ouvrir la modale : elle est rendue dans `.cdk-overlay-container` et hérite automatiquement de la combinaison active.

{{ NgDocActions.demo("PlaygroundDemoComponent", { container: false }) }}
