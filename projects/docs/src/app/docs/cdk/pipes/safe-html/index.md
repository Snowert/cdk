Pipe Angular `standalone` et pur s'appuyant sur `DomSanitizer` pour injecter des fragments HTML via `[innerHTML]`.

> **Précaution de sécurité (XSS)** : par défaut (`trustHtml = false`), la chaîne est assainie avec `SecurityContext.HTML`. N'activez `trustHtml = true` que pour un contenu HTML de confiance déjà validé côté serveur.

## Playground interactif

{{ NgDocActions.playground("SafeHtmlPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("SafeHtmlDemoComponent") }}

## Utilisation

```html
<div [innerHTML]="richContent | cdkSafeHtml"></div>
<div [innerHTML]="trustedSvgMarkup | cdkSafeHtml:true"></div>
```
