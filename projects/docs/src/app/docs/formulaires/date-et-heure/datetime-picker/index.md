Sélecteur combiné **date et heure** (`YYYY-MM-DDTHH:mm` ou `YYYY-MM-DDTHH:mm:ss`) réunissant une double saisie coordonnée côte à côte et un panneau `@angular/cdk/overlay` avec calendrier mensuel et créneaux horaires.

## Playground interactif

{{ NgDocActions.playground("DatetimePickerPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("DatetimePickerDemoComponent") }}

## Utilisation

```html
<cdk-datetime-picker
  label="Date et heure"
  [stepMinutes]="15"
  [showSeconds]="false"
  [(value)]="releaseAt"
/>
```

## Accessibilité

- Le panneau overlay déclare `role="dialog"` et `aria-modal="true"`.
- Les champs date et heure disposent chacun d'un `aria-label` explicite et la touche `Escape` referme le panneau.
