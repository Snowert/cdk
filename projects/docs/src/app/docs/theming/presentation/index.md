Les composants de `@cdk/core` partagent une seule implémentation Angular et changent d'apparence uniquement par variables CSS (`--cdk-*`). Deux attributs HTML indépendants pilotent les quatre variantes à l'exécution :

- `data-theme="technique"` ou `data-theme="organique"` pour l'identité visuelle (typographie, rayons, densité, palette).
- `data-mode="light"` ou `data-mode="dark"` pour la polarité lumineuse.

L'ensemble des 55 tokens est centralisé dans `projects/core/src/lib/styles/tokens.css`, découpé en blocs `@tokens:*` / `@end-tokens`.

## Cascade en trois couches

```mermaid
flowchart TD
  p["Primitifs (:root)\n14 variables : grille 4px, transitions, graisses, z-index"]
  tl["technique : light\nIBM Plex Sans, 34px, ardoise, #2563eb"]
  ol["organique : light\nDM Sans, 44px, pierre chaude, #0f766e"]
  td["technique : dark\n29 surcharges : surfaces sombres, surfaces inversées, badges translucides"]
  od["organique : dark\n29 surcharges : surfaces sombres, surfaces inversées, badges translucides"]
  lib["Composants @cdk/core"]
  ngdoc["Portail NgDoc (--ng-doc-* -> var(--cdk-*))"]

  p --> tl
  p --> ol
  tl --> td
  ol --> od
  td --> lib
  od --> lib
  td --> ngdoc
  od --> ngdoc
```

En mode sombre, seules les 29 variables liées à la luminosité sont redéfinies. Les polices, les tailles, les rayons, les espacements et la hauteur des contrôles restent stables au sein d'un même thème.

## Primitifs communs (`:root`)

Ces 14 tokens sont identiques dans les deux thèmes et les deux modes :

| Token | Valeur | Rôle |
| --- | --- | --- |
| `--cdk-space-1` | `4px` | Micro-espacement |
| `--cdk-space-2` | `8px` | Espacement compact |
| `--cdk-space-3` | `12px` | Espacement intermédiaire |
| `--cdk-space-4` | `16px` | Espacement standard |
| `--cdk-space-6` | `24px` | Séparation de section |
| `--cdk-space-8` | `32px` | Grande respiration |
| `--cdk-transition-fast` | `150ms cubic-bezier(0.4, 0, 0.2, 1)` | Transitions d'état et de survol |
| `--cdk-font-weight-regular` | `400` | Texte courant |
| `--cdk-font-weight-medium` | `500` | Libellés et boutons |
| `--cdk-font-weight-semibold` | `600` | Titres de cartes et badges |
| `--cdk-font-weight-bold` | `700` | Titres forts |
| `--cdk-line-height-base` | `1.5` | Interligne par défaut |
| `--cdk-border-width` | `1px` | Épaisseur des bordures |
| `--cdk-z-overlay` | `1000` | Plan d'empilement des overlays |

## Intégration dans une application

Importez `tokens.css` une seule fois dans la feuille de styles globale, puis placez les attributs sur `<html>` (ou sur un conteneur isolé pour prévisualiser un second thème dans une même page) :

```html
<html data-theme="technique" data-mode="light">
```

Pour appliquer l'élévation standard des surfaces sur un conteneur personnalisé, utilisez la classe utilitaire globale `.cdk-elevated` (définie dans `tokens.css` et pilotée par `--cdk-shadow-card`), partagée par `<cdk-card>`, `<cdk-figure>`, `<cdk-expansion-panel>`, `<cdk-grid-tile>` et `<cdk-table>`.

## Surfaces inversées et bandeau d'accentuation dégradé

Les composants temporaires ou superposés à fort contraste (comme `cdk-snackbar` et `cdk-tooltip`) reposent sur trois tokens dédiés garantissant un comportement identique sur tous les navigateurs (sans recours à `:host-context()`) :

- `--cdk-bg-inverse` : fond sombre contrasté en mode clair, surface élevée sobre en mode sombre (évite les blocs blancs agressifs).
- `--cdk-text-on-inverse` : couleur de texte associée, vérifiée WCAG 2.1 AA+.
- `--cdk-border-inverse` : bordure subtile adaptative.

Pour les notifications à variante sémantique (`success`, `warning`, `danger`, `info`), la charte autorise et officialise le **motif de bandeau d'accentuation dégradé** adopté sur `cdk-snackbar` :

- Bordure gauche pleine de largeur `--cdk-space-1` colorée avec `--cdk-status-*` ;
- Dégradé directionnel horizontal subtil (`linear-gradient(90deg, color-mix(in srgb, var(--sb-accent) 46%, transparent) 0%, color-mix(in srgb, var(--sb-accent) 24%, transparent) 38%, color-mix(in srgb, var(--sb-accent) 8%, transparent) 75%, transparent 100%)`) ;
- Pastille d'icône teintée et contrôles translucides (`color-mix`) éclaircis via `--cdk-text-on-inverse` pour préserver la lisibilité.

## Règles de contraste et d'usage

1. **Conformité WCAG 2.1 AA garantie sur les 4 combinaisons.** Toutes les paires texte/fond respectent un ratio ≥ 4,5:1 et les bordures d'interface interactives (`--cdk-border-strong`) respectent ≥ 3:1 sur `--cdk-bg-surface`.
2. **Distinguer accentuation primaire et statut d'information.** Utilisez `--cdk-action-primary-subtle` pour les états sélectionnés, actifs ou survolés (`select`, `tabs`, `tree`, `stepper`, `list-item`, `chip-input`, `datepicker`, `file-input`, `chip--primary`), et réservez `--cdk-status-info-bg` aux véritables badges/alertes d'information.
3. **Toujours associer un fond à son token de texte dédié.** En mode sombre, les couleurs d'action s'éclaircissent (`#60a5fa` et `#14b8a6`) ; `--cdk-text-on-primary` et `--cdk-text-on-danger` passent alors sur des teintes sombres (`#0b1120`, `#042f2e`, `#141210`) pour maintenir le contraste.
4. **Conserver des fonds de statut translucides en mode sombre.** Les variables `--cdk-status-*-bg` utilisent une opacité de `0.14` pour rester lisibles qu'un badge repose sur `--cdk-bg-app`, `--cdk-bg-surface` ou `--cdk-bg-surface-subtle`.
5. **N'écrire aucune couleur ni dimension de gabarit en dur.** Les feuilles `.css` des composants consomment exclusivement des références `var(--cdk-*)` (et `color-mix()` sur ces tokens pour les dégradés et teintes translucides de la charte).

## Contrôle automatisé

- `cdk_audit_tokens` (serveur MCP `cdk-audit`) vérifie la parité stricte entre les 4 matrices de `tokens.css`, signale tout `var(--cdk-*)` inconnu et liste les variables non utilisées.
- `cdk_lint` (serveur MCP `cdk-lint`) bloque les couleurs en dur (`no-hardcoded-css-color`), signale les valeurs `px` brutes hors `calc`/`clamp`/`0px` (`no-hardcoded-css-px`) et refuse tout token inexistant (`no-unknown-cdk-token`).

## Explorer les thèmes

- **Exemple** : testez les quatre combinaisons en direct sur les vrais composants `@cdk/core` (et dans une modale ouverte via `OverlayService`).
- **Thème Technique** : fiche et référentiel complet des 41 tokens (`technique`, clair et sombre).
- **Thème Organique** : fiche et référentiel complet des 41 tokens (`organique`, clair et sombre).
