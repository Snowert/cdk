Directive d'infobulle contextuelle (`[cdkTooltip]`) rendue via `@angular/cdk/overlay`, prenant en charge les quatre positions (`top`, `bottom`, `left`, `right`), le délai d'affichage et l'état désactivé.

## Playground interactif

{{ NgDocActions.playground("TooltipPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("TooltipDemoComponent") }}

## Utilisation

```html
<cdk-button
  variant="secondary"
  cdkTooltip="Enregistrer les modifications"
  cdkTooltipPosition="top"
  [cdkTooltipDelay]="150"
>
  Enregistrer
</cdk-button>
```

## Accessibilité

- L'infobulle s'affiche aussi bien au survol (`mouseenter`) qu'au focus clavier (`focus`).
- Le composant interne `cdk-tooltip` porte `role="tooltip"` et est associé via `aria-describedby`.
