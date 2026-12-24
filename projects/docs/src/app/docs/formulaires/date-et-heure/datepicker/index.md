Sélecteur de date dans `@angular/cdk/overlay`, prenant en charge deux modes : **date simple** (`mode="date"`) et **plage de dates** (`mode="range"`). Pour saisir conjointement une date et une heure, utilisez `<cdk-datetime-picker>`.

## Playground interactif

{{ NgDocActions.playground("DatepickerPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("DatepickerDemoComponent") }}

## Utilisation

```html
<!-- Date simple (défaut) -->
<cdk-datepicker label="Date de livraison" minDate="2026-01-01" [(value)]="deliveryDate" />

<!-- Plage de dates -->
<cdk-datepicker label="Période d'analyse" mode="range" [(value)]="period" />
```

## Accessibilité

- Permet la saisie directe ou la sélection visuelle dans le calendrier.
- Les dates hors bornes `minDate` / `maxDate` sont désactivées et la touche `Escape` referme le panneau overlay.
