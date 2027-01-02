# Angular CDK

Bibliothèque Angular 22 basée sur **`@angular/cdk`** (standalone + Signals + `@angular/build:library`), déclinée en **2 thèmes** (`technique` / `organique`) × **2 modes** (`light` / `dark`), avec portail interactif **NgDoc 22** (démos natives, playgrounds, API TypeScript auto-générée) et **suite de 3 serveurs MCP TypeScript** (`cdk-docs`, `cdk-lint`, `cdk-audit`).

## Prérequis

- Node.js `>= 22` et npm

## Installation

```powershell
npm install
npm --prefix mcp-server install
```

## Commandes principales

| Action | Commande |
| --- | --- |
| Compiler la bibliothèque `@cdk/core` (`dist/core/`) | `npm run build:lib` |
| Lancer le portail NgDoc en dev (`http://localhost:4200`) | `npm run docs:serve` |
| Générer le manifeste `cdk-manifest.json` (AST TypeScript) | `npm run docs:sync` |
| Compiler le portail NgDoc complet (`dist-docs/`) | `npm run docs:build` |
| Compiler la suite MCP (`mcp-server/dist/`) | `npm run build:mcp` |
| Lint custom JSON (CLI) | `npm run lint:cdk` |
| Lint custom JSON + `tsc --noEmit` (`lib`, `docs`, `mcp`) | `npm run lint:cdk:full` |

## Suite MCP (`cdk-docs`, `cdk-lint`, `cdk-audit`)

| Serveur | Binaire | Outils |
| --- | --- | --- |
| **`cdk-docs`** | `mcp-server/dist/index.js` | `list_components`, `get_component_api`, `get_theme_tokens`, `search_docs`, `check_docs_drift` |
| **`cdk-lint`** | `mcp-server/dist/lint-server.js` | `cdk_lint`, `cdk_typecheck`, `cdk_list_rules`, `cdk_add_rule`, `cdk_toggle_rule` (et CLI `--check`) |
| **`cdk-audit`** | `mcp-server/dist/audit-server.js` | `cdk_audit_tokens`, `cdk_check_layout`, `cdk_scaffold_component` |

### Règles custom en JSON (rechargées à chaud)

- **Base** : [mcp-server/cdk-lint-rules.json](mcp-server/cdk-lint-rules.json) (schéma : [mcp-server/cdk-lint-rules.schema.json](mcp-server/cdk-lint-rules.schema.json)).
- **Projet** : [.cdk-lint.json](.cdk-lint.json) (suppression inline : `// lint:allow(<id>)`, `/* lint:allow(<id>) */`, `<!-- lint:allow(<id>) -->`).

### Installation globale (1 commande)

```powershell
./scripts/install-plugin.ps1
# Options : -Target antigravity|vscode|all et -SkipBuild
```

## Déploiement CI/CD

[.github/workflows/deploy-docs.yml](.github/workflows/deploy-docs.yml) déploie sur GitHub Pages la dernière version tagguée (`X.Y.Z` / `vX.Y.Z`) à la racine `/<nom-du-repository>/` et, lorsque `master` diverge de ce tag, la version instable sur `/<nom-du-repository>/next/` avec sélecteur de version dans la navbar, redirection SPA `404.html` multi-base et `.nojekyll` (tags relancés en `workflow_dispatch` ; push `master` filtré sur les chemins liés à la librairie et à la documentation).
