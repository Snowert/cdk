Groupe de puces compactes (`cdk-chips` et `cdk-chip`) prenant en charge la sélection, la suppression, l'état désactivé et les variantes sémantiques.

## Playground interactif

{{ NgDocActions.playground("ChipPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("ChipsDemoComponent") }}

## Utilisation

```html
<cdk-chips ariaLabel="Technologies">
  <cdk-chip [selectable]="true" [(selected)]="isSelected">Angular 22</cdk-chip>
  <cdk-chip variant="info" [removable]="true" (removed)="removeTag()">Signals</cdk-chip>
</cdk-chips>
```

## Accessibilité

- Le conteneur `cdk-chips` porte `role="list"` et un `ariaLabel`.
- Chaque bouton de suppression possède un `removeAriaLabel` explicite et indépendant de l'action de sélection.
