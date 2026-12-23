Pipe Angular `standalone` et pur s'appuyant sur `DomSanitizer` pour injecter des fragments HTML via `[innerHTML]`.

> **Précaution de sécurité (XSS)** : par défaut (`trustHtml = false`), la chaîne est assainie avec `SecurityContext.HTML`. N'activez `trustHtml = true` que pour un contenu HTML de confiance déjà validé côté serveur.

## Démo interactive

{{ NgDocActions.demo("SafeHtmlDemoComponent") }}
