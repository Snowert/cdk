---
description: Toujours interroger le serveur MCP cdk-docs en priorité pour explorer l'API, les tokens CSS, la documentation NgDoc et les écarts doc/code.
---

# `cdk-docs` MCP Usage Rule

1. Appelez **`cdk-docs`** avant d'ouvrir les fichiers Markdown ou TypeScript bruts :
   - `list_components`, `get_component_api`, `get_theme_tokens`, `search_docs`, `check_docs_drift`.
2. Ne lisez un fichier source `.ts`/`.css` que pour un détail d'implémentation absent du manifeste ou avant de l'éditer.
3. Excluez toujours `node_modules/`, `dist/`, `dist-docs/`, `ng-doc/` et `.angular/` lors d'une recherche dans le dépôt.
