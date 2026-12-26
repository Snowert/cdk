**Un seul socle Angular 22 CDK**, décliné en **2 thèmes** (`technique` / `organique`) × **2 modes** (`light` / `dark`), documenté en direct avec **NgDoc** (démos natives, playgrounds interactifs, API TypeScript auto-générée) et assisté par une **suite de 3 serveurs MCP** (`cdk-docs`, `cdk-lint`, `cdk-audit`).

> **Astuce** Utilisez les sélecteurs **Technique / Organique** et **Clair / Sombre** en haut à droite de la barre de navigation pour basculer instantanément toutes les démos et modales CDK du portail.

## Accès rapide

| Section | Contenu |
| --- | --- |
| **Architecture** | Monorepo Angular 22 (`@angular/build:library`), pipeline AST TypeScript → `cdk-manifest.json` → MCP. |
| **Thèmes & Tokens** | Présentation du système de thèmes, **Exemples** fiches détaillées **Thème Technique** / **Thème Organique** (1 ligne par variable CSS). |
| **Arbre de décision** | Assistant interactif (inspiré de RxJS) pour choisir le bon composant, directive, service, pipe ou outil Signal Forms. |
| **Formulaires** | **19 composants** Signal Forms (`[formField]`) organisés en 6 familles : Champ (`form-field`), Date & Heure (`datepicker` `date`/`range`, `datetime-picker`, `duration-input`, `timepicker`), Numérique (`number-input`, `slider`), Sélection (`button-toggle`, `checkbox`, `radio`, `select` simple/`multiple`, `slide-toggle`), Spécialisés (`color-picker`, `file-input`) et Texte (`autocomplete`, `chip-input`, `input`, `otp-input`, `textarea`). |
| **CDK / Composants** | **25 composants** d'affichage (`card`, `figure`, `badge`, `chips`, `icon`, `progress-bar`, `progress-spinner`), navigation (`toolbar`, `sidenav`, `tabs`, `stepper`, `expansion-panel`, `divider`, `grid-list`), overlays (`modal`, `bottom-sheet`, `snackbar`, `menu`, `tooltip`) et données (`table`, `list`, `tree`, `paginator`, `sort-header`, `button`). |
| **CDK / Directives** | `cdkRipple` (effet d'onde tactile), `cdkTooltip` et `cdkMenuTriggerFor`. |
| **CDK / Services** | `OverlayService`, `BottomSheetService`, `SnackbarService` (`@angular/cdk/overlay`) et `ThemeService` (mode auto OS / horaire avec simulation). |
| **CDK / Pipes** | `cdkSafeHtml` (assainissement HTML) et les 13 pipes standards d'`@angular/common` réexportés depuis `@cdk/core`. |
| **Référence API** | Documentation TypeScript complète extraite automatiquement de `projects/core/src`. |

## Principes directeurs

1. **Zéro valeur en dur** : tous les styles consomment exclusivement les variables CSS `--cdk-*` de `projects/core/src/lib/styles/tokens.css`.
2. **Angular moderne** : composants `standalone`, `ChangeDetectionStrategy.OnPush`, API Signals (`input()`, `output()`, `computed()`, `linkedSignal()`).
3. **Accessibilité par défaut** : focus clavier `:focus-visible`, `aria-invalid` / `aria-describedby` sur les champs, `role="dialog"` + `cdkTrapFocus` + fermeture `Escape` sur les modales.
4. **100 % Node / Angular** : aucun runtime externe requis.
