Indicateur de chargement circulaire en SVG pur, configurable en mode `indeterminate` ou `determinate`, en trois tailles (`sm`, `md`, `lg`) et quatre variantes sémantiques (`primary`, `success`, `warning`, `danger`).

## Playground interactif

{{ NgDocActions.playground("ProgressSpinnerPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("ProgressSpinnerDemoComponent") }}

## Utilisation

```html
<cdk-progress-spinner mode="indeterminate" size="sm" />
<cdk-progress-spinner mode="determinate" [value]="72" size="lg" variant="success" />
```

## Accessibilité

- Expose `role="progressbar"` avec `aria-label` personnalisable.
- En mode `determinate`, `aria-valuenow` suit exactement la valeur fournie (0 à 100).
