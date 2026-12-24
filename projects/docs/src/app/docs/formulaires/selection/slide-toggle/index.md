Interrupteur booléen à glissière (`role="switch"`) héritant de `AbstractBooleanControl` et compatible avec Signal Forms.

## Playground interactif

{{ NgDocActions.playground("SlideTogglePlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("SlideToggleDemoComponent") }}

## Utilisation

```html
<cdk-slide-toggle
  label="Notifications en temps réel"
  hint="Alertes critiques uniquement"
  [(value)]="alertsEnabled"
/>
```

## Accessibilité

- Expose `role="switch"` avec `aria-checked` synchronisé.
- Supporte le positionnement du libellé (`before` / `after`) et la navigation clavier par `Space`.
