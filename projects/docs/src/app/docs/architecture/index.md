## Choix de départ

Le dépôt regroupe la bibliothèque `@cdk/core`, le portail de documentation NgDoc et l'outillage MCP dans un seul workspace Angular 22. Le socle s'appuie uniquement sur `@angular/cdk` pour les comportements complexes (overlays, portails, piège de focus) sans embarquer `@angular/material`, ni `zone.js`.

Garder ces trois parties dans le même dépôt évite de maintenir deux descriptions parallèles de l'API. `projects/core` reste la seule source : le bundle npm, le site de documentation et le manifeste consommé par les serveurs MCP sont tous dérivés des mêmes fichiers TypeScript et de `tokens.css`.

```mermaid
flowchart LR
  subgraph core["projects/core (@cdk/core)"]
    src["src/lib/ (composants, forms, services, pipes, utils)"]
    tokens["src/lib/styles/tokens.css"]
  end

  src -->|"ng build core"| dist["dist/core/"]
  tokens -->|"ng build core"| dist
  src -->|"ng build docs"| docs["dist-docs/ (portail NgDoc)"]
  tokens -->|"pont --ng-doc-*"| docs
  src -->|"scripts/generate-manifest.mjs (AST TS)"| manifest["cdk-manifest.json"]
  tokens -->|"@tokens:*"| manifest
  manifest --> mcp["mcp-server/ (cdk-docs)"]
  lint["mcp-server/ (cdk-lint, cdk-audit)"] -.->|"contrôle AST & CSS"| core
  lint -.->|"contrôle AST & CSS"| docs
```

## Organisation de `projects/core`

Tout le code public passe par `projects/core/src/public-api.ts` et chaque dossier expose un barrel `index.ts` :

```text
projects/core/src/lib/
├── components/   # badge, button, card, input, modal
├── forms/        # abstract-control.ts, validators.ts
├── pipes/        # angular-pipes.ts, safe-html.pipe.ts
├── services/     # overlay.service.ts
├── styles/       # tokens.css
└── utils/        # uuid.ts
```

Quelques conventions structurent le code pour limiter les ambiguïtés :

- Chaque composant vit dans son dossier avec trois fichiers distincts (`.component.ts`, `.component.html`, `.component.css`) et un `index.ts`.
- Le préfixe `cdk-` est réservé à la surface DOM et CSS (sélecteurs HTML comme `cdk-button`, variables `--cdk-*`, classes `.cdk-*`, attributs de projection). Les noms de fichiers, classes et types TypeScript n'en portent pas (`ButtonComponent`, `OverlayService`, `uuid.ts`).
- Les identifiants d'instances (liaison `<label for>` et `aria-describedby`) sont des UUID v4 typés (`Uuid` dans `uuid.ts`) générés via `crypto.getRandomValues` plutôt que des compteurs globaux incrémentaux, qui entrent en conflit entre deux bundles ou en rendu serveur.
- Les composants déclarent `standalone: true` et `ChangeDetectionStrategy.OnPush`, avec les API Signals (`input()`, `output()`, `model()`, `computed()`).

## Formulaires : Signal Forms, `AbstractControl` et `Validators`

Les champs du CDK reposent sur Signal Forms (`@angular/forms/signals`) et la directive `[formField]`, sans passer par `ControlValueAccessor`.

`AbstractControl<TValue>` centralise ce que tous les contrôles partagent : le contrat `FormValueControl<TValue>`, l'identifiant UUID et les attributs `aria-describedby` (`hintId` / `errorId`), ainsi que la résolution du message d'erreur. Un message passé manuellement via `error()` reste prioritaire ; sinon, la première erreur Signal Forms s'affiche uniquement dès que le champ est `touched()` ou `dirty()`, avec un libellé français par défaut si le validateur n'en fournit pas.

```mermaid
classDiagram
  class FormValueControl~TValue~ {
    <<interface Angular Signal Forms>>
    +value: ModelSignal~TValue~
    +errors: InputSignal
    +disabled: InputSignal~boolean~
    +invalid: InputSignal~boolean~
    +touched: InputSignal~boolean~
    +dirty: InputSignal~boolean~
  }

  class AbstractControl~TValue~ {
    <<abstract>>
    #instanceId: Uuid
    +resolvedId: Signal~string~
    +resolvedError: Signal~string~
    +describedBy: Signal~string | null~
    +markAsTouched(): void
    +focus(options?)*: void
    +reset()*: void
    #formatDefaultError(kind): string
  }

  class InputComponent {
    +value: ModelSignal~string~
    +type: InputSignal~InputType~
    +placeholder: InputSignal~string~
    +onBlur(): void
    +focus(options?): void
    +reset(): void
  }

  class Validators {
    +required$
    +email$
    +minLength$
    +maxLength$
    +pattern$
    +validate$
  }

  FormValueControl~TValue~ <|.. AbstractControl~TValue~
  AbstractControl~TValue~ <|-- InputComponent
  Validators ..> InputComponent : "alimente errors via [formField]"
```

`Validators` (`projects/core/src/lib/forms/validators.ts`) réexpose les 14 validateurs de `@angular/forms/signals` sous forme de propriétés statiques `readonly`. L'intérêt n'est pas de réécrire Angular, mais d'offrir un point d'entrée unique : si une équipe doit ajouter des validateurs métier ou adapter le comportement d'un validateur standard (par exemple la règle e-mail), elle le fait ici sans modifier les écrans consommateurs. La règle `forbid-legacy-forms` de `cdk-lint` interdit d'ailleurs l'import direct de ces validateurs bruts ailleurs dans le dépôt.

Le même principe de façade s'applique aux 13 pipes standards d'`@angular/common`, réexportés via `projects/core/src/lib/pipes/angular-pipes.ts` et protégés par la règle `use-cdk-pipes` de `cdk-lint`.

## Chargement différé (`@defer`) et projection paresseuse

Le CDK applique trois niveaux de paresse selon la nature du composant :

1. **Overlays instanciés à la demande** : `Select`, `Autocomplete`, `Datepicker`, `Timepicker`, `MenuTriggerDirective`, `TooltipDirective`, `Modal`, `BottomSheet` et `Snackbar` créent leur panneau via `@angular/cdk/overlay` uniquement à l'ouverture et le détruisent à la fermeture. Les calculs coûteux (`calendarDays`, `timeSlots`, `filteredOptions`) sont court-circuités tant que `isOpen()` vaut `false`.
2. **Projection paresseuse via `<ng-template>`** : quatre directives dédiées (`cdkTabContent`, `cdkExpansionPanelContent`, `cdkStepContent`, `cdkSidenavContent`) évitent d'instancier les vues masquées au premier montage tout en restant rétro-compatibles avec `<ng-content />`.
3. **`@defer` ciblé** : dans `TableComponent`, `cdk-paginator` est encapsulé dans `@defer (on viewport; prefetch on idle)` avec un placeholder dimensionné (`var(--cdk-control-height)`). Les primitives atomiques (`Button`, `Badge`, `Input`, `Card`, `Icon`…) restent volontairement chargées immédiatement pour éviter tout clignotement ou décalage de mise en page (CLS).

## Overlays et cycle de vie d'une modale

La gestion d'une modale est coupée en deux pour éviter de coupler la mise en page de la boîte de dialogue au mécanisme d'affichage :

- `OverlayService` s'appuie sur `@angular/cdk/overlay` et `@angular/cdk/portal`. Il crée un overlay centré globalement, bloque le défilement du fond (`scrollStrategies.block()`), ajoute les classes `.cdk-ui-panel` et `.cdk-ui-backdrop`, écoute la touche `Escape` et les clics extérieurs, puis restaure le focus sur l'élément qui était actif à l'ouverture.
- `ModalComponent` porte le contenu visible, la structure sémantique (`role="dialog"`, `aria-modal="true"`) et le piège de focus clavier (`cdkTrapFocus` de `@angular/cdk/a11y`).

```mermaid
sequenceDiagram
  actor User as Utilisateur
  participant Trigger as Élément déclencheur
  participant Overlay as OverlayService
  participant Cdk as "@angular/cdk/overlay"
  participant Modal as ModalComponent

  User->>Trigger: Clic
  Trigger->>Overlay: "openTemplate(tpl, vcr, config)"
  Overlay->>Overlay: "Mémorise document.activeElement"
  Overlay->>Cdk: "create(backdrop, positionStrategy, scrollBlock)"
  Cdk-->>Modal: "Attache TemplatePortal (cdkTrapFocus)"
  Note over Modal: Focus contenu dans le dialogue
  alt Bouton fermer / action
    User->>Modal: Clic
    Modal-->>Overlay: "closed -> dialogRef.close(result)"
  else Escape ou clic backdrop
    User->>Cdk: "keydown Escape / backdropClick"
    Cdk-->>Overlay: "close(undefined)"
  end
  Overlay->>Cdk: "dispose()"
  Overlay-->>Trigger: "Émet afterClosed() et restaure focus"
```

## Theming 2 × 2 et cohabitation avec NgDoc

Dans une application consommatrice, deux attributs HTML indépendants pilotent les quatre variantes sans recompiler ni charger une seconde feuille de style :

```html
<html data-theme="technique" data-mode="light">
<!-- ou -->
<html data-theme="organique" data-mode="dark">
```

Dans le portail de documentation, NgDoc utilise déjà `data-theme="dark"` sur `<html>` pour piloter son propre moteur de coloration syntaxique (Shiki) et le thème des diagrammes Mermaid. Pour éviter une collision sur ce nom d'attribut, `ThemeStateService` applique `data-cdk-theme` et `data-cdk-mode` sur `:root` et appelle en parallèle `NgDocThemeService`.

Dans `projects/docs/src/styles.css`, le sélecteur `:root[data-cdk-theme][data-cdk-mode]` a une spécificité de `(0,3,0)`, supérieure au `:root[data-theme="dark"]` de NgDoc `(0,2,0)`. Il remappe toutes les variables `--ng-doc-*` vers les tokens `--cdk-*` correspondants : la barre de navigation, la sidebar, les encarts de démo et les modales injectées dans `.cdk-overlay-container` suivent tous la combinaison active, tout en laissant Shiki et Mermaid basculer proprement en mode sombre.

## Génération du manifeste et outillage MCP

`scripts/generate-manifest.mjs` analyse directement l'AST TypeScript de `projects/core/src` (via l'API `typescript`) et les blocs `@tokens:*` de `tokens.css` pour produire `cdk-manifest.json`. L'extraction reste ainsi toujours alignée sur la syntaxe Signals d'Angular 22.

Trois serveurs MCP stdio s'appuient sur ce dépôt pour limiter le volume de code à charger lors des revues ou générations assistées :

- `cdk-docs` expose une vue compacte de l'API (`list_components`, `get_component_api`, `get_theme_tokens`, `search_docs`) et détecte les écarts entre `public-api.ts`, `cdk-manifest.json` et les pages NgDoc (`check_docs_drift`).
- `cdk-lint` applique des règles AST, CSS, HTML et d'arborescence chargées depuis `mcp-server/cdk-lint-rules.json` et `.cdk-lint.json` (rechargées à chaud à chaque modification), complétées par un `tsc --noEmit` dédupliqué sur `lib`, `docs` et `mcp`.
- `cdk-audit` vérifie la parité des 4 matrices de tokens (`cdk_audit_tokens`), la complétude de chaque composant (`cdk_check_layout`) et peut générer un squelette conforme (`cdk_scaffold_component`).

Pour rejouer l'ensemble des vérifications en local :

```powershell
npm run build:lib
npm run docs:build
npm run lint:cdk:full
```
