Indicateur linéaire d'avancement compatible avec les modes `determinate`, `indeterminate` et `buffer`, décliné en quatre teintes (`primary`, `success`, `warning`, `danger`).

## Playground interactif

{{ NgDocActions.playground("ProgressBarPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("ProgressBarDemoComponent") }}

## Utilisation

```html
<cdk-progress-bar mode="determinate" [value]="65" variant="primary" />
<cdk-progress-bar mode="buffer" [value]="45" [bufferValue]="75" variant="success" />
<cdk-progress-bar mode="indeterminate" ariaLabel="Synchronisation en cours" />
```

## Accessibilité

- Expose `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax="100"` et `aria-valuenow` (omis en mode `indeterminate`).
- Fournissez un `ariaLabel` explicite lorsque plusieurs barres coexistent dans la même vue.
