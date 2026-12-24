Sélecteur d'heure (`HH:mm`) proposant une liste de créneaux générée selon le pas configurable `stepMinutes` dans un panneau `@angular/cdk/overlay`.

## Playground interactif

{{ NgDocActions.playground("TimepickerPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("TimepickerDemoComponent") }}

## Utilisation

```html
<cdk-timepicker
  label="Créneau d'intervention"
  [stepMinutes]="30"
  [clearable]="true"
  [(value)]="startTime"
/>
```

## Accessibilité

- Accepte aussi bien la saisie clavier directe que la sélection dans le panneau déroulant.
- La touche `Escape` et le clic hors panneau referment proprement la liste des créneaux.
