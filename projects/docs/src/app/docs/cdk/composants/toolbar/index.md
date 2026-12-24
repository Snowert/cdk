Barre horizontale structurée en trois zones (`[cdkToolbarStart]`, contenu central, `[cdkToolbarEnd]`), déclinée en trois variantes (`surface`, `primary`, `subtle`) avec option `sticky`.

## Playground interactif

{{ NgDocActions.playground("ToolbarPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("ToolbarDemoComponent") }}

## Utilisation

```html
<cdk-toolbar variant="surface" [sticky]="true" ariaLabel="Actions principales">
  <span cdkToolbarStart>Tableau de bord</span>
  <div cdkToolbarEnd>
    <cdk-button variant="primary">Exporter</cdk-button>
  </div>
</cdk-toolbar>
```

## Accessibilité

- Expose `role="toolbar"` et `aria-label`.
- Conservez un libellé concis pour distinguer plusieurs barres d'outils présentes sur la même page.
