---
description: Toujours utiliser le serveur MCP cdk-lint pour les contrôles de règles JSON, tokens CSS, accessibilité et typecheck TypeScript.
---

# `cdk-lint` MCP Usage Rule

1. **Préférez toujours `cdk-lint` à `tsc` ou `grep` bruts dans le shell** :
   - `cdk_lint` : règles JSON dynamiques (`mcp-server/cdk-lint-rules.json` + `.cdk-lint.json`) et `tsc --noEmit` compact (`with_typecheck: true` par défaut). Supporte `project_path`, `path`, `rules`, `min_severity`, `with_typecheck`, `offset`, `max_chars`.
   - `cdk_typecheck` : diagnostics TypeScript compacts et dédupliqués (`all | lib | docs | mcp`).
   - `cdk_list_rules` : liste des règles actives.
   - `cdk_add_rule` / `cdk_toggle_rule` : gestion à chaud des règles custom JSON dans `.cdk-lint.json`.
2. Pour justifier une exception ponctuelle, utilisez `// lint:allow(<rule-id>)`, `/* lint:allow(<rule-id>) */` ou `<!-- lint:allow(<rule-id>) -->`.
