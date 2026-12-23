**Un seul socle Angular 22 CDK**, décliné en **2 thèmes** (`technique` / `organique`) × **2 modes** (`light` / `dark`), documenté en direct avec **NgDoc** (démos natives, playgrounds interactifs, API TypeScript auto-générée) et assisté par une **suite de 3 serveurs MCP** (`cdk-docs`, `cdk-lint`, `cdk-audit`).

> **Astuce** : utilisez les sélecteurs **Technique / Organique** et **Clair / Sombre** en haut à droite de la barre de navigation pour basculer instantanément toutes les démos et modales CDK du portail.

## Accès rapide

| Section | Contenu |
| --- | --- |
| **Architecture** | Monorepo Angular 22 (`@angular/build:library`), pipeline AST TypeScript → `cdk-manifest.json` → MCP. |
| **Thèmes & Tokens** | Présentation du système de thèmes, **Exemples** fiches détaillées **Thème Technique** / **Thème Organique** (1 ligne par variable CSS). |
| **CDK / Composants** | `cdk-button`, `cdk-badge`, `cdk-card`, `cdk-input`, `cdk-modal` avec démos interactives et playgrounds. |
| **CDK / Services** | `OverlayService` basé sur `@angular/cdk/overlay`. |
| **CDK / Pipes** | `cdkSafeHtml` pour l'assainissement HTML sécurisé. |
| **Référence API** | Documentation TypeScript complète extraite automatiquement de `projects/core/src`. |

## Principes directeurs

1. **Zéro valeur en dur** : tous les styles consomment exclusivement les variables CSS `--cdk-*` de `projects/core/src/lib/styles/tokens.css`.
2. **Angular moderne** : composants `standalone`, `ChangeDetectionStrategy.OnPush`, API Signals (`input()`, `output()`, `computed()`, `linkedSignal()`).
3. **Accessibilité par défaut** : focus clavier `:focus-visible`, `aria-invalid` / `aria-describedby` sur les champs, `role="dialog"` + `cdkTrapFocus` + fermeture `Escape` sur les modales.
4. **100 % Node / Angular** : aucun runtime externe requis.
