# `cdk-toolkit` MCP & Workflow Rules

## `cdk-docs` MCP Usage Rule

Pour toute question sur `@cdk/core` (composants, inputs/outputs, tokens CSS, documentation NgDoc ou écarts doc/code) :

1. **Interrogez toujours `cdk-docs` en premier**, avant de lire les `.md` ou `.ts` bruts :
   - `list_components` : index compact des composants, services et pipes.
   - `get_component_api` : API exacte (inputs, outputs, méthodes, exemple).
   - `get_theme_tokens` : variables CSS `--cdk-*` pour `technique | organique` × `light | dark`.
   - `search_docs` : recherche ciblée sous budget de caractères dans `projects/docs/src/app/docs/` et le manifeste.
   - `get_design_guidelines` : lit `DESIGN.md` (hiérarchie de vérité, identités `technique` / `organique`, accessibilité WCAG AA, règles anti-slop).
   - `check_docs_drift` : audit de cohérence entre `public-api.ts`, `cdk-manifest.json`, les pages NgDoc et `ng-doc.api.ts`.
2. Excluez toujours `node_modules/`, `dist/`, `dist-docs/`, `ng-doc/` et `.angular/` lors d'une recherche dans le dépôt.

## `cdk-lint` MCP Usage Rule

Pour tout lint ou vérification TypeScript sur `@cdk/core` ou un projet consommateur :

1. **Ne lancez pas de `tsc` brut verbeux ni de `grep` manuel** pour contrôler le style, les tokens en dur ou l'accessibilité. **Utilisez toujours `cdk-lint`** :
   - `cdk_lint` : règles JSON dynamiques (`cdk-lint-rules.json` + `.cdk-lint.json`) **et** `tsc --noEmit` compact (`with_typecheck: true` par défaut).
   - `cdk_typecheck` : diagnostics TypeScript dédupliqués (`scope`: `all | lib | docs | mcp`).
   - `cdk_list_rules` : inspecter les règles actives (rechargées à chaud par `mtime`).
   - `cdk_add_rule` / `cdk_toggle_rule` : ajouter, modifier, activer/désactiver une règle custom en JSON dans `.cdk-lint.json` sans redémarrer.
2. Suppression inline ciblée : `// lint:allow(<rule-id>)`, `/* lint:allow(<rule-id>) */` ou `<!-- lint:allow(<rule-id>) -->`.

## `cdk-audit` MCP Usage Rule

- `cdk_audit_tokens` : vérifier la parité des 4 matrices de tokens, les références `var(--cdk-*)` inconnues et les tokens inutilisés.
- `cdk_check_layout` : vérifier la complétude de chaque composant (`.component.ts`, `.css`, export, page NgDoc `ng-doc.page.ts` + `index.md`).
- `cdk_design_audit` : exécuter l'audit design combiné **Impeccable** (`detect`) + **Hallmark** (`sloplint.mjs`) sous budget de caractères (CLI : `npm run audit:design`).
- `cdk_scaffold_component` : prévisualiser (`dry_run: true` par défaut) ou générer un nouveau composant `cdk-*` conforme avec sa page NgDoc.

## Design Workflow (`@snowert/cdk` > `DESIGN.md` > Hallmark / Impeccable)

Pour toute tâche de design, refonte ou polish UI sur `@snowert/cdk` ou une app consommatrice :

1. **`@snowert/cdk` (`cdk-docs`)** et les tokens `var(--cdk-*)` restent toujours la source de vérité (ne jamais les remplacer par des hex/px en dur).
2. Lire **`DESIGN.md`** via `get_design_guidelines`.
3. Utiliser le skill **`hallmark`** pour la structure de page / refonte, le skill **`impeccable`** pour le pilotage fin (`critique`, `polish`, `distill`, `typeset`, `layout`, `harden`) et le serveur MCP **`impeccable`** pour l'overlay live dans le navigateur (voir le skill pont **`cdk-design-review`**).
4. Vérifier avec `cdk_design_audit` (advisory) et `cdk_lint` (`with_typecheck: true`, bloquant).
