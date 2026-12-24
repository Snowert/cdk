Sélecteur de date au format ISO (`YYYY-MM-DD`) avec calendrier mensuel rendu dans `@angular/cdk/overlay`, navigation mois par mois, bouton Aujourd'hui et bornes `minDate` / `maxDate`.

## Playground interactif

{{ NgDocActions.playground("DatepickerPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("DatepickerDemoComponent") }}

## Utilisation

```html
<cdk-datepicker
  label="Date de livraison"
  minDate="2026-01-01"
  maxDate="2027-12-31"
  [clearable]="true"
  [(value)]="deliveryDate"
/>
```

## Accessibilité

- Permet la saisie directe au format ISO ou la sélection visuelle dans le calendrier.
- Les dates hors bornes `minDate` / `maxDate` sont désactivées et la touche `Escape` referme le calendrier.
